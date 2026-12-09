// Dalil Cutaway Rig — "Pak RT Yang Nulis Sendiri?!" (episode-local rig).
//
// Diorama papan doa di [0, 0, -2.0] (PAPAN_DOA_POS): papan doa biru +
// TEKS DOA LENGKAP "Allahumma barik lana fi Rajab wa Sya'ban wa
// ballighna Ramadan" (3 strip kertas krem, ejaan persis riset §4.3) +
// label status "DHAIF — kata para ulama" yang MENYALA BERGILIRAN
// (stepped emissive change pada material label + flare cincin emas) +
// nomor riwayat (Musnad Ahmad 2346, At-Thabrani Al-Ausath 3939) +
// sumber status dhaif (An-Nawawi / Ibnu Rajab / Al-Albani) + backdrop
// musala (gradien pagi + siluet kubah & menara, >= 2 m).
// TIDAK ADA otak/belt di rig ini.
//
// KEJUJURAN (SCRIPT.md §DALIL — JANGAN PERNAH dilanggar): doa ini
// TIDAK PERNAH disajikan sebagai "Nabi bersabda" tanpa kualifikasi.
// Status DHAIF tampil MENONJOL — kata "DHAIF" 1,2 m di placard timur,
// menyala emas — bukan catatan kaki. "Harus dibaca tujuh kali" (N6)
// adalah KARANGAN Pak RT yang panik, bukan ajaran; rig ini tidak
// menyebut angka tujuh di mana pun.
//
// WIRING (world.ts — ditulis worker paralel):
//   import { buildDalilCutaway, tickDalilCutaway } from "./cutaway";
//   buildDalilCutaway(wCutaway, assets);        // sekali, saat createWorld
//   tickDalilCutaway(wCutaway, t);              // tiap frame, di update()
//   // — atau baca langsung wCutaway.userData.update(t), kontrak yang
//   //   dipakai world.ts saat ini (keduanya di-set oleh builder ini).
// Grup rig bernama "dalilCutaway" (root.getObjectByName) — world.ts
// menampilkannya HANYA di S12-S13 (scene "cutaway_doa") dan
// menyembunyikannya di shot lain (per-shot .visible group, L090).
//
// GATE NOTES (scripts/qa_edu_cutaway.mjs, L152-L156):
// - Backdrop: `skyBackdrop` PlaneGeometry 6.0 m (>= 2 m) —
//   [EDU_VOID_BACKDROP].
// - Labels: semua makeLabel >= 0.5 m, fontSize >= 40 (judul 48, strip
//   doa 56, sitasi 44, DHAIF 64, qualifier 44, sumber 48, placard
//   riwayat 48) — [EDU_LABEL_TOO_SMALL].
// - Teks TIDAK PERNAH di-flip: semua texture repeat.x = 1 (L060) —
//   [EDU_BELT_FLIPPED]. Tidak ada belt.
// - Mekanisme: update(t) di bawah — cincin emas berputar kontinu
//   (rotation.z = t * 0.5, terlihat lewat bead emas di cincin) +
//   stepped emissive dua tahap pada kata DHAIF + flare cincin —
//   [EDU_MECHANISM_STATIC].
// - PENTING: qa_edu_cutaway saat ini memindai world.ts + modul lokal
//   ./cutaway.ts yang diimpor world.ts (rigSourcesForSlug) — file ini
//   HANYA ikut terpindai setelah world.ts mengimpornya. Pola kodenya
//   sudah ditulis persis seperti yang gate cari (nama `skyBackdrop`,
//   `makeLabel`, bentuk update yang gate kenali).
//
// FRAMING FLAG (untuk koordinator — BUKAN cacat rig): kamera S12/S13
// (story.ts, LOCKED) mengorbit radius 3,0/4,2 m, fov 38, look
// [0, 1.65, -2.0] — iris di bidang papan hanya selebar ±0,56-0,59 m
// (S12) dan ±0,82 m (S13 paruh pertama). Yang TERBACA penuh di S12:
// judul + 3 strip doa + sitasi riwayat (semuanya <= 1,05 m, di tengah
// papan). Placard DHAIF timur (x +2,05) dan placard riwayat barat
// (x -2,05) ADA di dunia sesuai BLUEPRINT/breakdown, tapi di luar iris
// S12 — DHAIF masuk frame lewat pan paruh kedua S13 (labelCam look
// [2,05, 1,35, -1,88], iris 1,68 m — geometri lokal IDENTIK dengan
// placard ayat ep 1, sudah terverifikasi di sana). Placard riwayat
// barat TIDAK PERNAH masuk frame S12/S13 — karena itu nomor riwayat
// JUGA ditulis sebagai sitasi di bawah strip doa (tengah papan, terbaca
// di S12), sesuai daftar on-screen text BLUEPRINT; placard barat tetap
// dibangun sesuai breakdown (riwayat + kalimat makna) untuk kelengkapan
// dunia / frame wide pre-viz.
//
// GLYPH VERIFICATION (L060): teks doa + DHAIF + sumber diverifikasi
// huruf-per-huruf dari render canvas signBoardTex (bukan still kecil)
// — lihat laporan worker cutaway; ejaan Latin transliterasi persis
// seperti SCRIPT.md §DALIL.
import * as THREE from "three";
import { LoadedAssets } from "../../core/assets";
import { FPS } from "../../core/camera";
import { NOINK } from "../../core/ink";
import { ctex } from "../../core/paint";
import { makePBRMat } from "../../core/pbr";
import { boxGeo, V } from "../../core/props";
import { signBoardTex } from "../../core/textures";
import { PAPAN_DOA_POS } from "./breakdown";

/** Name of the isolated diorama group (world.ts toggles its visibility per shot). */
export const DALIL_CUTAWAY_GROUP_NAME = "dalilCutaway";

/** S12 first frame (story.ts SHOTS) — the lighting sequence is anchored here. */
const CUTAWAY_START_F = 1131;
const CUTAWAY_START_T = CUTAWAY_START_F / FPS; // 37.7 s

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

// Doa Rajab — Anas bin Malik; Musnad Ahmad 2346, At-Thabrani
// Al-Ausath 3939. Ejaan Latin transliterasi PERSIS riset §4.3 (jangan
// diubah — tiap strip diverifikasi huruf-per-huruf, L060). Gabungan
// ketiga strip = "Allahumma barik lana fi Rajab wa Sya'ban wa
// ballighna Ramadan".
const DOA_LINES: string[] = [
  "Allahumma barik lana",
  "fi Rajab wa Sya'ban",
  "wa ballighna Ramadan",
];
const DOA_STRIP_Y = [1.98, 1.66, 1.34];

// Status dhaif — sumbernya (kecil tapi terbaca, di placard DHAIF).
// An-Nawawi, Al-Adhkar hlm. 189; Ibnu Rajab, Latha'if Al-Ma'arif
// hlm. 121; Al-Albani, Dha'if Al-Jami' 4395.
const DHAIF_SOURCE_LINES: string[] = [
  "An-Nawawi, Al-Adhkar hlm. 189",
  "Ibnu Rajab, Latha'if Al-Ma'arif hlm. 121",
  "Al-Albani, Dha'if Al-Jami' 4395",
];

// Placard riwayat barat — nomor riwayat + kalimat makna (per
// breakdown.ts). Nomor riwayatnya JUGA ada di sitasi papan (tengah,
// terbaca S12) karena placard ini di luar iris S12/S13 — lihat
// FRAMING FLAG di header.
const RIWAYAT_LINES: string[] = [
  "Musnad Ahmad 2346",
  "At-Thabrani Al-Ausath 3939",
  "Doa minta sampai ke Ramadan —",
  "boleh dibaca sebagai doa,",
  "bukan sebagai hadits shahih.",
];

/**
 * Builds the Dalil Cutaway diorama into `root` (isolated group centred at
 * PAPAN_DOA_POS). Fully procedural (canvas textures + standard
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
  group.position.set(PAPAN_DOA_POS[0], PAPAN_DOA_POS[1], PAPAN_DOA_POS[2]);

  // ---- Backdrop: musala morning gradient (>= 2 m, [EDU_VOID_BACKDROP]) ----
  // Warm morning light over a sage-green musala wall: no beige void
  // behind the board, ever. Dome + minaret silhouettes at the base,
  // hanging-lamp glow top-centre, gold crescent top-east.
  const skyTex = ctex("doa_sky", 1024, 640, (g) => {
    const grad = g.createLinearGradient(0, 640, 0, 0);
    grad.addColorStop(0, "#2e4a3a"); // deep musala green, bottom
    grad.addColorStop(0.45, "#7a9a6d"); // sage green
    grad.addColorStop(0.75, "#c9c49a"); // pale morning sage
    grad.addColorStop(1, "#f7ead0"); // warm morning light, top
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 640);
    // Hanging-lamp glow (warm half of the light pair).
    const glow = g.createRadialGradient(512, 92, 8, 512, 92, 190);
    glow.addColorStop(0, "rgba(232, 182, 76, 0.85)");
    glow.addColorStop(1, "rgba(232, 182, 76, 0)");
    g.fillStyle = glow;
    g.fillRect(300, 0, 424, 300);
  });
  const skyBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 3.2),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  skyBackdrop.position.set(0, 1.6, -0.7);
  skyBackdrop.layers.set(NOINK);
  group.add(skyBackdrop);

  // ---- Musala silhouettes at the backdrop base (never a void) ----
  const silMat = new THREE.MeshStandardMaterial({ color: "#1e3a2a", roughness: 0.95 });
  // Dome (centre-west): drum + half-dome.
  const domeDrum = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.06), silMat);
  domeDrum.position.set(-1.5, 0.29, -0.62);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), silMat);
  dome.position.set(-1.5, 0.44, -0.62);
  // Minaret (east edge, Ramadan arc landmark).
  const minaret = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.15, 0.18), silMat);
  minaret.position.set(2.35, 0.71, -0.62);
  const minaretTop = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 4), silMat);
  minaretTop.position.set(2.35, 1.44, -0.62);
  minaretTop.rotation.y = Math.PI / 4;
  // Low house roofs closing the base line.
  const roof = (x: number, hw: number): void => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.3, 0.06), silMat);
    base.position.set(x, 0.29, -0.62);
    const peak = new THREE.Mesh(new THREE.ConeGeometry(hw * 1.2, 0.28, 4), silMat);
    peak.position.set(x, 0.58, -0.62);
    peak.rotation.y = Math.PI / 4;
    group.add(base, peak);
  };
  roof(-2.6, 0.42);
  roof(0.4, 0.5);
  roof(1.5, 0.38);
  group.add(domeDrum, dome, minaret, minaretTop);
  // Gold crescent high on the backdrop (east).
  const crescent = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.035, 8, 24, Math.PI * 1.35),
    new THREE.MeshBasicMaterial({ color: "#f6c453" }),
  );
  crescent.position.set(2.5, 2.75, -0.66);
  crescent.rotation.z = Math.PI * 0.85;
  crescent.layers.set(NOINK);
  group.add(crescent);

  // ---- Grounded plinth (zero floating) ----
  const woodTriplet = assets.pbr["wood_teak"] ?? assets.pbr["wood_planks"] ?? null;
  const teakMat = makePBRMat({
    key: "doa_teak",
    color: "#4a3423",
    roughness: 0.78,
    triplet: woodTriplet,
  });
  const plinth = new THREE.Mesh(boxGeo(V(-3.0, 0, -0.7), V(3.0, 0.14, 0.7), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = true;
  group.add(plinth);

  // ---- Prayer board: gold trim + deep-blue frame + two legs ----
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: "#c9a227",
    roughness: 0.35,
    metalness: 0.6,
  });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.56, 2.16, 0.04), goldTrimMat);
  trim.position.set(0, 1.55, -0.03);
  trim.castShadow = true;
  group.add(trim);
  const boardMat = makePBRMat({ key: "doa_board", color: "#2e4a6b", roughness: 0.7 });
  const board = new THREE.Mesh(boxGeo(V(-1.22, 0.53, -0.04), V(1.22, 2.57, 0.04), 0, true), boardMat);
  board.castShadow = board.receiveShadow = true;
  group.add(board);
  // Legs: board bottom (0.53) down to the plinth top (0.14) — the
  // board stands, it does not float.
  for (const lx of [-0.9, 0.9]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.42, 0.09), teakMat);
    leg.position.set(lx, 0.35, 0);
    leg.castShadow = true;
    group.add(leg);
  }

  // ---- Title (centred, in-frame in S12) ----
  const title = makeLabel("doa_title", ["DOA RAJAB"], "papan_kayu_cat", 1.0, 0.24, {
    fontSize: 48,
    bg: "#4a3423",
    accentBg: "#d9a24e",
    accentCol: "#f2e7ce",
  });
  title.position.set(0, 2.32, 0.06);
  group.add(title);

  // ---- Doa strips: one label per line, so every line renders at the
  // SAME full fontSize (signBoardTex shrinks lines 2+ to 0.72x — a
  // single 3-line label would make lines 2-3 visibly smaller). Cream
  // strips pinned on the blue board, paper motif of the episode.
  // Each strip 1.05 m wide: inside the S12 iris (±0.56 m at fov 36)
  // with margin; text itself spans at most ±0.45 m.
  DOA_LINES.forEach((line, i) => {
    const strip = makeLabel(`doa_line_${i + 1}`, [line], "papan_kayu_cat", 1.05, 0.26, {
      fontSize: 56,
      bg: "#f5efdc",
      accentBg: "#d9a24e",
      // Dark ink on cream — reads lit AND unlit (ep1 tile lesson:
      // light ink washes out under emissive; here the strips never
      // glow, so dark ink is simply the most readable).
      accentCol: "#2e2410",
    });
    strip.position.set(0, DOA_STRIP_Y[i], 0.06);
    group.add(strip);
  });

  // ---- Riwayat citation on the board (centred, reads in S12) ----
  // The west placard carries these numbers too (breakdown), but it
  // never enters the S12/S13 frame — the citation must ALSO live on
  // the board, or the riwayat numbers are never on screen.
  const citation = makeLabel(
    "doa_riwayat",
    ["Musnad Ahmad 2346", "At-Thabrani Al-Ausath 3939"],
    "papan_kayu_cat",
    0.95,
    0.34,
    { fontSize: 44, bg: "#4a3423", accentBg: "#d9a24e", accentCol: "#f2e7ce" },
  );
  citation.position.set(0, 0.88, 0.06);
  group.add(citation);

  // ---- DHAIF status stack (EAST placard — the S13 pan target) ----
  // Face centre local [2.05, 1.35, 0.12] = world [2.05, 1.35, -1.88],
  // exactly the S13 labelCam look target (story.ts, identical local
  // geometry to ep 1's ayat placard). Each face is angled -0.38 rad
  // toward that camera so it reads face-on, not foreshortened.
  // The word DHAIF (dark ink on gold, standard material) is the ONE
  // glowing element: it lights in two steps while the qualifier and
  // the sources stay crisp and readable beside it.
  const dhaifWord = makeLabel("dhaif_word", ["DHAIF"], "papan_kayu_cat", 1.2, 0.32, {
    fontSize: 64,
    bg: "#8a6d1f",
    accentBg: "#d9a24e",
    accentCol: "#2e2410",
    standard: true,
    emissive: "#facc15",
  });
  dhaifWord.position.set(2.05, 1.95, 0.12);
  dhaifWord.rotation.y = -0.38;
  group.add(dhaifWord);
  const dhaifWordMat = dhaifWord.material as THREE.MeshStandardMaterial;

  const dhaifQualifier = makeLabel("dhaif_qualifier", ["kata para ulama"], "papan_kayu_cat", 1.2, 0.24, {
    fontSize: 44,
    bg: "#f5efdc",
    accentBg: "#d9a24e",
    accentCol: "#2e2410",
  });
  dhaifQualifier.position.set(2.05, 1.62, 0.12);
  dhaifQualifier.rotation.y = -0.38;
  group.add(dhaifQualifier);

  // Sources of the dhaif status — small but readable (fontSize 48,
  // lines 2-3 at 0.74x ≈ 35 px on the chalkboard).
  const dhaifSources = makeLabel("dhaif_sources", DHAIF_SOURCE_LINES, "papan_kapur", 1.5, 0.6, {
    fontSize: 48,
  });
  dhaifSources.position.set(2.05, 1.05, 0.12);
  dhaifSources.rotation.y = -0.38;
  group.add(dhaifSources);

  // ---- Golden highlight ring around the DHAIF word ----
  // Elliptical halo (group scale) + 6 beads + a comet bead: the ring
  // spins continuously and flares gold once DHAIF is fully lit.
  const ringMat = new THREE.MeshStandardMaterial({
    color: "#facc15",
    roughness: 0.3,
    metalness: 0.55,
    emissive: "#facc15",
    emissiveIntensity: 0.6,
  });
  const ringGroup = new THREE.Group();
  ringGroup.position.set(2.05, 1.95, 0.18);
  ringGroup.rotation.y = -0.38;
  ringGroup.scale.set(1.45, 0.62, 1);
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

  // Post + foot under the DHAIF stack (stand base per breakdown
  // heroProps label_dhaif [1.8, 0.3, -1.9] — face at 2.05, so the
  // post stands under the face, same convention as ep 1's ayat).
  const dhaifPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.66, 0.09), teakMat);
  dhaifPost.position.set(2.05, 0.47, 0.12);
  dhaifPost.castShadow = true;
  const dhaifFoot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.34), teakMat);
  dhaifFoot.position.set(2.05, 0.17, 0.12);
  group.add(dhaifPost, dhaifFoot);

  // ---- Riwayat placard (WEST — per breakdown.ts) ----
  // Riwayat numbers + meaning line. Outside the S12/S13 iris (see
  // FRAMING FLAG in the header); built for world completeness and
  // wide pre-viz frames.
  const riwayat = makeLabel("riwayat_placard", RIWAYAT_LINES, "papan_kapur", 1.5, 1.5, {
    fontSize: 48,
  });
  riwayat.position.set(-2.05, 1.35, 0.12);
  riwayat.rotation.y = 0.38;
  group.add(riwayat);
  const riwayatPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.66, 0.09), teakMat);
  riwayatPost.position.set(-2.05, 0.47, 0.12);
  riwayatPost.castShadow = true;
  const riwayatFoot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.34), teakMat);
  riwayatFoot.position.set(-2.05, 0.17, 0.12);
  group.add(riwayatPost, riwayatFoot);

  // ---- Rig animation: stepped DHAIF glow + continuous ring spin ----
  // (Gate pattern: qa_edu_cutaway.mjs scans this file for the update
  // arrow function below — keep its exact shape; do NOT write that
  // signature in a comment above it, or the gate's brace-matcher will
  // extract the comment instead of the function.)
  const update = (t: number): void => {
    const localT = Math.max(0, t - CUTAWAY_START_T);
    // Cincin sorot: continuous rotation — visible via the gold beads.
    ringGroup.rotation.z = t * 0.5;
    // Kata DHAIF menyala BERGILIRAN dalam dua tahap (narator S12:
    // "Doa ini dhaif kata ulama —"): redup -> setengah (0.8 dtk) ->
    // penuh (2.0 dtk). Puncak 0.65 (bukan 1.3 — ep1: emissive penuh
    // membanjiri muka label sampai teks tak terbaca); tinta gelap di
    // atas emas tetap terbaca saat menyala.
    const step1 = smooth01((localT - 0.8) / 0.4);
    const step2 = smooth01((localT - 2.0) / 0.4);
    dhaifWordMat.emissiveIntensity = 0.05 + step1 * 0.3 + step2 * 0.3;
    // The ring flares gold once DHAIF is fully lit (S13).
    const ringU = smooth01((localT - 3.0) / 0.5);
    ringMat.emissiveIntensity = 0.6 + ringU * 1.0;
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
