// Dalil Cutaway Rig — "Pak RT Nyari Ritual Rajab" (episode-local rig).
//
// Diorama kalender 12 bulan (4x3 tile) di [0, 0, -2.0] (KALENDER_DALIL_POS):
// 4 petak bulan haram — Dzulqaidah, Dzulhijjah, Muharram, Rajab — MENYALA
// BERGILIRAN (stepped emissive change, [EDU_MECHANISM_STATIC]) + cincin
// sorot emas berputar kontinu di sekeliling petak Rajab + backdrop langit
// gradien fajar + papan ayat QS At-Taubah 9:36 (terjemahan Kemenag,
// kata-per-kata dari riset §4.1) + "HR Bukhari 4662, Muslim 1679" +
// caption "Tidak ada puasa/shalat khusus Rajab — Ibn Uthaymin".
// TIDAK ADA otak/belt di rig ini.
//
// WIRING (world.ts — ditulis worker paralel):
//   import { buildDalilCutaway, tickDalilCutaway } from "./cutaway";
//   buildDalilCutaway(wCutaway, assets);        // sekali, saat createWorld
//   tickDalilCutaway(wCutaway, t);              // tiap frame, di update()
//   // — atau baca langsung wCutaway.userData.update(t), kontrak yang
//   //   dipakai world.ts saat ini (keduanya di-set oleh builder ini).
// Grup rig bernama "dalilCutaway" (root.getObjectByName) — world.ts
// menampilkannya HANYA di S13-S14 (scene "cutaway_dalil") dan
// menyembunyikannya di shot lain (per-shot .visible group, L090).
//
// GATE NOTES (scripts/qa_edu_cutaway.mjs, L152-L156):
// - Backdrop: `skyBackdrop` PlaneGeometry 6.0 m (>= 2 m) — [EDU_VOID_BACKDROP].
// - Labels: semua makeLabel >= 0.5 m, fontSize >= 40 (judul 56, petak 44,
//   ayat 56) — [EDU_LABEL_TOO_SMALL]. Petak 0.54 m.
// - Teks TIDAK PERNAH di-flip: semua texture repeat.x = 1 (L060) —
//   [EDU_BELT_FLIPPED]. Tidak ada belt.
// - Mekanisme: update(t) di bawah — cincin berputar kontinu
//   (`ringGroup.rotation.z = t * 0.5`, terlihat lewat bead emas di
//   cincin) + stepped emissive di 4 petak haram dan
//   `ringMat.emissiveIntensity` — [EDU_MECHANISM_STATIC].
// - PENTING: qa_edu_cutaway saat ini hanya memindai world.ts + modul
//   src/core/* yang diimpor world.ts — file episode-local ini TIDAK ikut
//   terpindai. Koordinator perlu memperluas rigSourcesForSlug di gate
//   itu ke ./cutaway.ts (atau memindahkan pola-pola di atas ke world.ts)
//   supaya gate bisa hijau; pola kodenya sudah ditulis persis seperti
//   yang gate cari (nama `skyBackdrop`, `makeLabel`, `const update = …`).
//
// FRAMING FLAG (untuk koordinator — BUKAN cacat rig): kamera S13/S14
// (story.ts, LOCKED) mengorbit radius 2.6 m, fov 38, look [0, 1.65, -2.0]
// — iris potret yang terlihat di bidang papan hanya selebar ±0.52 m dan
// setinggi ±0.92 m. Yang TERBACA penuh di tiap still S13/S14: judul,
// sitasi hadits, kolom tengah kalender (Rajab + Dzulqaidah menyala penuh),
// dan cincin Rajab. Muharram + Dzulhijjah menyala di tepi frame (glow
// emas + sebagian nama terbaca). Papan ayat (timur, x +2.05) dan caption
// ADA di dunia sesuai BLUEPRINT/breakdown, tapi di luar iris S13/S14 —
// kalau koordinator mau ayat terbaca di still cutaway, kameranya harus
// ditarik mundur (perlu keputusan Fase 1) atau ayat diverifikasi lewat
// pre-viz frame wide khusus, bukan still S13/S14.
import * as THREE from "three";
import { LoadedAssets } from "../../core/assets";
import { FPS } from "../../core/camera";
import { NOINK } from "../../core/ink";
import { ctex } from "../../core/paint";
import { makePBRMat } from "../../core/pbr";
import { boxGeo, V } from "../../core/props";
import { signBoardTex } from "../../core/textures";
import { KALENDER_DALIL_POS } from "./breakdown";

/** Name of the isolated diorama group (world.ts toggles its visibility per shot). */
export const DALIL_CUTAWAY_GROUP_NAME = "dalilCutaway";

/** S13 first frame (story.ts SHOTS) — the tile-lighting sequence is anchored here. */
const CUTAWAY_START_F = 1022;
const CUTAWAY_START_T = CUTAWAY_START_F / FPS; // 34.07 s

const smooth01 = (x: number): number => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

/** Same makeLabel shape as src/core/diderotCutaway.ts (gate-readable). */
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
    /** Build a lit Standard material (tiles that glow) instead of unlit Basic. */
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

// 12 Hijri months, row-major (4 cols x 3 rows). Haram months:
// Muharram (r1c1), Rajab (r2c3), Dzulqaidah (r3c3), Dzulhijjah (r3c4).
const MONTHS: string[][] = [
  ["MUHARRAM", "SAFAR", "RABIUL AWAL", "RABIUL AKHIR"],
  ["JUMADIL AWAL", "JUMADIL AKHIR", "RAJAB", "SYA'BAN"],
  ["RAMADAN", "SYAWAL", "DZULQAIDAH", "DZULHIJJAH"],
];
const HARAM_SET = new Set(["MUHARRAM", "RAJAB", "DZULQAIDAH", "DZULHIJJAH"]);
// Seconds (local to the cutaway start) at which each haram tile lights up.
const HARAM_AT: Record<string, number> = {
  MUHARRAM: 0.6,
  RAJAB: 1.8,
  DZULQAIDAH: 3.0,
  DZULHIJJAH: 4.2,
};
const TILE_COLS = [-0.87, -0.29, 0.29, 0.87];
const TILE_ROWS = [1.8, 1.34, 0.88];
const TILE_W = 0.54;
const TILE_H = 0.42;

// QS At-Taubah 9:36 — terjemahan Kemenag, kata-per-kata dari
// ~/workspace/viral-kampung/riset-ramadhan-edukasi.md §4.1 (jangan diubah).
const AYAT_LINES: string[] = [
  "QS AT-TAUBAH 9:36",
  "Sesungguhnya bilangan bulan",
  "di sisi Allah ialah dua belas",
  "bulan… di antaranya ada empat",
  "bulan haram. Itulah (ketetapan)",
  "agama yang lurus, maka janganlah",
  "kamu menganiaya diri kamu dalam",
  "bulan yang empat itu.",
  "Tidak ada puasa/shalat khusus",
  "Rajab — Ibn Uthaymin",
];

/**
 * Builds the Dalil Cutaway diorama into `root` (isolated group centred at
 * KALENDER_DALIL_POS). Fully procedural (canvas textures + standard
 * materials) — `assets` is only used for an optional preloaded wood PBR
 * triplet on the plinth; the rig needs no async assets of its own.
 * Animation runs via the `update(t)` closure, stashed on
 * `root.userData.dalilCutawayUpdate` and `root.userData.update` —
 * world.ts drives it (currently via `wCutaway.userData.update(t)`)
 * from its own update loop; `tickDalilCutaway(root, t)` does the same.
 */
export function buildDalilCutaway(root: THREE.Group, assets: LoadedAssets): void {
  const group = new THREE.Group();
  group.name = DALIL_CUTAWAY_GROUP_NAME;
  group.position.set(KALENDER_DALIL_POS[0], KALENDER_DALIL_POS[1], KALENDER_DALIL_POS[2]);

  // ---- Backdrop: dawn gradient sky (>= 2 m, [EDU_VOID_BACKDROP]) ----
  const skyTex = ctex("dalil_sky", 1024, 640, (g) => {
    const grad = g.createLinearGradient(0, 640, 0, 0);
    grad.addColorStop(0, "#241a44"); // pre-dawn purple, top
    grad.addColorStop(0.45, "#4a3a72"); // indigo
    grad.addColorStop(0.75, "#8a5a7a"); // mauve
    grad.addColorStop(1, "#e8a34e"); // warm gold horizon
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 640);
    // Fading stars in the upper sky.
    g.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 173) % 1024) + 4;
      const sy = ((i * 97) % 260) + 8;
      g.fillRect(sx, sy, 2.5, 2.5);
    }
  });
  const skyBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 3.2),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  skyBackdrop.position.set(0, 1.6, -0.7);
  skyBackdrop.layers.set(NOINK);
  group.add(skyBackdrop);

  // ---- Far kampung silhouettes at the backdrop base (never a void) ----
  const silMat = new THREE.MeshStandardMaterial({ color: "#1c2b4a", roughness: 0.95 });
  const silRoof = (x: number, peakY: number, hw: number): void => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.34, 0.06), silMat);
    base.position.set(x, 0.31, -0.62);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(hw * 1.2, 0.3, 4), silMat);
    roof.position.set(x, peakY, -0.62);
    roof.rotation.y = Math.PI / 4;
    group.add(base, roof);
  };
  silRoof(-1.35, 0.66, 0.5);
  silRoof(1.45, 0.6, 0.42);
  silRoof(2.45, 0.62, 0.38);
  // Minaret (Ramadan arc landmark) at the west edge.
  const minaret = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 0.18), silMat);
  minaret.position.set(-2.15, 0.71, -0.62);
  const minaretTop = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 4), silMat);
  minaretTop.position.set(-2.15, 1.44, -0.62);
  minaretTop.rotation.y = Math.PI / 4;
  group.add(minaret, minaretTop);
  // Gold crescent high on the backdrop (west).
  const crescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.035, 8, 24, Math.PI * 1.35),
    new THREE.MeshBasicMaterial({ color: "#f6c453" }),
  );
  crescent.position.set(-2.35, 2.75, -0.66);
  crescent.rotation.z = Math.PI * 0.85;
  crescent.layers.set(NOINK);
  group.add(crescent);

  // ---- Grounded plinth (zero floating) ----
  const woodTriplet = assets.pbr["wood_teak"] ?? assets.pbr["wood_planks"] ?? null;
  const teakMat = makePBRMat({
    key: "dalil_teak",
    color: "#4a3423",
    roughness: 0.78,
    triplet: woodTriplet,
  });
  const plinth = new THREE.Mesh(boxGeo(V(-3.0, 0, -0.7), V(3.0, 0.14, 0.7), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = true;
  group.add(plinth);

  // ---- Calendar board: gold trim + deep-blue frame ----
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: "#c9a227",
    roughness: 0.35,
    metalness: 0.6,
  });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.52, 2.06, 0.04), goldTrimMat);
  trim.position.set(0, 1.59, -0.03);
  trim.castShadow = true;
  group.add(trim);
  const boardMat = makePBRMat({ key: "dalil_board", color: "#2e4a6b", roughness: 0.7 });
  const board = new THREE.Mesh(boxGeo(V(-1.22, 0.6, -0.04), V(1.22, 2.58, 0.04), 0, true), boardMat);
  board.castShadow = board.receiveShadow = true;
  group.add(board);

  // ---- Title + hadits citation (both centred, in-frame in S13/S14) ----
  // [FIX 2026-12-08 integrasi: font 56→48 — judul "EMPAT BULAN HARAM"
  // terpotong di tepi frame pada pre-viz S13 (iris ±0,52 m); 48 muat
  // dengan margin, dibantu radius kamera 3,0 m di story.ts.]
  const title = makeLabel("dalil_title", ["EMPAT BULAN HARAM"], "papan_kayu_cat", 1.6, 0.3, {
    fontSize: 48,
    bg: "#4a3423",
    accentBg: "#d9a24e",
    accentCol: "#f2e7ce",
  });
  title.position.set(0, 2.4, 0.06);
  group.add(title);
  const citation = makeLabel(
    "dalil_hadits",
    ["HR BUKHARI 4662, MUSLIM 1679"],
    "papan_kayu_cat",
    1.3,
    0.2,
    { fontSize: 44, bg: "#4a3423", accentBg: "#d9a24e", accentCol: "#ffe9a8" },
  );
  citation.position.set(0, 2.14, 0.06);
  group.add(citation);

  // ---- 12 month tiles (4x3). Haram tiles glow in sequence. ----
  const haramTileMats: THREE.MeshStandardMaterial[] = [];
  const haramTileAt: number[] = [];
  MONTHS.forEach((row, ri) => {
    row.forEach((name, ci) => {
      const isHaram = HARAM_SET.has(name);
      const tile = makeLabel(`dalil_tile_${name.toLowerCase().replace(/[^a-z]/g, "")}`, [name], "papan_kayu_cat", TILE_W, TILE_H, {
        fontSize: 44,
        bg: isHaram ? "#8a6d1f" : "#6b4c32",
        accentBg: "#d9a24e",
        // [FIX 2026-12-08 integrasi: teks haram "#ffe9a8"→"#2e2410" —
        // tinta terang hilang saat petak menyala (emissive kuning);
        // tinta gelap terbaca di petak menyala MAUPUN belum menyala.]
        accentCol: isHaram ? "#2e2410" : "#f2e7ce",
        standard: true,
        emissive: "#facc15",
      });
      tile.position.set(TILE_COLS[ci], TILE_ROWS[ri], 0.055);
      const mat = tile.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = isHaram ? 0.05 : 0;
      if (isHaram) {
        haramTileMats.push(mat);
        haramTileAt.push(HARAM_AT[name]);
      }
      group.add(tile);
    });
  });

  // ---- Golden highlight ring around the Rajab tile (row 2, col 3) ----
  const ringMat = new THREE.MeshStandardMaterial({
    color: "#facc15",
    roughness: 0.3,
    metalness: 0.55,
    emissive: "#facc15",
    emissiveIntensity: 0.6,
  });
  const ringGroup = new THREE.Group();
  ringGroup.position.set(0.29, 1.34, 0.16);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 48), ringMat);
  ringGroup.add(ring);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), ringMat);
    bead.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0);
    ringGroup.add(bead);
  }
  const comet = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), ringMat);
  comet.position.set(0.42, 0, 0.02);
  ringGroup.add(comet);
  group.add(ringGroup);

  // ---- Ayat placard (chalkboard, east of the calendar) ----
  // Verbatim Kemenag QS At-Taubah 9:36 (riset §4.1) + caption Ibn Uthaymin.
  // Per breakdown/breakdown.ts: east side placard; raised to the board's
  // vertical band and angled toward the camera on a post stand.
  const ayat = makeLabel("dalil_ayat", AYAT_LINES, "papan_kapur", 1.5, 1.5, {
    fontSize: 56,
  });
  ayat.position.set(2.05, 1.35, 0.12);
  ayat.rotation.y = -0.38;
  group.add(ayat);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.52, 0.09), teakMat);
  post.position.set(2.05, 0.4, 0.12);
  post.castShadow = true;
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.34), teakMat);
  foot.position.set(2.05, 0.17, 0.12);
  group.add(post, foot);

  // ---- Rig animation: stepped tile glow + continuous ring spin ----
  // (Gate pattern: qa_edu_cutaway.mjs scans this file for the update(t)
  // arrow function below — keep its exact `const update = (t: number)`
  // shape; do NOT quote that line in a comment above it, or the gate's
  // brace-matcher will extract the comment instead of the function.)
  const update = (t: number): void => {
    const localT = Math.max(0, t - CUTAWAY_START_T);
    // Cincin sorot: continuous rotation — visible via the gold beads.
    ringGroup.rotation.z = t * 0.5;
    // 4 petak bulan haram menyala BERGILIRAN (stepped emissive change).
    haramTileMats.forEach((mat, i) => {
      const u = smooth01((localT - haramTileAt[i]) / 0.4);
      // [FIX 2026-12-08 integrasi: puncak 1.3→0.6 — emissive penuh
      // membanjiri muka petak sampai label "RAJAB" tak terbaca.]
      mat.emissiveIntensity = 0.05 + u * 0.6;
    });
    // The ring flares gold once its tile (Rajab) is lit (S14).
    const rajabU = smooth01((localT - HARAM_AT["RAJAB"]) / 0.5);
    ringMat.emissiveIntensity = 0.6 + rajabU * 1.0;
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
