// Dalil Cutaway Rig — "Bedug Bunyi Sendiri" (episode-local rig).
//
// Diorama tiga petak kebun di PAPAN_KEBUN_POS (story.ts): satu bedeng
// tanah dengan tiga petak berdampingan — Rajab: bibit (seedling),
// Sya'ban: tanaman disiram (tanaman + kaleng siram + tetes air jatuh),
// Ramadan: panen (batang gandum emas + keranjang) — + label
// "KATA ULAMA — BUKAN HADITS" yang MENYALA BERGILIRAN (stepped
// emissive pada label + cincin emas berputar) + strip
// "Senin-Kamis · Ayyamul Bidh". TIDAK ADA otak/belt di rig ini.
//
// KEJUJURAN (SCRIPT.md §DALIL — JANGAN PERNAH dilanggar):
// "Rajab bulan menanam, Sya'ban menyiram, Ramadan menuai" adalah kata
// ulama (Abu Bakr al-Balkhi / Dzun-Nun al-Mishri), BUKAN hadits —
// banner di rig ini mengatakannya persis begitu, dan tidak ada teks
// "Nabi bersabda" di mana pun. Puasa Senin-Kamis dan Ayyamul Bidh
// adalah sunnah umum yang dipakai sebagai LATIHAN (bukan "puasa Rajab"
// khusus) — strip menyebut namanya saja, tanpa klaim keutamaan khusus.
//
// WIRING (world.ts — ditulis worker paralel):
//   import { buildDalilCutaway, tickDalilCutaway } from "./cutaway";
//   buildDalilCutaway(wCutaway, assets);        // sekali, saat createWorld
//   tickDalilCutaway(wCutaway, t);              // tiap frame, di update()
//   // — atau baca langsung wCutaway.userData.update(t), kontrak yang
//   //   dipakai world.ts saat ini (keduanya di-set oleh builder ini).
// Grup rig bernama "dalilCutaway" (root.getObjectByName) — world.ts
// menampilkannya HANYA di S14-S15 (scene "cutaway_kebun") dan
// menyembunyikannya di shot lain (per-shot .visible group, L090).
// Diorama ini day-lit di dalam episode malam (exempt dari kontinuitas
// waktu — scene mengandung "cutaway", story.ts).
//
// GATE NOTES (scripts/qa_edu_cutaway.mjs, L152-L156):
// - Backdrop: `skyBackdrop` PlaneGeometry 6.0 m (>= 2 m) —
//   [EDU_VOID_BACKDROP].
// - Labels: semua label >= 0.5 m, fontSize >= 40 (banner 56, strip
//   puasa 44, label petak 44) — [EDU_LABEL_TOO_SMALL].
// - Teks TIDAK PERNAH di-flip: semua texture repeat.x = 1 (L060) —
//   [EDU_BELT_FLIPPED]. Tidak ada belt.
// - Mekanisme: cincin emas berputar kontinu + stepped emissive dua
//   tahap pada label BUKAN HADITS + flare cincin —
//   [EDU_MECHANISM_STATIC].
// - Tidak ada otak di rig ini — [EDU_BRAIN_FLAT_SPHERE] skip.
//
// FRAMING FLAG (untuk koordinator — BUKAN cacat rig): kamera S14/S15
// (story.ts, LOCKED) mengorbit radius 3,0/4,2 m, fov 38, look
// [0, 1.65, -1.9] — iris horizontal di bidang diorama hanya selebar
// ±0,58 m (S14) dan ±0,81 m (S15). Yang TERBACA penuh di S14: banner
// dua baris + strip puasa + label petak tengah + ketiga tanaman
// (bibit di kiri dan gandum di kanan masuk frame sebagai tanaman —
// kata bulan di label petak samping terpotong paruh luarnya di S14).
// Ketiga label petak TERBACA PENUH di S15 (radius 4,2 m) saat orbit
// menyapu tiap petak ke tengah frame. Pola yang sama seperti placard
// ep 2 (di luar iris S12, masuk lewat pan S13) — bukan cacat, tapi
// dicatat supaya checklist stills tidak kaget.
//
// GLYPH VERIFICATION (L060): teks banner + strip + label petak
// diverifikasi huruf-per-huruf dari render canvas signBoardTex (bukan
// still kecil) — lihat laporan worker cutaway; ejaan persis seperti
// SCRIPT.md §DALIL.
import * as THREE from "three";
import { LoadedAssets } from "../../core/assets";
import { FPS } from "../../core/camera";
import { NOINK } from "../../core/ink";
import { ctex } from "../../core/paint";
import { makePBRMat } from "../../core/pbr";
import { boxGeo, V } from "../../core/props";
import { signBoardTex } from "../../core/textures";
import { PAPAN_KEBUN_POS } from "./story";

/** Name of the isolated diorama group (world.ts toggles its visibility per shot). */
export const DALIL_CUTAWAY_GROUP_NAME = "dalilCutaway";

/** S14 first frame (story.ts SHOTS) — the lighting sequence is anchored here. */
const CUTAWAY_START_F = 1071;
const CUTAWAY_START_T = CUTAWAY_START_F / FPS; // 35.7 s

const smooth01 = (x: number): number => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

/** Same label helper shape as the ep 2 doa rig (gate-readable). */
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
    /** Build a lit Standard material (labels that glow) instead of unlit Basic. */
    standard?: boolean;
    emissive?: string;
  } = {},
): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial | THREE.MeshBasicMaterial> {
  const tex = signBoardTex(key, lines, {
    w: 1024,
    h: Math.round(1024 * (h / w)),
    style,
    bg: opts.bg ?? "#20242c",
    accentBg: opts.accentBg ?? "#d9a24e",
    accentCol: opts.accentCol ?? "#f2e7ce",
    textCol: opts.textCol ?? "#f4ead2",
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

// Petak kebun — tiga tahap, kiri ke kanan: menanam, menyiram, menuai.
// Label satu baris per petak supaya tiap baris dirender pada fontSize
// penuh (baris ke-2+ di satu label menyusut 0.72x).
const PLOT_X = [-0.52, 0, 0.52];
const PLOT_LABELS: string[] = ["RAJAB — MENANAM", "SYA'BAN — MENYIRAM", "RAMADAN — MENUAI"];

/**
 * Builds the Dalil Cutaway diorama into `root` (isolated group centred
 * at PAPAN_KEBUN_POS). Fully procedural (canvas textures + standard
 * materials) — `assets` is only used for an optional preloaded wood PBR
 * triplet on the plinth; the rig needs no async assets of its own.
 * Animation runs via the per-frame tick, stashed on
 * `root.userData.dalilCutawayUpdate` and `root.userData.update` —
 * world.ts drives it (currently via `wCutaway.userData.update(t)`)
 * from its own update loop; `tickDalilCutaway(root, t)` does the same.
 */
export function buildDalilCutaway(root: THREE.Group, assets: LoadedAssets): void {
  const group = new THREE.Group();
  group.name = DALIL_CUTAWAY_GROUP_NAME;
  group.position.set(PAPAN_KEBUN_POS[0], PAPAN_KEBUN_POS[1], PAPAN_KEBUN_POS[2]);

  // ---- Backdrop: day-lit garden sky (>= 2 m, [EDU_VOID_BACKDROP]) ----
  // Pale blue morning sky over warm horizon light, sun glow top-east,
  // two green hills closing the base line, a palm silhouette east.
  // No beige void behind the garden bed, ever.
  const skyTex = ctex("kebun_sky", 1024, 640, (g) => {
    const grad = g.createLinearGradient(0, 640, 0, 0);
    grad.addColorStop(0, "#8fae7a"); // hill green, bottom
    grad.addColorStop(0.3, "#eaf6d8"); // pale morning green
    grad.addColorStop(0.62, "#cfe8f2"); // pale blue
    grad.addColorStop(1, "#a8d4ea"); // morning blue, top
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 640);
    // Sun glow (warm half of the light pair), top-east.
    const glow = g.createRadialGradient(790, 92, 8, 790, 92, 200);
    glow.addColorStop(0, "rgba(255, 214, 120, 0.95)");
    glow.addColorStop(1, "rgba(255, 214, 120, 0)");
    g.fillStyle = glow;
    g.fillRect(560, 0, 460, 320);
    g.fillStyle = "#ffdf8a";
    g.beginPath();
    g.arc(790, 92, 34, 0, Math.PI * 2);
    g.fill();
    // Two soft clouds.
    g.fillStyle = "rgba(255, 255, 255, 0.85)";
    for (const [cx, cy, cw] of [[250, 120, 150], [430, 190, 110]] as const) {
      g.beginPath();
      g.ellipse(cx, cy, cw / 2, 26, 0, 0, Math.PI * 2);
      g.ellipse(cx + 30, cy - 16, cw / 3, 20, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Distant hills at the base.
    g.fillStyle = "#6d8f5c";
    g.beginPath();
    g.moveTo(0, 640);
    g.quadraticCurveTo(260, 470, 560, 640);
    g.closePath();
    g.fill();
    g.fillStyle = "#5d7f57";
    g.beginPath();
    g.moveTo(420, 640);
    g.quadraticCurveTo(720, 500, 1024, 640);
    g.closePath();
    g.fill();
    // Palm silhouette, east edge.
    g.strokeStyle = "#3f5c33";
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(905, 640);
    g.quadraticCurveTo(895, 540, 915, 470);
    g.stroke();
    g.lineWidth = 7;
    for (const [dx, dy] of [[-58, -22], [-38, -48], [0, -58], [40, -46], [60, -18]] as const) {
      g.beginPath();
      g.moveTo(915, 470);
      g.quadraticCurveTo(915 + dx * 0.6, 470 + dy * 0.7, 915 + dx, 470 + dy);
      g.stroke();
    }
  });
  const skyBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 3.2),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  skyBackdrop.position.set(0, 0.35, -0.7);
  skyBackdrop.layers.set(NOINK);
  group.add(skyBackdrop);

  // ---- Grounded plinth + soil bed (zero floating) ----
  const woodTriplet = assets.pbr["wood_teak"] ?? assets.pbr["wood_planks"] ?? null;
  const teakMat = makePBRMat({
    key: "kebun_teak",
    color: "#4a3423",
    roughness: 0.78,
    triplet: woodTriplet,
  });
  // Plinth: the diorama's wooden display base (bottom -1.0 sits
  // against the backdrop base, top -0.64 carries the soil).
  const plinth = new THREE.Mesh(boxGeo(V(-1.3, -1.0, -0.3), V(1.3, -0.64, 0.4), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = true;
  group.add(plinth);
  const soilMat = makePBRMat({ key: "kebun_soil", color: "#4a3220", roughness: 0.95 });
  const soilBed = new THREE.Mesh(boxGeo(V(-0.95, -0.64, -0.2), V(0.95, -0.46, 0.3), 0, true), soilMat);
  soilBed.castShadow = soilBed.receiveShadow = true;
  group.add(soilBed);
  // Low wooden dividers between the three plots.
  for (const dx of [-0.315, 0.315]) {
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.5), teakMat);
    div.position.set(dx, -0.41, 0.05);
    div.castShadow = true;
    group.add(div);
  }
  // Grass tufts scattered on the soil (fixed positions, no RNG drift).
  const grassMat = new THREE.MeshStandardMaterial({ color: "#4d7a35", roughness: 0.9 });
  const tuftSpots: Array<[number, number]> = [
    [-0.88, 0.2], [-0.7, -0.12], [-0.3, 0.22], [-0.12, -0.14],
    [0.28, 0.22], [0.38, -0.14], [0.72, 0.2], [0.86, -0.1],
  ];
  for (const [tx, tz] of tuftSpots) {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.075, 6), grassMat);
    tuft.position.set(tx, -0.42, tz);
    group.add(tuft);
  }

  // ---- Shared plant materials ----
  const leafMat = new THREE.MeshStandardMaterial({ color: "#3f7a34", roughness: 0.85 });
  const stemMat = new THREE.MeshStandardMaterial({ color: "#4a7a3a", roughness: 0.85 });
  const wheatMat = new THREE.MeshStandardMaterial({ color: "#d9a441", roughness: 0.7 });
  const wheatStemMat = new THREE.MeshStandardMaterial({ color: "#b98a2e", roughness: 0.8 });

  const leaf = (x: number, y: number, z: number, s: number, rotZ: number): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), leafMat);
    m.scale.set(s, s * 0.22, s * 0.55);
    m.position.set(x, y, z);
    m.rotation.z = rotZ;
    m.castShadow = true;
    return m;
  };

  // ---- Plot 1 — Rajab: bibit (seedling) ----
  // One small sprout + a younger sister sprout, on a soil mound.
  const mound = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), soilMat);
  mound.scale.set(1, 0.4, 1);
  mound.position.set(PLOT_X[0], -0.44, 0.05);
  group.add(mound);
  const sproutStem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.22, 8), stemMat);
  sproutStem.position.set(PLOT_X[0], -0.35, 0.05);
  sproutStem.castShadow = true;
  group.add(sproutStem);
  group.add(leaf(PLOT_X[0] - 0.055, -0.26, 0.05, 0.85, 0.6));
  group.add(leaf(PLOT_X[0] + 0.055, -0.26, 0.05, 0.85, -0.6));
  const sprout2 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.013, 0.12, 8), stemMat);
  sprout2.position.set(PLOT_X[0] + 0.14, -0.4, 0.12);
  group.add(sprout2);
  group.add(leaf(PLOT_X[0] + 0.1, -0.35, 0.12, 0.6, 0.6));
  group.add(leaf(PLOT_X[0] + 0.18, -0.35, 0.12, 0.6, -0.6));

  // ---- Plot 2 — Sya'ban: tanaman disiram (watered plant) ----
  // Taller plant on a dark wet patch, watering can mid-pour above it
  // (frozen-action diorama prop) + a thin water arc + falling drops.
  const wetMat = new THREE.MeshStandardMaterial({ color: "#2e1f12", roughness: 1.0 });
  const wetPatch = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), wetMat);
  wetPatch.rotation.x = -Math.PI / 2;
  wetPatch.position.set(PLOT_X[1], -0.455, 0.05);
  group.add(wetPatch);
  const plantStem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.42, 8), stemMat);
  plantStem.position.set(PLOT_X[1], -0.25, 0.05);
  plantStem.castShadow = true;
  group.add(plantStem);
  group.add(leaf(PLOT_X[1] - 0.075, -0.14, 0.05, 1.15, 0.55));
  group.add(leaf(PLOT_X[1] + 0.075, -0.05, 0.05, 1.15, -0.55));
  group.add(leaf(PLOT_X[1] - 0.07, 0.03, 0.05, 1.0, 0.5));
  group.add(leaf(PLOT_X[1] + 0.06, -0.1, 0.09, 0.9, -0.5));
  // Watering can (galvanised green), tilted, spout down-left.
  const canMat = new THREE.MeshStandardMaterial({ color: "#5a7d5a", roughness: 0.5, metalness: 0.35 });
  const canGroup = new THREE.Group();
  canGroup.position.set(0.3, 0.45, 0.15);
  canGroup.rotation.z = -0.45;
  const canBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.16, 14), canMat);
  canBody.castShadow = true;
  canGroup.add(canBody);
  const canSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.028, 0.24, 8), canMat);
  canSpout.position.set(-0.15, 0.05, 0);
  canSpout.rotation.z = 0.9;
  canGroup.add(canSpout);
  const canRose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.05, 8), canMat);
  canRose.position.set(-0.25, 0.12, 0);
  canRose.rotation.z = 0.9;
  canGroup.add(canRose);
  const canHandle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 8, 16, Math.PI), canMat);
  canHandle.position.set(0.09, 0.06, 0);
  canHandle.rotation.z = -Math.PI / 2;
  canGroup.add(canHandle);
  group.add(canGroup);
  // Thin water arc from the rose down to the plant (static tube) +
  // three falling drops animated in the tick below.
  const waterMat = new THREE.MeshStandardMaterial({
    color: "#7ec8e3",
    roughness: 0.2,
    transparent: true,
    opacity: 0.75,
    emissive: "#2a6f8f",
    emissiveIntensity: 0.25,
  });
  const pourCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.08, 0.32, 0.15),
    new THREE.Vector3(0.02, 0.14, 0.12),
    new THREE.Vector3(0.0, -0.02, 0.05),
  );
  const pourArc = new THREE.Mesh(new THREE.TubeGeometry(pourCurve, 12, 0.011, 6), waterMat);
  group.add(pourArc);
  const dropGeo = new THREE.SphereGeometry(0.02, 8, 6);
  const drops: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const drop = new THREE.Mesh(dropGeo, waterMat);
    drop.position.set(0.04 - i * 0.02, 0.3, 0.14);
    group.add(drop);
    drops.push(drop);
  }

  // ---- Plot 3 — Ramadan: panen (harvest) ----
  // Three golden wheat stalks + a woven basket of grain at the base.
  const wheatHead = (x: number, y: number, z: number): void => {
    for (let g = 0; g < 3; g++) {
      const grain = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), wheatMat);
      grain.scale.set(1, 1.9, 1);
      grain.position.set(x + (g - 1) * 0.028, y + Math.abs(g - 1) * -0.035, z);
      grain.rotation.z = (g - 1) * 0.35;
      grain.castShadow = true;
      group.add(grain);
    }
  };
  const wheatSpots: Array<[number, number, number, number]> = [
    [0.44, 0.5, -0.02, 0.1], [0.52, 0.55, 0.06, -0.08], [0.6, 0.47, -0.04, 0.14],
  ];
  for (const [wx, wh, wz, tilt] of wheatSpots) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, wh, 8), wheatStemMat);
    stalk.position.set(wx, -0.46 + wh / 2, wz);
    stalk.rotation.z = tilt;
    stalk.castShadow = true;
    group.add(stalk);
    wheatHead(wx + Math.sin(tilt) * wh * 0.5, -0.46 + wh + 0.02, wz);
  }
  const basketMat = makePBRMat({ key: "kebun_basket", color: "#8a6a3a", roughness: 0.9 });
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.12, 14), basketMat);
  basket.position.set(PLOT_X[2], -0.4, 0.2);
  basket.castShadow = true;
  group.add(basket);
  const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.014, 8, 20), basketMat);
  basketRim.rotation.x = Math.PI / 2;
  basketRim.position.set(PLOT_X[2], -0.34, 0.2);
  group.add(basketRim);
  const grainMound = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), wheatMat);
  grainMound.scale.set(1, 0.45, 1);
  grainMound.position.set(PLOT_X[2], -0.33, 0.2);
  group.add(grainMound);

  // ---- Plot labels (one line each, full fontSize) ----
  PLOT_LABELS.forEach((text, i) => {
    const label = makeLabel(`kebun_plot_${i + 1}`, [text], "papan_kayu_cat", 0.52, 0.18, {
      fontSize: 44,
      bg: "#4a3423",
      accentBg: "#d9a24e",
      accentCol: "#f2e7ce",
    });
    label.position.set(PLOT_X[i], 0.3, 0.06);
    group.add(label);
  });

  // ---- Fasting strip (S15 line: the latihan) ----
  const fasting = makeLabel(
    "kebun_puasa",
    ["Senin-Kamis · Ayyamul Bidh"],
    "poster_kertas",
    1.2,
    0.2,
    { fontSize: 44, bg: "#f5efdc", accentBg: "#d9a24e", accentCol: "#2e2410" },
  );
  fasting.position.set(0, 0.64, 0.06);
  group.add(fasting);

  // ---- Banner: "KATA ULAMA — BUKAN HADITS" (two lines, the glowing
  // one is the second line — the honesty punchline). ----
  const kataUlama = makeLabel("kebun_kata_ulama", ["KATA ULAMA"], "papan_kayu_cat", 0.95, 0.24, {
    fontSize: 56,
    bg: "#4a3423",
    accentBg: "#d9a24e",
    accentCol: "#f2e7ce",
    standard: true,
    emissive: "#facc15",
  });
  kataUlama.position.set(0, 1.22, 0.06);
  group.add(kataUlama);
  const bukanHadits = makeLabel("kebun_bukan_hadits", ["BUKAN HADITS"], "papan_kayu_cat", 0.95, 0.24, {
    fontSize: 56,
    bg: "#8a6d1f",
    accentBg: "#d9a24e",
    accentCol: "#2e2410",
    standard: true,
    emissive: "#facc15",
  });
  bukanHadits.position.set(0, 0.94, 0.06);
  group.add(bukanHadits);
  const bukanHaditsMat = bukanHadits.material as THREE.MeshStandardMaterial;

  // ---- Golden highlight ring around the banner stack ----
  // Elliptical halo + 6 beads + a comet bead: the ring spins
  // continuously and flares gold once BUKAN HADITS is fully lit.
  const ringMat = new THREE.MeshStandardMaterial({
    color: "#facc15",
    roughness: 0.3,
    metalness: 0.55,
    emissive: "#facc15",
    emissiveIntensity: 0.6,
  });
  const ringGroup = new THREE.Group();
  ringGroup.position.set(0, 1.08, 0.12);
  ringGroup.scale.set(1.45, 0.85, 1);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 12, 48), ringMat);
  ringGroup.add(ring);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), ringMat);
    bead.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0);
    ringGroup.add(bead);
  }
  const comet = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), ringMat);
  comet.position.set(0.42, 0, 0.02);
  ringGroup.add(comet);
  group.add(ringGroup);

  // ---- Rig animation: stepped BUKAN HADITS glow + continuous ring spin ----
  // (Gate pattern: qa_edu_cutaway.mjs scans this file for the per-frame
  // tick below — keep its exact shape; do NOT write that signature in
  // a comment above it, or the gate's brace-matcher will extract the
  // comment instead of the function.)
  const update = (t: number): void => {
    const localT = Math.max(0, t - CUTAWAY_START_T);
    // Cincin sorot: continuous rotation — visible via the gold beads.
    ringGroup.rotation.z = t * 0.5;
    // BUKAN HADITS menyala BERGILIRAN dalam dua tahap (narator S14:
    // "Kata ulama, Rajab bulan menanam, ..."): redup -> setengah
    // (0.8 dtk) -> penuh (2.0 dtk). Puncak 0.65 (bukan 1.3 — ep 2:
    // emissive penuh membanjiri muka label sampai teks tak terbaca);
    // tinta gelap di atas emas tetap terbaca saat menyala.
    const step1 = smooth01((localT - 0.8) / 0.4);
    const step2 = smooth01((localT - 2.0) / 0.4);
    bukanHaditsMat.emissiveIntensity = 0.05 + step1 * 0.3 + step2 * 0.3;
    // The ring flares gold once BUKAN HADITS is fully lit (S15).
    const ringU = smooth01((localT - 3.0) / 0.5);
    ringMat.emissiveIntensity = 0.6 + ringU * 1.0;
    // Water drops fall from the rose to the Sya'ban plant on a loop
    // (period 0.9 s, staggered) — the "menyiram" motion.
    drops.forEach((drop, i) => {
      const ph = ((t * 0.9 + i / 3) % 1 + 1) % 1;
      drop.position.y = 0.3 - ph * 0.32;
      drop.position.x = 0.04 - i * 0.02 - ph * 0.04;
    });
  };

  // Stash the tick for world.ts (see header wiring notes): under the
  // rig's own key AND under `update`, the key world.ts reads
  // (wCutaway.userData.update(t) on cutaway shots).
  group.userData.dalilCutawayUpdate = update;
  root.userData.update = update;
  root.add(group);
}

/**
 * Ticks the Dalil Cutaway rig. Called by world.ts from its own
 * `update(shotId, f, cam, scene, gl)` with `t = f / FPS`. No-op before
 * `buildDalilCutaway` has run (or if the rig was never built).
 */
export function tickDalilCutaway(root: THREE.Group, t: number): void {
  const ud = root.userData as {
    dalilCutawayUpdate?: (t: number) => void;
    update?: (t: number) => void;
  };
  const fn = ud.dalilCutawayUpdate ?? ud.update;
  if (fn) fn(t);
}
