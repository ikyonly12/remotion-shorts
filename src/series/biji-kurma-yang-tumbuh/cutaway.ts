// cutaway.ts — Dalil Cutaway diorama (biji-kurma-yang-tumbuh, S24–S25).
//
// Built by the world worker (Fase 2); the parallel cutaway worker may
// extend it. Adapted from the remake cutaway pattern (2531-line world
// precedent) with this episode's content: HR MUSLIM 1631 + pepatah ulama.
//
// LAYOUT CORRECTION (measured, Fase 2): the Fase 1 breakdown placed the
// side labels at local x ±1.8 — OUTSIDE the orbit iris (±0.58 m in S24
// at radius 3.0, ±0.81 m in S25 at radius 4.2, fov 38). Labels that far
// off-axis never enter the frame. All labels here sit ON the board
// stack within ±0.55 m horizontal / ±1.0 m vertical of the diorama
// centre, so each reads full as the orbit sweeps. The growth stages sit
// below the board at local (-0.15, -0.85, +0.35), in front of the
// backdrop, clear of the pepatah label's right half.
//
// Dalil (SCRIPT.md, verbatim): "Apabila manusia meninggal dunia,
// terputuslah amalnya kecuali tiga: sedekah jariyah, ilmu yang
// bermanfaat, atau anak saleh yang mendoakannya." — HR MUSLIM 1631.
// Pepatah ulama (honestly labelled, NOT hadits): "Rajab menanam,
// Sya'ban menyiram, Ramadan menuai."

import * as THREE from "three";
import { ctex } from "../../core/paint";
import { makePBRMat } from "../../core/pbr";
import { signBoardTex } from "../../core/textures";
import { FPS } from "../../core/camera";
import { NOINK } from "../../core/ink";
import type { LoadedAssets } from "../../core/assets";
import { createTexturedDate } from "../../core/texturedProps";
import { PAPAN_JARIYAH_POS } from "./story";
import { createDateSeedling, createDatePalmSapling } from "./props";

/** Name of the isolated diorama group (world.ts toggles visibility per shot). */
export const DALIL_CUTAWAY_GROUP_NAME = "dalilCutaway";

/** S24 first frame (retime RIIL f3644d1) — the animation is anchored here. */
const CUTAWAY_START_F = 1600;
/** S24+S25 total hold (f1600–f1897 = 297f ≈ 9.9 s). */
const CUTAWAY_HOLD_S = 9.9;
/** "Sedekah jariyah" is spoken at L15 start f1719 → localT 3.97 s. */
const TITLE_GLOW_AT_S = 4.0;

const smooth01 = (x: number): number => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

/** Same label helper shape as the ep 4 sedekah rig (gate-readable). */
function makeLabel(
  key: string,
  lines: string[],
  style: "poster_kertas" | "papan_kayu_cat" | "papan_kapur" | "neon_box",
  w: number,
  h: number,
  opts: {
    bg?: string;
    accentBg?: string;
    accentCol?: string;
    textCol?: string;
    fontSize?: number;
    standard?: boolean;
    emissive?: string;
  } = {},
): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial | THREE.MeshBasicMaterial> {
  const tex = signBoardTex(key, lines, {
    w: 1024,
    h: Math.round(1024 * (h / w)),
    style,
    bg: opts.bg ?? "#f2e4ce",
    accentBg: opts.accentBg ?? "#d9a24e",
    accentCol: opts.accentCol ?? "#2e2a26",
    textCol: opts.textCol ?? "#2e2a26",
    fontSize: opts.fontSize ?? 50,
  });
  tex.repeat.x = 1; // L060: drawn normally, never flipped
  const material = opts.standard
    ? new THREE.MeshStandardMaterial({
        map: tex,
        emissive: new THREE.Color(opts.emissive ?? "#000000"),
        emissiveIntensity: 0.05,
        roughness: 0.85,
        metalness: 0.0,
      })
    : new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  if (!opts.standard) m.layers.set(NOINK);
  return m;
}

export function buildDalilCutaway(root: THREE.Group, assets?: LoadedAssets): void {
  void assets;
  const group = new THREE.Group();
  group.name = DALIL_CUTAWAY_GROUP_NAME;
  group.position.set(PAPAN_JARIYAH_POS[0], PAPAN_JARIYAH_POS[1], PAPAN_JARIYAH_POS[2]);

  // ---- Backdrop: golden morning sky (>= 2 m, [EDU_VOID_BACKDROP]) ----
  const skyTex = ctex("kurma_cut_sky", 1024, 640, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 640);
    grad.addColorStop(0, "#7fb0d8"); // morning blue, top
    grad.addColorStop(0.45, "#c8d8a8"); // pale green-gold
    grad.addColorStop(0.72, "#f0c060"); // golden horizon
    grad.addColorStop(1, "#e8a84a"); // warm ground haze
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 640);
    // Sun disc, low centre-right.
    const sun = g.createRadialGradient(640, 420, 10, 640, 420, 150);
    sun.addColorStop(0, "rgba(255,240,190,0.95)");
    sun.addColorStop(0.4, "rgba(255,210,120,0.55)");
    sun.addColorStop(1, "rgba(255,210,120,0)");
    g.fillStyle = sun;
    g.fillRect(420, 200, 440, 440);
    // Distant palm + roof silhouettes along the bottom.
    g.fillStyle = "rgba(60,70,40,0.55)";
    for (let x = 0; x < 1024; x += 90) {
      g.beginPath();
      g.moveTo(x + 20, 640);
      g.lineTo(x + 20, 560);
      g.lineTo(x + 45, 545);
      g.lineTo(x + 70, 560);
      g.lineTo(x + 70, 640);
      g.closePath();
      g.fill();
    }
    // Soft god-ray shafts from the sun.
    g.fillStyle = "rgba(255,235,170,0.16)";
    for (let i = 0; i < 4; i++) {
      g.save();
      g.translate(640, 420);
      g.rotate(-0.5 + i * 0.28);
      g.fillRect(-14, 0, 28, 420);
      g.restore();
    }
  });
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.0),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  backdrop.position.set(0, 0, -0.9);
  backdrop.name = "cutaway_backdrop";
  group.add(backdrop);

  // ---- Board stack (all labels within the orbit iris) ----
  // Title: SEDEKAH JARIYAH (breakdown id: label_sedekah_jariyah).
  const title = makeLabel(
    "kurma_label_sedekah",
    ["SEDEKAH JARIYAH"],
    "papan_kayu_cat",
    1.1,
    0.2,
    { fontSize: 48, standard: true, emissive: "#d9a24e", bg: "#e8d8b8", accentBg: "#b98a3a" },
  );
  title.position.set(0, 0.62, 0.02);
  title.name = "label_sedekah_jariyah";
  group.add(title);

  // Hadith words plaque (breakdown id: papan_jariyah).
  const words = makeLabel(
    "kurma_label_hadith",
    [
      "amal manusia terputus kecuali tiga —",
      "sedekah jariyah, ilmu yang bermanfaat,",
      "atau anak saleh yang mendoakannya.",
    ],
    "poster_kertas",
    1.1,
    0.55,
    { fontSize: 40, bg: "#f6ead2", textCol: "#2e2a26" },
  );
  words.position.set(0, 0.18, 0.02);
  words.name = "papan_jariyah";
  group.add(words);

  // Attribution (breakdown id: label_hr_muslim).
  const attrib = makeLabel(
    "kurma_label_hr",
    ["HR MUSLIM 1631"],
    "papan_kapur",
    0.7,
    0.16,
    { fontSize: 44, bg: "#2e2a26", textCol: "#f2e4ce", accentBg: "#d9a24e" },
  );
  attrib.position.set(0, -0.18, 0.05);
  attrib.name = "label_hr_muslim";
  group.add(attrib);

  // Pepatah ulama — honestly labelled, NOT hadits (breakdown id: label_pepatah_ulama).
  const pepatah = makeLabel(
    "kurma_label_pepatah",
    ["Rajab menanam, Sya'ban menyiram,", "Ramadan menuai — pepatah ulama"],
    "papan_kapur",
    1.1,
    0.24,
    { fontSize: 40, bg: "#3a3a2e", textCol: "#e8dcc0", accentBg: "#7a9a5a" },
  );
  pepatah.position.set(0, -0.42, 0.05);
  pepatah.name = "label_pepatah_ulama";
  group.add(pepatah);

  // ---- Growth mechanism: biji -> tunas -> pohon kurma ----
  // Soil mound at local (-0.15, -0.85, +0.35); the plant grows up from it.
  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 16, 10),
    makePBRMat({ key: "kurma_cutmound", color: "#4a3220", roughness: 0.95 }),
  );
  mound.scale.set(1.3, 0.32, 1.0);
  mound.position.set(-0.15, -0.88, 0.35);
  mound.castShadow = true;
  mound.name = "cutaway_mound";
  group.add(mound);

  const stageBiji = new THREE.Group();
  stageBiji.name = "stage_biji";
  const biji = createTexturedDate({ key: "cut_biji", radius: 0.035 });
  biji.position.set(-0.15, -0.78, 0.35);
  stageBiji.add(biji);
  group.add(stageBiji);

  const stageTunas = new THREE.Group();
  stageTunas.name = "stage_tunas";
  const tunas = createDateSeedling({ key: "cut_tunas", leaves: 5, height: 0.35 });
  tunas.position.set(-0.15, -0.82, 0.35);
  stageTunas.add(tunas);
  stageTunas.scale.setScalar(0.001);
  group.add(stageTunas);

  const stagePohon = new THREE.Group();
  stagePohon.name = "stage_pohon";
  const pohon = createDatePalmSapling("cut_pohon");
  pohon.scale.setScalar(0.75);
  pohon.position.set(-0.15, -0.82, 0.35);
  stagePohon.add(pohon);
  stagePohon.scale.setScalar(0.001);
  group.add(stagePohon);

  // Warm light sweep across the board (the mechanism's second motion).
  const sweep = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 1.3),
    new THREE.MeshBasicMaterial({
      color: "#ffe9a8",
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  sweep.position.set(-0.55, 0.2, 0.06);
  sweep.name = "cutaway_sweep";
  group.add(sweep);

  // ---- Animation driver (world.ts calls root.userData.update(t)) ----
  const update = (t: number): void => {
    const u = Math.max(0, Math.min(1, t / CUTAWAY_HOLD_S));
    void u;
    // Biji: full until 2.5 s, then sinks away.
    stageBiji.scale.setScalar(1 - smooth01((t - 2.5) / 0.6));
    // Tunas: grows 2.5-5.0 s, stays.
    stageTunas.scale.setScalar(Math.max(0.001, smooth01((t - 2.5) / 2.5)));
    // Pohon: grows 5.5-8.5 s.
    stagePohon.scale.setScalar(Math.max(0.001, smooth01((t - 5.5) / 3.0)));
    // Title glow steps up when "sedekah jariyah" is spoken.
    const titleMat = title.material as THREE.MeshStandardMaterial;
    titleMat.emissiveIntensity = t >= TITLE_GLOW_AT_S ? 0.55 : 0.05;
    // Light sweep: crosses the board once, 1.0-6.0 s.
    const su = smooth01((t - 1.0) / 5.0);
    sweep.position.x = -0.55 + su * 1.1;
    (sweep.material as THREE.MeshBasicMaterial).opacity = t > 1.0 && t < 6.0 ? 0.22 : 0.0;
  };
  group.userData.dalilCutawayUpdate = update;
  root.userData.update = update;
  root.add(group);
}

/** Per-frame tick (same as root.userData.update). t = seconds since S24 start. */
export function tickDalilCutaway(root: THREE.Group, t: number): void {
  const update = root.userData.update as ((t: number) => void) | undefined;
  if (update) update(t);
}

export { CUTAWAY_START_F, FPS };
