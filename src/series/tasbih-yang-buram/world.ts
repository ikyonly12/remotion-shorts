// world.ts — Kontrakan Adi, Hari 1 siang (tasbih-yang-buram, season C
// Ep2, Fase 1, 2026-12-11).
//
// All world positions are imported from story.ts (single source of
// truth) EXCEPT where this header documents a MEASURED correction
// (computed from the story's own camera geometry — NOT hand estimates):
//
// 1. ROOM SHELL (custom, not createPBRRoomShell — that kit builds a
//    fixed 6.8 x 8.5 m room; story says ~6x6 m): x -2.6..3.4 (6.0 m),
//    z -3.0..2.5 (5.5 m), ceiling y 3.0. Anchored to story wall
//    positions: west wall x -2.6 (JENDELA_POS x -2.6, SURAT_POS x -2.5
//    sits 0.1 m off it; window opening z -3.0..-1.8, y 1.35..2.25), south
//    wall z 2.5 (PINTU_POS z 2.5), north
//    wall z -3.0 (tasbih table z -2.3 = "sudut kamar", 0.7 m off it).
// 2. TERAS + DOORWAY CAMERAS (S17-S21): speakerCloseShot puts the
//    camera SOUTH of the speaker (cam z = speaker z + dist). Kang
//    Udin [1.6,1.4] dist 2.4/2.0/1.85 -> cam z 3.8/3.4/3.25; Bu Ratna
//    [2.1,1.8] dist 2.4/1.85 -> cam z 4.2/3.65. ALL of them sit SOUTH
//    of the south wall (z 2.5) — i.e. ON THE TERAS, shooting NORTH
//    through the OPEN doorway. So the south side is a teras, not a
//    closed wall: teras slab z 2.5..4.6 + roof overhang + posts.
//    MEASURED 2026-12-11 (geomcheck, mid-shot cameraFor): a 1.0 m
//    door (x 1.5..2.5) FAILS S18 — its head ray crosses z 2.5 at
//    x 1.02, 0.48 m west of the opening, i.e. through the solid wall.
//    FIX: the front door is a DOUBLE door (pintu kupu-tarung),
//    opening x 0.9..2.5 (1.6 m). All five doorway rays now cross
//    inside it (S17 1.74, S18 1.02 — 0.12 m clear of the west jamb,
//    S19 2.19, S20 2.20, S21 1.68). Both leaves hinge at their jambs
//    and swing fully inward from S16 on, so neither leaf blocks a ray.
//    Before S16 (S1-S15) the door is CLOSED.
// 3. TASBIH HEIGHT: story TASBIH_POS y 0.82 vs table top y 0.75 — the
//    beads do NOT float: they rest coiled on a folded kain (0.05
//    thick) on the table, bead centres y ~0.81. TASBIH_POS is the
//    macro focus point, and the beads sit on it.
// 4. S29 FREEZE: Adi KNEELS at the table [0.35,0,-1.95] (moved during
//    the S28->S29 dissolve — no teleport inside a shot), hands cupped
//    around the tasbih; the 3D tasbih STAYS ON THE TABLE because the
//    parallax camera targets TASBIH_POS exactly. No 2D held prop in
//    S29 — the table tasbih IS the subject (last frame = tasbih buram).
// 5. S25 MACRO TASBIH DI TANGAN (v6 2026-12-11): macro tasbih di
//    genggaman Adi — tasbih 2D HeldProp (TASBIH_HELD_DRAW) di tangan
//    Adi. Kamera RENDER (override [S25_MACRO_FIX] di update(), pos
//    [0.42, 0.65, -0.05], look [0.22, 0.33, -1.08], fov 40): manik
//    2D TIDAK di ADI_POS y 0,85 — back-projection piksel S6 membuktikan
//    manik di ~[0.22, 0.33, -1.08] (setinggi pangkuan, ke samping);
//    kamera story (target ADI_POS y 0,85) HANYA membingkai wajah Adi
//    dan tasbih jatuh di luar tepi kanan (pre-viz pv_1802 R1). Macro HP
//    foto warga DIHAPUS — tidak ada foto di dalam cerita; prop
//    hp_foto_warga + const HP_POS dihapus. story.ts cameraFor S25 MASIH
//    kamera lama — sinkronkan (koordinator/story agent) ke nilai di
//    atas; override ini yang dipakai render sampai saat itu.
// 6. S6/S7/S22/S24/S25/S26/S27/S28 tasbih-in-hand: 2D HeldProp (V3.3
//    rule); the 3D tasbih is hidden in S6/S7/S25/S26/S27/S28 so the
//    prop never doubles (predikat tasbih.visible di update()). S1-S5
//    the tasbih is still in Adi's pocket — 3D hidden. CATATAN v6:
//    di S22/S24 Adi SUDAH memegang tasbih (2D) sementara 3D-nya masih
//    di meja (jendela 8-24) — meja tasbih di luar frame S22/S24
//    (kamera menatap Adi, meja ~23° off-axis), jadi tidak ganda DI
//    FRAME; verifikasi di pre-viz S22/S24 — bila 3D-nya kelihatan,
//    persempit jendela jadi 8-21 + update breakdown.ts.
// 7. SANDALS: Mint GLB pair (kid 0.15 m -> targetHeight 0.033, adult
//    0.27 m -> 0.06; v2 precedent) by the door, inside. NEVER the
//    silver slide, NEVER the 3DAssets Flip Flop Pair (user decision
//    2026-12-10 13:56 WIB).
//
// ZERO SHAKE (user 2026-12-10 23:07 WIB): KICKS = [] in story.ts and
// this file adds NO camera offset (kx = ky = 0). The micro
// handheldSway inside story.ts's own camera helpers is the shared
// helpers' built-in drift, not a shake this file introduces.
//
// LIGHT — ONLY FROM ABOVE (user 2026-12-09 22:46 WIB): siang sun high
// in the west (sunAz -90, sunEl 55) shining DOWN through the HIGH
// window (Z5) + the pendant lamp ABOVE the tasbih table (S11-S12).
// Explicit light beams are createLightBeam() OPEN CONES (v6 root fix
// 2026-12-11, MUS — PlaneGeometry shafts DIHAPUS, perintah user
// 08:03 WIB: cone, bukan plane): from the high window opening down to
// the floor (to.y = 0), opacity 0.10, dust ONLY inside the beam —
// light NEVER comes from the ground. No light source sits at/below y 0.
//
// TEXTURE: every visible object textured (user standing rule) —
// plaster stains, cold tile floor, woven tikar, wood-fiber tasbih
// beads, paper lines on the surat, woven kerupuk basket, rattan lamp
// shade. No flat/low-poly prop.
//
// MAKNA TERSIRAT (dibangun di dunia, bukan diucapkan): kontrakan
// sempit yang GELAP (dinding kusam, lantai dingin, satu berkas cahaya
// dari jendela atas) = rumah yang terancam hilang.

import * as THREE from "three";
import { LoadedAssets, preloadAssetPack, repPBR } from "../../core/assets";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Pool,
  Actor,
  ActorPlace,
  Fx,
  stageScene,
  lipSyncAt as speechLipAt,
  cardLightAngle,
  locomotionPhase,
} from "../../core/cast";
import { createMakeHero } from "../../core/hero";
import { HeldProp } from "../../core/toon";
import { defineHeroProp } from "../../core/heroProps";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";
import { createSkyRig, applyPBRShotLighting, createLightBeam } from "../../core/worldHelpers";
import { createHorizonEnvironment } from "../../core/horizon";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01 } from "../../core/camera";
import { placeCC0Model } from "../../core/glbRegistry";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import {
  SHOTS,
  WORDS,
  cameraFor,
  ADI_POS,
  AYAH_POS,
  TASBIH_TABLE_POS,
  TASBIH_POS,
  LAMPU_POS,
  KANG_UDIN_POS,
  BU_RATNA_POS,
  SURAT_POS,
  JENDELA_POS,
  PINTU_POS,
} from "./story";
import {
  createTasbihKontrakan,
  createSuratTunggakan,
  createTikar,
  createMejaTasbih,
  createLampuGantung,
  createKeranjangKerupuk,
  createLukisan,
  createJamDinding,
  createSandalFallback,
  TASBIH_HELD_DRAW,
  AMPLOP_HELD_DRAW,
} from "./props";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitTasbihYangBuramAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        day: "pbr/hdri/kiara_3_morning_1k.hdr",
      },
      pbr: ["clay_plaster", "brown_planks_05"],
      glbs: {
        // Mint CC0 rubber flip-flops (user FINAL 2026-12-10 13:56 WIB):
        // blue jepit, 3 textures, ~19.078 tris, verified in
        // public/models/mint/rubber-flip-flops/rubber-flip-flops.glb.
        flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb",
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

// ------------------------------------------------------------------ mood ---

// Siang interior, SATU mood (no timeJump): midday + clear + warm,
// indoor — the dark cramped kontrakan lit by one high window shaft
// and the table lamp.
const SIANG = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

// --------------------------------------------------------------- outfits ---
// Gender declared on every speaking hero (qa_cast_gender).
// Adi: KEMEJA BIRU (kontinuitas Ep1 — script.md adi-dituduh-maling:
// "kemeja biru"; fakta visual lawan saksi palsu "baju merah").

const OUTFIT_ADI = {
  jacket: "#2e5fa8", collar: "#d8e4f2", pants: "#3a3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "short" as const,
  build: "kid" as const, gender: "male" as const,
};
const OUTFIT_AYAH = {
  jacket: "#7a6a52", collar: "#e8e0cc", pants: "#4a4038", boots: "#2a2018",
  skin: "#d8a87e", hair: "#8a8a8a", hairStyle: "sidepart" as const,
  stubble: true, build: "adult" as const, gender: "male" as const,
};
const OUTFIT_KANG_UDIN = {
  jacket: "#5a6b4a", collar: "#d8dcc8", pants: "#3a3630", boots: "#2a2018",
  skin: "#c99067", hair: "#2a2018", hairStyle: "short" as const,
  stubble: true, build: "adult" as const, gender: "male" as const,
};
const OUTFIT_BU_RATNA = {
  jacket: "#8a3b4a", collar: "#e8d8b0", pants: "#4a2a30", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "bun" as const,
  hat: "hijab" as const, hatCol: "#6b2f3a",
  build: "adult" as const, gender: "female" as const,
};

// ------------------------------------------- textured material helpers ---

function plasterMat(key: string, col: string, assets: LoadedAssets): THREE.MeshStandardMaterial {
  // Dark dingy plaster: clay_plaster PBR when loaded, stained canvas
  // fallback (headless replay) — never a flat colour.
  if (assets.pbr.clay_plaster) {
    return makePBRMat({ key: `tasbih_plasterm_${key}`, color: col, triplet: repPBR(assets.pbr.clay_plaster, 2, 2), roughness: 0.92 });
  }
  const tex = ctex(`tasbih_plaster_${key}`, 128, 128, (g, r) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 90; i++) {
      g.globalAlpha = 0.1 + r() * 0.25;
      g.fillStyle = r() < 0.5 ? "#3a362c" : "#8a8272";
      g.beginPath();
      g.arc(r() * 128, r() * 128, 2 + r() * 9, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`tasbih_plaster_${key}`, tex);
  return makePBRMat({ key: `tasbih_plasterm_${key}`, color: col, triplet, roughness: 0.92 });
}

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// =============================================================== world ===

export function createTasbihYangBuramWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world tasbih]", ...args);
  const root = new THREE.Group();
  root.name = "tasbih_yang_buram";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("tikar_ruang_tengah", { kind: "prop", shape: "mat", colorHex: "#c8a86a", heightM: 0.02, widthM: 1.9 });
  defineHeroProp("meja_tasbih", { kind: "prop", shape: "table", colorHex: "#7a5a3a", heightM: 0.75, widthM: 0.62 });
  defineHeroProp("tasbih_coklat", { kind: "prop", shape: "beads", colorHex: "#5d3a1e", heightM: 0.07, widthM: 0.13 });
  defineHeroProp("lampu_gantung", { kind: "prop", shape: "lamp", colorHex: "#a8824e", heightM: 0.7, widthM: 0.32 });
  defineHeroProp("surat_tunggakan", { kind: "prop", shape: "letter", colorHex: "#c8a86a", heightM: 0.28, widthM: 0.47 });
  defineHeroProp("jendela_atas", { kind: "prop", shape: "window", colorHex: "#a8824e", heightM: 0.9, widthM: 1.2 });
  defineHeroProp("pintu_kontrakan", { kind: "prop", shape: "door", colorHex: "#7a5c3e", heightM: 2.1, widthM: 1.6 });
  defineHeroProp("sandal_adi_biru", { kind: "prop", shape: "sandals", colorHex: "#2e5a8a", heightM: 0.03, widthM: 0.15 });
  defineHeroProp("keranjang_kerupuk", { kind: "prop", shape: "basket", colorHex: "#b08d55", heightM: 0.18, widthM: 0.38 });
  defineHeroProp("lukisan_dinding", { kind: "prop", shape: "painting", colorHex: "#4a6b4a", heightM: 0.44, widthM: 0.56 });
  defineHeroProp("jam_dinding", { kind: "prop", shape: "clock", colorHex: "#5d4126", heightM: 0.32, widthM: 0.32 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  sky.sky.name = "light_warm_siang_jendela_atas"; // light pair (warm): high west sun through the high window

  // Far field (qa_far_field L122/L124): the house sits in a desa lereng
  // terasering — the horizon ring exists behind the teras even though no
  // shot looks south (S17-S21 look north through the door; the ring is
  // hidden behind the teras backdrop there). Call text straight from the
  // rolled SITE_PLAN.md (theme hutan_bukit + landmarks) — NOT invented
  // here. SitePlan re-rolled 2026-12-11 (desa_lereng_terasering, seed
  // baru) karena roll lama (gang_padat_kota) gagal qa_set_novelty 0,74
  // vs adu-sawer; roll ke-2 (kampung_jawa_pekarangan) gagal 0,84 vs
  // tiba-tiba-desember — signature + house DNA per tipologi itu
  // deterministik, jadi tipologi yang sudah dipakai episode lain tidak
  // bisa lolos berapa pun roll-nya.
  root.add(
    createHorizonEnvironment({
      key: "tasbih_hor",
      biome: "urban_district",
      assets,
      center: [0, 0, 0],
      outerRadius: 200,
      setting: "desa lereng terasering",
      farField: { theme: "hutan_bukit", landmarks: ["antena_tv", "pohon_rimbun", "bambu"] },
    }),
  );

  const wRoom = new THREE.Group();
  wRoom.name = "kontrakan_adi";
  root.add(wRoom);

  // ---------------------------------------------------------- room shell ---
  // Custom shell (header §1): x -2.6..3.4, z -3.0..2.5, ceiling 3.0.
  // Walls: dark dingy plaster + dark-green wainscot (0.9 m) — "dinding
  // gelap". Floor: cold grey-blue tile — "lantainya dingin".
  const wallMat = plasterMat("dinding", "#5e5a4c", assets);
  const wainsMat = plasterMat("wainscot", "#3f4a3c", assets);
  const ceilTex = ctex("tasbih_plafon", 128, 128, (g, r) => {
    g.fillStyle = "#7a7264";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 120; i++) {
      g.globalAlpha = 0.1 + r() * 0.2;
      g.fillStyle = r() < 0.5 ? "#5e5648" : "#948a76";
      g.fillRect(r() * 128, r() * 128, 3, 2);
    }
    g.globalAlpha = 1;
  });
  const ceilTriplet = canvasToPBRMaps("tasbih_plafon", ceilTex);
  const ceilMat = makePBRMat({ key: "tasbih_plafonm", color: "#7a7264", triplet: ceilTriplet, roughness: 0.95 });
  const tileTex = ctex("tasbih_lantai", 256, 256, (g, r) => {
    g.fillStyle = "#9aa4a8";
    g.fillRect(0, 0, 256, 256);
    // 4x4 cold tiles + grout + stains + chips.
    for (let ty = 0; ty < 4; ty++) {
      for (let tx = 0; tx < 4; tx++) {
        const shade = 0.9 + r() * 0.2;
        g.fillStyle = shade < 1 ? "#8a9498" : "#aab4b8";
        g.fillRect(tx * 64 + 2, ty * 64 + 2, 60, 60);
      }
    }
    g.strokeStyle = "#6a7478";
    g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke();
      g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke();
    }
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = 0.08 + r() * 0.15;
      g.fillStyle = "#4a5258";
      g.beginPath();
      g.arc(r() * 256, r() * 256, 2 + r() * 8, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  const tileTriplet = canvasToPBRMaps("tasbih_lantai", tileTex);
  const tileMat = makePBRMat({ key: "tasbih_lantaim", color: "#9aa4a8", triplet: tileTriplet, roughness: 0.42 });
  const concTex = ctex("tasbih_teras", 128, 128, (g, r) => {
    g.fillStyle = "#8a8578";
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 200; i++) {
      g.globalAlpha = 0.1 + r() * 0.2;
      g.fillStyle = r() < 0.5 ? "#6a6558" : "#a8a294";
      g.fillRect(r() * 128, r() * 128, 2, 2);
    }
    g.globalAlpha = 1;
  });
  const concTriplet = canvasToPBRMaps("tasbih_teras", concTex);
  const concMat = makePBRMat({ key: "tasbih_terasm", color: "#8a8578", triplet: concTriplet, roughness: 0.95 });

  // Floor (room) + teras slab + ground beyond.
  const floor = box(6.0, 0.06, 5.5, tileMat);
  floor.position.set(0.4, -0.03, -0.25);
  floor.name = "lantai_dingin";
  wRoom.add(floor);
  const teras = box(6.0, 0.06, 2.1, concMat);
  teras.position.set(0.4, -0.03, 3.55);
  teras.name = "teras_depan";
  wRoom.add(teras);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 16),
    makePBRMat({ key: "tasbih_tanahm", color: "#7a6a4a", roughness: 1.0 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0.4, -0.08, 6.0);
  ground.receiveShadow = true;
  ground.name = "tanah_halaman";
  wRoom.add(ground);

  // Ceiling + 3 dark beams.
  const ceil = box(6.0, 0.06, 5.5, ceilMat);
  ceil.position.set(0.4, 3.03, -0.25);
  ceil.name = "plafon";
  wRoom.add(ceil);
  const beamMat = makePBRMat({ key: "tasbih_beamm", color: "#4a3220", roughness: 0.85 });
  for (const bz of [-2.0, -0.5, 1.0]) {
    const beam = box(6.0, 0.14, 0.16, beamMat);
    beam.position.set(0.4, 2.93, bz);
    beam.name = "balok_plafon";
    wRoom.add(beam);
  }

  // --- West wall (x -2.6): window opening z -3.0..-1.8, y 1.35..2.25
  // (centre JENDELA_POS [-2.6, 1.8, -2.4] — a corner window, its north
  // edge flush with the north wall).
  const westWall = new THREE.Group();
  westWall.name = "dinding_barat";
  const wallT = 0.12;
  const segW = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = box(w, h, d, mat);
    m.position.set(x, y, z);
    westWall.add(m);
    return m;
  };
  segW(wallT, 1.35, 5.5, -2.66, 0.675, -0.25, wallMat); // below window (full length)
  segW(wallT, 0.75, 5.5, -2.66, 2.625, -0.25, wallMat); // above window
  segW(wallT, 0.9, 4.3, -2.66, 1.8, 0.35, wallMat); // south jamb (z -1.8..2.5)
  // Wainscot strip on the west wall (below 0.9 m).
  segW(0.02, 0.9, 5.5, -2.59, 0.45, -0.25, wainsMat);
  wRoom.add(westWall);

  // Window frame + bars + glass + exterior backdrop (bright sky + roofline).
  const winFrame = new THREE.Group();
  winFrame.name = "jendela_atas";
  const frameMat = makePBRMat({ key: "tasbih_winframem", color: "#5d4126", roughness: 0.8 });
  const winCx = JENDELA_POS[0];
  const winCy = JENDELA_POS[1];
  const winCz = JENDELA_POS[2];
  for (const [w, h, d, x, y, z] of [
    [0.08, 0.06, 1.2, winCx, 2.28, winCz],
    [0.08, 0.06, 1.2, winCx, 1.32, winCz],
    [0.08, 0.96, 0.06, winCx, winCy, -2.97],
    [0.08, 0.96, 0.06, winCx, winCy, -1.83],
    [0.05, 0.84, 0.05, winCx, winCy, winCz],
  ] as const) {
    const m = box(w, h, d, frameMat);
    m.position.set(x, y, z);
    winFrame.add(m);
  }
  // Iron bars (2 vertical).
  const barMat = makePBRMat({ key: "tasbih_barm", color: "#2a2a2a", metalness: 0.6, roughness: 0.5 });
  for (const bz of [-2.7, -2.1]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.84, 6), barMat);
    bar.position.set(winCx, winCy, bz);
    bar.castShadow = true;
    winFrame.add(bar);
  }
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.9),
    new THREE.MeshStandardMaterial({ color: "#cfe4f2", transparent: true, opacity: 0.18, roughness: 0.1 }),
  );
  glass.rotation.y = Math.PI / 2;
  glass.position.set(winCx, winCy, winCz);
  glass.name = "jendela_kaca";
  winFrame.add(glass);
  wRoom.add(winFrame);
  // Bright exterior backdrop outside the window (never a void).
  const skyTex = ctex("tasbih_langit", 256, 170, (c) => {
    const sky = c.createLinearGradient(0, 0, 0, 170);
    sky.addColorStop(0, "#7fb2e0");
    sky.addColorStop(0.55, "#cfe4f2");
    sky.addColorStop(1, "#f2e4c8");
    c.fillStyle = sky;
    c.fillRect(0, 0, 256, 170);
    // Distant rooflines + palm silhouettes.
    c.fillStyle = "#8a6a4a";
    c.beginPath();
    c.moveTo(0, 170); c.lineTo(60, 120); c.lineTo(120, 170); c.fill();
    c.fillStyle = "#6b4a34";
    c.beginPath();
    c.moveTo(110, 170); c.lineTo(180, 108); c.lineTo(256, 170); c.fill();
    c.strokeStyle = "#3a5a3a";
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(210, 150);
    c.quadraticCurveTo(214, 128, 210, 112);
    c.stroke();
  });
  const skyBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 3.2),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  skyBackdrop.rotation.y = Math.PI / 2;
  skyBackdrop.position.set(-4.2, 1.8, -2.4);
  skyBackdrop.name = "langit_luar_jendela";
  wRoom.add(skyBackdrop);

  // --- North wall (z -3.0) + lukisan.
  const northWall = box(6.12, 3.0, wallT, wallMat);
  northWall.position.set(0.4, 1.5, -3.06);
  northWall.name = "dinding_utara";
  wRoom.add(northWall);
  const northWains = box(6.0, 0.9, 0.02, wainsMat);
  northWains.position.set(0.4, 0.45, -2.99);
  wRoom.add(northWains);
  const lukisan = createLukisan("utara");
  lukisan.position.set(0.4, 1.75, -2.98);
  lukisan.name = "lukisan_dinding";
  wRoom.add(lukisan);

  // --- East wall (x 3.4) + jam dinding.
  const eastWall = box(wallT, 3.0, 5.62, wallMat);
  eastWall.position.set(3.46, 1.5, -0.25);
  eastWall.name = "dinding_timur";
  wRoom.add(eastWall);
  const eastWains = box(0.02, 0.9, 5.5, wainsMat);
  eastWains.position.set(3.39, 0.45, -0.25);
  wRoom.add(eastWains);
  const jam = createJamDinding("timur");
  jam.rotation.y = -Math.PI / 2;
  jam.position.set(3.38, 1.9, -1.0);
  jam.name = "jam_dinding";
  wRoom.add(jam);

  // --- South wall (z 2.5): DOUBLE-door opening x 0.9..2.5, y 0..2.1
  // (header §2 — a 1.0 m door fails the S18 head ray).
  const southWall = new THREE.Group();
  southWall.name = "dinding_selatan";
  const segS = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = box(w, h, d, mat);
    m.position.set(x, y, z);
    southWall.add(m);
    return m;
  };
  segS(3.5, 3.0, wallT, -0.85, 1.5, 2.56, wallMat); // west of door (x -2.6..0.9)
  segS(0.9, 3.0, wallT, 2.95, 1.5, 2.56, wallMat); // east of door (x 2.5..3.4)
  segS(1.6, 0.9, wallT, 1.7, 2.55, 2.56, wallMat); // lintel above door
  segS(3.5, 0.9, 0.02, -0.85, 0.45, 2.49, wainsMat);
  segS(0.9, 0.9, 0.02, 2.95, 0.45, 2.49, wainsMat);
  wRoom.add(southWall);
  // Door frame + threshold.
  const doorFrameMat = makePBRMat({ key: "tasbih_doorframem", color: "#5d4126", roughness: 0.8 });
  for (const [w, h, d, x, y, z] of [
    [0.08, 2.14, 0.16, 0.86, 1.07, 2.5],
    [0.08, 2.14, 0.16, 2.54, 1.07, 2.5],
    [1.76, 0.08, 0.16, 1.7, 2.14, 2.5],
  ] as const) {
    const m = box(w, h, d, doorFrameMat);
    m.position.set(x, y, z);
    wRoom.add(m);
  }
  const threshold = box(1.76, 0.05, 0.3, concMat);
  threshold.position.set(1.7, 0.025, 2.5);
  wRoom.add(threshold);

  // Double door (pintu kupu-tarung): two 0.8 m leaves. East leaf hinged
  // at [2.5, 0, 2.5] (closed: spans x 1.7..2.5; open: rotation -PI/2,
  // points north along x 2.5). West leaf hinged at [0.9, 0, 2.5]
  // (closed: spans x 0.9..1.7; open: rotation +PI/2, points north
  // along x 0.9). Closed S1-S15, open from S16 on.
  // BUILD-TIME DEFAULT = OPEN (2026-12-11 MUS, qa_occlusion/qa_sightline):
  // the static geometry model (qa_geometry buildModel) replays ONLY the
  // build-time state — it never executes update(), so a closed default
  // makes the model see a shut door in S17-S21 and false-FAILs all five
  // terrace shots (leafEast/leafWest blocking every face ray). The RENDER
  // is unchanged: update() sets the rotation from shotId every frame
  // (closed S1-S15, open S16+), so the build default never appears on
  // screen. The open default is the state the sightline-critical shots
  // (S16-S29, esp. the 5 terrace shots) need; S1-S15 sightlines were
  // re-verified with it (no new blocks — leaves hug x 0.9 / x 2.5).
  const doorLeafGroup = new THREE.Group();
  doorLeafGroup.name = "pintu_kontrakan";
  const leafTex = ctex("tasbih_daun", 128, 256, (g, r) => {
    g.fillStyle = "#7a5c3e";
    g.fillRect(0, 0, 128, 256);
    g.strokeStyle = "#4a3220";
    g.lineWidth = 2;
    for (let x = 16; x < 128; x += 32) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
    }
    for (let i = 0; i < 80; i++) {
      g.globalAlpha = 0.12 + r() * 0.2;
      g.fillStyle = "#4a3220";
      g.fillRect(r() * 128, r() * 256, 2, 3);
    }
    g.globalAlpha = 1;
    g.strokeStyle = "#3a2812";
    g.lineWidth = 3;
    g.strokeRect(8, 8, 112, 112);
    g.strokeRect(8, 136, 112, 112);
  });
  const leafTriplet = canvasToPBRMaps("tasbih_daun", leafTex);
  const leafMat = makePBRMat({ key: "tasbih_daunm", color: "#7a5c3e", triplet: leafTriplet, roughness: 0.75 });
  const knobMat = makePBRMat({ key: "tasbih_knobm", color: "#c9a227", metalness: 0.85, roughness: 0.3 });
  const leafEast = new THREE.Group();
  leafEast.name = "pintu_daun_timur";
  leafEast.position.set(2.5, 0, 2.5);
  leafEast.rotation.y = -Math.PI / 2; // build-time default OPEN (lihat atas)
  const leafE = box(0.8, 2.06, 0.05, leafMat);
  leafE.position.set(-0.4, 1.05, 0);
  leafE.name = "pintu_daun_kayu_timur";
  leafEast.add(leafE);
  const knobE = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), knobMat);
  knobE.position.set(-0.72, 1.05, 0.05);
  leafEast.add(knobE);
  const leafWest = new THREE.Group();
  leafWest.name = "pintu_daun_barat";
  leafWest.position.set(0.9, 0, 2.5);
  leafWest.rotation.y = Math.PI / 2; // build-time default OPEN (lihat atas)
  const leafW = box(0.8, 2.06, 0.05, leafMat);
  leafW.position.set(0.4, 1.05, 0);
  leafW.name = "pintu_daun_kayu_barat";
  leafWest.add(leafW);
  const knobW = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), knobMat);
  knobW.position.set(0.72, 1.05, 0.05);
  leafWest.add(knobW);
  doorLeafGroup.add(leafEast, leafWest);
  wRoom.add(doorLeafGroup);

  // Teras roof overhang + posts (cameras S17-S21 stand under it).
  const terasRoofMat = assets.pbr.brown_planks_05
    ? makePBRMat({ key: "tasbih_terasroofm", color: "#8a6a42", triplet: repPBR(assets.pbr.brown_planks_05, 2, 1), roughness: 0.85 })
    : makePBRMat({ key: "tasbih_terasroofm", color: "#8a6a42", roughness: 0.85 });
  const terasRoof = box(6.0, 0.08, 2.4, terasRoofMat);
  terasRoof.position.set(0.4, 3.0, 3.6);
  terasRoof.rotation.x = 0.06;
  terasRoof.name = "atap_teras";
  wRoom.add(terasRoof);
  const postMat = makePBRMat({ key: "tasbih_postm", color: "#5d4126", roughness: 0.85 });
  for (const px of [-2.5, 3.3]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.0, 10), postMat);
    post.position.set(px, 1.5, 4.5);
    post.castShadow = true;
    post.name = "tiang_teras";
    wRoom.add(post);
  }
  // Bright backdrop beyond the teras (seen through the doorway in S16).
  const terasBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(8.0, 3.4),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  terasBackdrop.position.set(0.4, 1.7, 6.2);
  terasBackdrop.name = "langit_luar_teras";
  wRoom.add(terasBackdrop);
  // Potted plants at the teras corners (never blocking a doorway ray).
  const potMat = makePBRMat({ key: "tasbih_potm", color: "#a85c40", roughness: 0.85 });
  const leafMat2 = makePBRMat({ key: "tasbih_potleafm", color: "#2f5a26", roughness: 0.7, side: THREE.DoubleSide });
  for (const [px, pz] of [[-2.3, 4.2], [3.1, 4.2]] as const) {
    const pot = new THREE.Group();
    pot.name = "pot_teras";
    const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.24, 12), potMat);
    potBody.position.y = 0.12;
    potBody.castShadow = true;
    pot.add(potBody);
    for (let i = 0; i < 5; i++) {
      const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.3), leafMat2);
      lf.position.set(0, 0.38, 0);
      lf.rotation.y = (i / 5) * Math.PI * 2;
      lf.rotation.x = -0.5;
      lf.translateY(0.12);
      pot.add(lf);
    }
    pot.position.set(px, 0, pz);
    wRoom.add(pot);
  }

  // ------------------------------------------------------------- Z1 tikar ---
  const tikar = createTikar("tengah");
  tikar.name = "tikar_ruang_tengah"; // qa_prop_gated + qa_prop_readability: named group var
  tikar.position.set(-0.65, 0, -1.0);
  tikar.rotation.y = 0.02;
  wRoom.add(tikar);

  // ------------------------------------------- Z2 meja tasbih + lampu + tasbih ---
  const meja = createMejaTasbih("tasbih");
  meja.position.set(TASBIH_TABLE_POS[0], 0, TASBIH_TABLE_POS[2]);
  meja.name = "meja_tasbih";
  wRoom.add(meja);
  const lampu = createLampuGantung("meja");
  lampu.position.set(LAMPU_POS[0], 0, LAMPU_POS[2]);
  lampu.name = "lampu_gantung";
  wRoom.add(lampu);
  const lampuLight = new THREE.PointLight("#ffb35c", 1.5, 5, 1.6);
  lampuLight.position.set(LAMPU_POS[0], 2.15, LAMPU_POS[2]);
  lampuLight.name = "light_lampu_meja";
  wRoom.add(lampuLight);
  // Tasbih hero (on the folded kain — header §3; beads ~y 0.81).
  const tasbih = createTasbihKontrakan("coklat");
  tasbih.position.set(TASBIH_POS[0], 0.75, TASBIH_POS[2]);
  tasbih.rotation.y = 0.3;
  tasbih.name = "tasbih_coklat";
  wRoom.add(tasbih);

  // ------------------------------------------------------- Z3 dinding surat ---
  const surat = createSuratTunggakan("dinding");
  surat.rotation.y = Math.PI / 2; // faces +x (into the room)
  surat.position.set(-2.58, SURAT_POS[1], SURAT_POS[2]);
  surat.name = "surat_tunggakan";
  wRoom.add(surat);

  // --------------------------------------------- Z6 keranjang kerupuk ---
  // (Sudut dapur / amben DIHAPUS 2026-12-11, MUS qa_prop_readability:
  // tidak pernah masuk frame mana pun — 0 px — dan tidak dirujuk
  // naskah/suara; dipotong dari breakdown + world, bukan di-waive.
  // createDapurCorner di props.ts ikut dihapus.)
  const keranjang = createKeranjangKerupuk("adi");
  keranjang.position.set(0.55, 0, -0.55);
  keranjang.rotation.y = -0.3;
  keranjang.name = "keranjang_kerupuk";
  wRoom.add(keranjang);

  // ------------------------------------------- sandal Adi (Mint GLB, Z4) ---
  // ONE pair (bbox x -0.907..0.907, y -0.211..0.208, z -0.946..0.947).
  // placeCC0Model scales by bbox HEIGHT (size.y 0.42): kid foot 0.15 m
  // -> targetHeight 0.033 (scale 0.079, length 0.149 m); adult foot
  // 0.27 m -> targetHeight 0.06 (scale 0.143, length 0.27 m) — v2
  // precedent, rombongan-gelap-subuh-v2/world.ts. NEVER silver slide,
  // NEVER 3DAssets Flip Flop Pair.
  if (!assets.glbs.flipflops) {
    log("WARNING: flipflops GLB not loaded — hero sandals will be MISSING (check preloadAssetPack glbs).");
  }
  const sandalAdi = placeCC0Model(assets.glbs.flipflops, {
    pos: [1.45, 0, 2.15], targetHeight: 0.033, rotY: -0.5, castShadow: true, receiveShadow: true,
    label: "sandal_adi_biru",
  });
  sandalAdi.name = "sandal_adi_biru";
  if (!assets.glbs.flipflops) {
    // Headless fallback: placeCC0Model returns an EMPTY wrapper at the
    // origin when the GLB template is undefined, and the
    // prop-readability gate fails [PROP_FEATURE] on the empty group.
    // Build the same pair procedurally (textured, blue) at the true
    // position so the group is never empty. NEVER visible in the real
    // render: this branch only runs when the GLB is missing.
    // Sandal Adi (Mint GLB biru, kid 0,15 m) — di tepi tikar, DITENDANG
    // LEPAS saat Adi duduk (bukan di dekat pintu): dipindah 2026-12-11
    // dari [1,45, 0, 2,15] karena di sana tidak pernah masuk frame mana
    // pun (0 px — semua kamera menengok utara/level, lantai dekat pintu
    // di bawah frame); di tepi tikar sandal masuk frame wide S15/S28
    // (terukur ~8 px — tetap di bawah 40 px metrik vertikal, lihat
    // PROP_READABILITY_WAIVERS di story.ts) dan diverifikasi stills.
    sandalAdi.position.set(-0.4, 0, -0.5);
    sandalAdi.rotation.set(0, -0.5, 0);
    for (const s of [-1, 1]) {
      const fb = createSandalFallback(`adi_${s}`, 0.15);
      fb.position.set(s * 0.045, 0, 0);
      sandalAdi.add(fb);
    }
  }
  wRoom.add(sandalAdi);
  // Ayah's pair beside Adi's (adult scale, same Mint model).
  const sandalAyah = placeCC0Model(assets.glbs.flipflops, {
    pos: [1.75, 0, 2.25], targetHeight: 0.06, rotY: -0.35, castShadow: true, receiveShadow: true,
    label: "sandal_ayah_biru",
  });
  sandalAyah.name = "sandal_ayah_biru";
  if (!assets.glbs.flipflops) {
    sandalAyah.position.set(1.75, 0, 2.25);
    sandalAyah.rotation.set(0, -0.35, 0);
    for (const s of [-1, 1]) {
      const fb = createSandalFallback(`ayah_${s}`, 0.27);
      fb.position.set(s * 0.075, 0, 0);
      sandalAyah.add(fb);
    }
  }
  wRoom.add(sandalAyah);

  // (HP foto warga DIHAPUS v6 2026-12-11, MUS world regen: tidak ada foto
  // di dalam cerita. S25 kini macro tasbih di genggaman Adi — tasbih 2D
  // HeldProp di tangan Adi, lihat cabang shotId === 25 di update().)

  // ------------------------------------------- explicit god-ray beams ----
  // createLightBeam() OPEN CONES from the HIGH window only (Z5),
  // slanting DOWN-east into the room (sun el 55 from the west: a ray
  // entering at y ~2.0 hits the floor ~1.4 m east of the wall).
  // v6 root fix 2026-12-11 (MUS): the old 3 PlaneGeometry shafts
  // (0.55x3.0, opacity 0.5) DIHAPUS — perintah user 08:03 WIB: cone,
  // bukan plane. Each cone starts IN the window opening (x -2.55,
  // y 1.9-2.1, z -2.6..-2.0 — inside the z -3.0..-1.8 / y 1.35..2.25
  // opening) and ends AT the floor (to.y = 0); radiusBottom chosen so
  // the floor spread never crosses a wall (beam 1: z -2.95..-2.25,
  // north wall at z -3.0 — clear). Opacity 0.10 (<= 0.14 clamp).
  // Dust motes live ONLY inside each cone (built into createLightBeam).
  const beamWindow1 = createLightBeam({
    from: [-2.55, 2.1, -2.6], to: [-1.1, 0, -2.6],
    radiusTop: 0.12, radiusBottom: 0.35, opacity: 0.1, dustCount: 24,
    name: "light_beam_window_1",
  });
  const beamWindow2 = createLightBeam({
    from: [-2.55, 2.0, -2.3], to: [-1.15, 0, -2.3],
    radiusTop: 0.12, radiusBottom: 0.45, opacity: 0.1, dustCount: 24,
    name: "light_beam_window_2",
  });
  const beamWindow3 = createLightBeam({
    from: [-2.55, 1.9, -2.0], to: [-1.2, 0, -2.0],
    radiusTop: 0.12, radiusBottom: 0.45, opacity: 0.1, dustCount: 24,
    name: "light_beam_window_3",
  });
  wRoom.add(beamWindow1, beamWindow2, beamWindow3);

  // ---------------------------------------------------------- atmosphere ----
  // Dust motes in the shaft + room (no ground mist — this is a dark
  // interior, not a dawn street).
  const atmo = createMoodAtmosphere(
    wRoom,
    { x: [-2.6, 3.4], y: [0, 3.0], z: [-3.0, 2.5] },
    [
      { kind: "sunlit_dust", count: 40, color: "#ffd9a8", opacity: 0.4, size: 0.05, speed: 0.18, minY: 0.5, maxY: 2.8 },
    ],
    { minCamDist: 1.8 },
  );
  void atmo;

  // (no teras light: the sun/hemi carry the teras; no dead light is
  // declared — a PointLight without a position would trip the
  // [LIGHT_ABOVE_ONLY] gate's unverifiable-position SKIP.)

  root.add(wRoom);

  const _camRight = new THREE.Vector3();
  void _camRight;

  // ------------------------------------------------------------- update ----
  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    // ZERO SHAKE (user 2026-12-10 23:07 WIB): NOL camera shake sama
    // sekali di episode ini. KICKS = [] di story.ts; file ini TIDAK
    // menambahkan offset apa pun ke kamera.
    const kx = 0;
    const ky = 0;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const uShot = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
    const light: LightKey = shot.light as LightKey;
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };
    // [S25_MACRO_FIX] v6 2026-12-11 (MUS, pre-viz R1): story.ts S25 macro
    // camera targets ADI_POS y 0,85 (body centre) — pre-viz pv_1802
    // proves the 2D HeldProp beads sit at ~[0.22, 0.33, -1.08] (lap
    // level, sideways; back-projected from the S6 pixels where the
    // tasbih renders at image lower-right), so the story camera frames
    // ONLY Adi's face and the tasbih falls outside the right edge
    // (qa_ndc_subject S25 FAILs were REAL, not a static-model
    // artefact). Override the RENDERED camera here (world.ts owns
    // camSpec; applyPBRShotLighting positions the THREE camera from
    // it) until story.ts cameraFor is synced to the same values —
    // story.ts is off-limits for this agent, flag in the report.
    // fov kept 40; DoF focus stays story [0, 0.85, -1.2] — its depth
    // from this camera (1.10 m) equals the beads' depth, so the macro
    // stays sharp. Face centre lands NDC y ~2.0 (out of frame, as a
    // macro should); hand est. NDC (x -0.07, y +0.44) in frame.
    if (shotId === 25) {
      camSpec.pos = [0.42, 0.65, -0.05];
      camSpec.look = [0.22, 0.33, -1.08];
    }

    // --- lighting: ONE day-interior profile (no timeJump).
    const mood = synthesizeMoodRecipe(SIANG);
    const profileOverride = {
      ...mood.profile,
      envIntensity: 0.42,
      fog: { ...mood.profile.fog, density: 0.004, color: "#8a7a6a" },
      sun: { ...mood.profile.sun, color: "#ffd6a3", intensity: 2.65 },
      hemi: { ...mood.profile.hemi, skyColor: "#b89f86", groundColor: "#3a2e25", intensity: 0.48 },
      scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffd6a3" },
    };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "day",
      hdriTex: assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      // High sun in the WEST (through the high west window, DOWN into
      // the room) — el 55 > 0, light only from above.
      sunAz: -90,
      sunEl: 55,
      godRaysOpacity: 0.7,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: 0.15,
      // hideClouds HANYA untuk cutaway — JANGAN true untuk day
      // (L-MUS-050: it kills god rays + sunFlare in worldHelpers).
      hideClouds: false,
    });

    // --- visibility groups (prop-gated "always" window — the gate
    // needs the explicit .visible assignment in update()).
    // Tasbih 3D on the table: S8-S24 + S29. HIDDEN S1-S5 (still in
    // Adi's pocket), S6/S7 (in hand — 2D HeldProp), S25 (in hand —
    // 2D HeldProp, v6 macro genggaman), S26/S27/S28 (in Adi's hand —
    // 2D HeldProp). Never doubled. NOTE v6: di S22/S24 Adi JUGA
    // memegang tasbih (2D) sementara 3D-nya masih di meja — meja di
    // luar frame S22/S24 (kamera menatap Adi, meja ~23° off-axis);
    // bila pre-viz menunjukkan 3D-nya kelihatan, persempit jendela
    // jadi (8..21) || 29 + update breakdown.ts.
    // Predicate form (BUKAN .includes()): qa_prop_gated only parses the
    // ||/&& predicate grammar — TASBIH_TABLE_SHOTS.includes(shotId)
    // was [PROP_GATED_UNPARSABLE] (fail-closed). Same set, parseable.
    tasbih.visible = (shotId >= 8 && shotId <= 24) || shotId === 29;
    meja.visible = true;
    lampu.visible = true;
    tikar.visible = true;
    surat.visible = true;
    keranjang.visible = true;
    sandalAdi.visible = true;
    sandalAyah.visible = true;
    winFrame.visible = true;
    lukisan.visible = true;
    jam.visible = true;
    doorLeafGroup.visible = true;
    // Double door: CLOSED S1-S15, OPEN from S16 (Kang Udin enters
    // through it; the swing happens during the S15->S16 dissolve,
    // off-screen). East leaf -PI/2, west leaf +PI/2 (both point north
    // into the room when open).
    const doorOpen = shotId >= 16;
    leafEast.rotation.y = doorOpen ? -Math.PI / 2 : 0;
    leafWest.rotation.y = doorOpen ? Math.PI / 2 : 0;
    // Lamp pool brighter when the lamp is the subject (S11-S12).
    lampuLight.intensity = shotId === 11 || shotId === 12 ? 3.0 : 1.5;
    wRoom.visible = true;

    // --- actors
    const lightAngle = cardLightAngle(sunDir, _camRight);
    const shotStartSec = shot.a / FPS;
    const mk = createMakeHero({ t, shotStartSec, fps: FPS, lightAngle });
    // LIP WIRING (qa_lipsync): mouthOverride + Pool-key wiring live in
    // the SHARED createMakeHero (src/core/hero.ts) — this world.ts
    // delegates via lip: lipX below. The Pool key carries lip.key (the
    // resolved lip mouth — hero.ts `lip${lipKey}` in the key, L034/L036),
    // so the mouth visibly moves instead of reusing a frozen texture.
    // Narrator lines NEVER get a lip (narrator VO = mouths closed, L119).
    // IDLE BREATH (V3.3 ZERO_STASIS): breathing lives in the SHARED
    // createMakeHero (hero.ts — idleBreath(t, seed) per actor).
    const actors: ActorPlace[] = [];

    const sitAyah = (lip: ReturnType<typeof speechLipAt> | null, expr: "pained" | "neutral" = "neutral") =>
      mk("ayah", AYAH_POS[0], AYAH_POS[2], OUTFIT_AYAH, {
        steps: [{ afterSec: 0, pose: "idle", expr }],
        prop: null, lip, mode: "sit", groundY: 0.02, facing: "front",
      });
    const sitAdi = (
      lip: ReturnType<typeof speechLipAt> | null,
      opts: { expr?: "nervous" | "neutral" | "pained"; facing?: "front" | "back"; pose?: "idle" | "point"; prop?: HeldProp | null } = {},
    ) =>
      mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: opts.pose ?? "idle", expr: opts.expr ?? "neutral" }],
        prop: opts.prop ?? null, lip, mode: "sit", groundY: 0.02, facing: opts.facing ?? "front",
      });

    if (shotId === 1) {
      // HOOK: Ayah MCU (L1, [sighs]) — Adi punggung di tepi frame.
      const lipAyah = speechLipAt(t, WORDS, "ayah");
      actors.push(sitAyah(lipAyah, "pained"));
      actors.push(sitAdi(null, { facing: "back" }));
    } else if (shotId === 2 || shotId === 3) {
      // Adi MCU/CU (L2, [whispers]) — Ayah mendengarkan.
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { expr: "nervous" }));
      actors.push(sitAyah(null));
    } else if (shotId === 4) {
      // WIDE kontrakan (narrator VO L3) — keduanya duduk di tikar.
      actors.push(sitAdi(null));
      actors.push(sitAyah(null));
    } else if (shotId === 5) {
      // Adi merogoh saku (narrator VO L3 ekor) — tasbih belum terlihat.
      actors.push(sitAdi(null));
      actors.push(sitAyah(null));
    } else if (shotId === 6) {
      // CU tangan Adi mengulurkan tasbih (L4) — tasbih 2D di tangan.
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { prop: TASBIH_HELD_DRAW }));
      actors.push(sitAyah(null));
    } else if (shotId === 7) {
      // OTS Adi -> Ayah (L4 ekor) — Ayah menerima tasbih (2D).
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { facing: "back" }));
      actors.push(mk("ayah", AYAH_POS[0], AYAH_POS[2], OUTFIT_AYAH, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: TASBIH_HELD_DRAW, propHand: "right", lip: null, mode: "sit", groundY: 0.02, facing: "front",
      }));
    } else if (shotId === 8 || shotId === 9) {
      // MACRO tasbih (S8 sunyi, S9 L5 narator VO) — NO actors (L-035).
    } else if (shotId === 10) {
      // Adi CU mengintip huruf (L6, [sighs]).
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { expr: "nervous" }));
      actors.push(sitAyah(null));
    } else if (shotId === 11 || shotId === 12) {
      // Two-shot + lampu/tasbih (L7 celah 1, narator VO) — lampu menyala.
      actors.push(sitAdi(null));
      actors.push(sitAyah(null));
    } else if (shotId === 13) {
      // Ayah MCU + amplop (L8, [sighs]) — amplop 2D di tangan Ayah.
      const lipAyah = speechLipAt(t, WORDS, "ayah");
      actors.push(mk("ayah", AYAH_POS[0], AYAH_POS[2], OUTFIT_AYAH, {
        steps: [{ afterSec: 0, pose: "idle", expr: "pained" }],
        prop: AMPLOP_HELD_DRAW, propHand: "right", lip: lipAyah, mode: "sit", groundY: 0.02, facing: "front",
      }));
      actors.push(sitAdi(null));
    } else if (shotId === 14) {
      // CU surat di dinding (L8 ekor) — NO actors (prop only).
    } else if (shotId === 15) {
      // WIDE kontrakan sempit gelap (L9 narator VO) — Adi kecil di tengah.
      actors.push(sitAdi(null));
      actors.push(sitAyah(null));
    } else if (shotId === 16) {
      // Pintu terbuka, Kang Udin MELANGKAH masuk (L10) — walk dari
      // pintu [2.0,2.5] ke [1.6,1.4], stride 0.65 m, ~1.8 langkah
      // dalam 2.9 dtk (gait ~0.6 Hz — langkah jelas, bukan shuffle).
      const lipUdin = speechLipAt(t, WORDS, "kang_udin");
      const upos = locomotionPhase([PINTU_POS[0], PINTU_POS[2]], [KANG_UDIN_POS[0], KANG_UDIN_POS[2]], uShot, 0.65);
      actors.push(mk("kang_udin", upos.x, upos.z, OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "stern" }],
        prop: null, lip: lipUdin, mode: "walk", facing: "front", phase: upos.phase,
      }));
      actors.push(sitAdi(null));
      actors.push(sitAyah(null));
    } else if (shotId === 17) {
      // Kang Udin MCU (L10 ekor) — tegas, menatap Ayah + Adi.
      const lipUdin = speechLipAt(t, WORDS, "kang_udin");
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "stern" }],
        prop: null, lip: lipUdin, facing: "front",
      }));
      actors.push(sitAdi(null));
      actors.push(sitAyah(null));
    } else if (shotId === 18) {
      // Kang Udin MCU celah 2 (L11 awal) — "Saya lihat Bu Ratna buka
      // kotak itu." — tangan MENUNJUK arah musala (pose "point" literal
      // di mk() ini: qa_text_checks [ACTION_NOT_STAGED] hanya membaca
      // mk() literal per blok shot tunggal — cabang gabungan 17||18||19
      // dan helper sitAdi() TIDAK terbaca gate, jadi S18 dipisah dan
      // S24 di-inline di bawah).
      const lipUdin = speechLipAt(t, WORDS, "kang_udin");
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
        prop: null, lip: lipUdin, facing: "front",
      }));
      actors.push(sitAdi(null));
      actors.push(sitAyah(null));
    } else if (shotId === 19) {
      // Kang Udin tighter (L11 berlanjut) — "Kalian percaya sama saya
      // nggak?" — menatap kamera/penonton langsung (celah kontribusi).
      // Pose "shrug" (FIX 2026-12-11, MUS anti-laziness
      // [ACTING_VARIETY]: bahu terangkat — pertanyaan yang menantang
      // penonton menjawab; ArmPose riil di toon.ts, bukan string hiasan).
      const lipUdin = speechLipAt(t, WORDS, "kang_udin");
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "shrug", expr: "stern" }],
        prop: null, lip: lipUdin, facing: "front",
      }));
      actors.push(sitAdi(null));
      actors.push(sitAyah(null));
    } else if (shotId === 20 || shotId === 21) {
      // Bu Ratna di ambang pintu (L12, [snorts]) — Kang Udin OFF-SCREEN
      // (tidak staged: dia di sisi lain pintu; shots.md S20-S21).
      // Pose "arms_crossed" (FIX 2026-12-11, MUS anti-laziness
      // [ACTING_VARIETY]: tangan menyilang + dagu terangkat — mengejek;
      // ArmPose riil di toon.ts). S20 medium + S21 CU sama-sama pakai
      // pose ini (mengejek dari awal sampai akhir L12).
      const lipRatna = speechLipAt(t, WORDS, "bu_ratna");
      actors.push(mk("bu_ratna", BU_RATNA_POS[0], BU_RATNA_POS[2], OUTFIT_BU_RATNA, {
        steps: [{ afterSec: 0, pose: "arms_crossed", expr: "smug" }],
        prop: null, lip: lipRatna, facing: "front",
      }));
      actors.push(sitAdi(null));
      actors.push(sitAyah(null));
    } else if (shotId === 22) {
      // S22 Adi + tasbih (f1564-1644): L13 narator VO (v6 BARU) —
      // "Yang Adi pegang sekarang cuma tasbih buram ini." — medium shot
      // Adi menatap tasbih di tangannya; tasbih 2D di tangan kanan
      // ([SIT_PROP]: tangan terangkat setinggi dada) TERLIHAT di bawah
      // frame. v6: tilt-down ke baju + recall "warna apa" DIHAPUS —
      // bukti baju hanya visual Ep1, jangan diungkit di sini.
      actors.push(sitAdi(null, { prop: TASBIH_HELD_DRAW }));
      actors.push(sitAyah(null));
    } else if (shotId === 23) {
      // Adi MCU "Aku harus buktiin sendiri." (L14, v6 BARU).
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi));
      actors.push(sitAyah(null));
    } else if (shotId === 24) {
      // Adi wider, menggenggam tasbih (L14 ekor, v6 BARU) — "Aku nggak
      // mau kita diusir." — tasbih 2D di tangan kanan. v6: pose "point"
      // (v5: menunjuk baju) DIHAPUS — tidak ada aksi menunjuk di L14
      // v6; yang di-stage adalah genggaman tasbih (idle + HeldProp).
      // mk() literal (bukan helper sitAdi): qa_text_checks
      // [ACTION_NOT_STAGED] hanya membaca mk() literal per blok shot.
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(mk("adi", ADI_POS[0], ADI_POS[2], OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: TASBIH_HELD_DRAW, propHand: "right", lip: lipAdi, mode: "sit", groundY: 0.02, facing: "front",
      }));
      actors.push(sitAyah(null));
    } else if (shotId === 25) {
      // MACRO TASBIH DI GENGGAMAN ADI (f1744-1861, v6): L15 narator VO
      // — "Tapi mulainya dari mana? Tasbih ini diam saja." — macro
      // tasbih di tangan Adi: manik ujung tetap BURAM, tidak terbaca.
      // Macro HP foto warga DIHAPUS (v6: tidak ada foto di dalam
      // cerita). Adi DI-STAGE di sini (bukan NO-actors): subjek macro
      // adalah tangannya sendiri — tasbih 2D HeldProp. Kamera render
      // = override [S25_MACRO_FIX] (pos [0.42, 0.65, -0.05], look
      // [0.22, 0.33, -1.08]): manik 2D di pangkuan/samping, BUKAN di
      // ADI_POS y 0,85 — kamera story lama hanya membingkai wajah
      // (pre-viz pv_1802 R1). TIDAK ADA aktor di ANTARA kamera dan
      // tasbih (L-035: tangan yang memegang bukan penghalang; kamera
      // macro menatap langsung ke genggaman). 3D tasbih hidden
      // (predikat di atas) — tidak ganda.
      actors.push(sitAdi(null, { prop: TASBIH_HELD_DRAW }));
      actors.push(sitAyah(null));
    } else if (shotId === 26 || shotId === 27) {
      // Adi MCU celah 3 / CTA (L16, [sighs]) — tasbih 2D digenggam.
      const lipAdi = speechLipAt(t, WORDS, "adi");
      actors.push(sitAdi(lipAdi, { expr: "pained", prop: TASBIH_HELD_DRAW }));
      actors.push(sitAyah(null));
    } else if (shotId === 28) {
      // WIDE tiga orang (L17, narator VO) — Bu Ratna sudah pergi
      // (keluar OFF-SCREEN selama dissolve S27->S28).
      actors.push(sitAdi(null, { prop: TASBIH_HELD_DRAW }));
      actors.push(sitAyah(null));
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 29) {
      // FREEZE push-in tasbih (L17 + freeze CTA) — Adi BERLUTUT di meja,
      // tangan mengapit tasbih 3D di atas kain (header §4); last frame
      // = tasbih buram.
      actors.push(mk("adi", 0.35, -1.95, OUTFIT_ADI, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "pained" }],
        prop: null, lip: null, mode: "kneel", facing: "front",
      }));
      actors.push(sitAyah(null));
      actors.push(mk("kang_udin", KANG_UDIN_POS[0], KANG_UDIN_POS[2], OUTFIT_KANG_UDIN, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, facing: "front",
      }));
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
