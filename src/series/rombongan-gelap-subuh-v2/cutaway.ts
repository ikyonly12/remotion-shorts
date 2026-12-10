// Dalil Cutaway Rig — "Rombongan Gelap Subuh" REMAKE (rombongan-gelap-subuh-v2).
//
// Diorama musala fajar di PAPAN_SUBUH_POS (story.ts): musala mini
// (dinding + atap pelana + kubah + menara) di ufuk fajar + matahari
// terbit yang naik perlahan + lentera gantung yang bergoyang + plakat
// terang "DALAM JAMINAN ALLAH" + atribusi "HR MUSLIM 657" + KATA hadits
// "barangsiapa shalat Subuh, ia berada dalam jaminan Allah" tampil di
// layar (2 baris) — ditahan sepanjang S32+S33 (5,8 dtk, ≥ 3–5 dtk).
// TIDAK ADA otak/belt di rig ini.
//
// KEJUJURAN (SCRIPT.md §DALIL — JANGAN PERNAH dilanggar):
// Hadits Subuh dalam jaminan Allah = HR Muslim 657 — SHAHIH,
// terverifikasi (riset-ramadhan-edukasi.md). Atribusi di rig ini ditulis
// PERSIS "HR MUSLIM 657" — jangan tambah/kurangi nomor, jangan tambah
// "Nabi bersabda" sebagai teks di diorama (narasi yang mengucapkannya).
// Teks hadits yang diparafrase narasi L14: "barangsiapa shalat Subuh, ia
// berada dalam jaminan Allah" — diorama MENULISKANNYA sebagai label
// (bukan cuma memparafrase), supaya penonton MEMBACA kata haditsnya.
//
// TEKS GELAP DI ATAS PLAKAT TERANG (L-MUS-046 — JANGAN percaya komentar
// kode, verifikasi crop 1:1): plakat #f2e4ce (terang), tinta #2e2a26
// (gelap). Ep 4 gagal di sini (komentar kode "tinta gelap di atas emas"
// SALAH — teks ternyata krem terang #f4ead2). Di rig ini SEMUA label
// memakai textCol gelap + bg terang, dan pre-viz memverifikasi crop 1:1.
//
// WIRING (world.ts — JANGAN edit di sini):
//   import { buildDalilCutaway } from "./cutaway";
//   buildDalilCutaway(wCutaway);                 // sekali, saat createWorld
//   // Per-shot visibility (scene "cutaway_subuh", S32-S33 saja):
//   wCutaway.visible = shot.scene === "cutaway_subuh";
//   // Tick tiap frame di shot cutaway (salah satu — keduanya di-set):
//   tickDalilCutaway(wCutaway, t);
//   // — atau baca langsung wCutaway.userData.update(t), kontrak yang
//   //   dipakai world.ts ep 3 (keduanya di-set oleh builder ini).
// Grup rig bernama "dalilCutaway" (root.getObjectByName) — world.ts
// menampilkannya HANYA di S32-S33 (scene "cutaway_subuh") dan
// menyembunyikannya di shot lain (per-shot .visible group, L090).
// Diorama ini fajar di dalam episode gelap→fajar (exempt dari
// kontinuitas waktu — scene mengandung "cutaway", story.ts).
//
// GATE NOTES (scripts/qa_edu_cutaway.mjs — gate jalan SETELAH world.ts
// me-wire rig ini; sampai saat itu verifikasi standalone, lihat log):
// - Backdrop: `skyBackdrop` PlaneGeometry 6.0 m (>= 2 m) —
//   [EDU_VOID_BACKDROP]. Langit fajar (indigo → jingga) + matahari
//   terbit + bintang memudar + siluet palem — bukan void.
// - Labels: semua label >= 0.5 m, fontSize >= 40 (judul 56, kata hadits
//   40, atribusi 44) — [EDU_LABEL_TOO_SMALL]. Teks GELAP di atas plakat
//   TERANG (di atas).
// - Teks TIDAK PERNAH di-flip: semua texture repeat.x = 1 (L060) —
//   [EDU_BELT_FLIPPED]. Tidak ada belt.
// - Mekanisme: matahari terbit naik perlahan + lentera bergoyang +
//   cahaya lentera berdenyut + god-ray berputar pelan + judul menyala
//   bertahap di S33 (saat narasi "dalam jaminan Allah") —
//   [EDU_MECHANISM_STATIC].
// - Tidak ada otak di rig ini — [EDU_BRAIN_FLAT_SPHERE] skip.
// - Kata hadits tampil di layar sepanjang S32+S33 (5,8 dtk) —
//   [EDU_HADITH_WORDS_OFFSCREEN] / hold < 3 dtk TIDAK terjadi.
//
// FRAMING (untuk koordinator — BUKAN cacat rig): kamera S32/S33
// (story.ts, LOCKED) mengorbit radius 3,0/4,2 m, fov 38, look
// [1.0, 1.65, -2.5] — iris horizontal di bidang diorama hanya selebar
// ±0,58 m (S32) dan ±0,81 m (S33); vertikal ±1,03 m (S32) / ±1,45 m (S33)
// di sekitar look point (y lokal +0,45). Yang TERBACA PENUH di S32:
// judul (lebar ~0,89 m) + kata hadits (~0,96 m) + musala mini +
// menara (menjulang di atas plakat) + matahari terbit. Atribusi
// "HR MUSLIM 657" (y lokal -0,35, tepi bawah frame S32) TERBACA PENUH
// di S33 — pola yang sama seperti placard ep 2 / label petak ep 3 /
// strip ep 4 (di luar iris shot pertama, masuk lewat orbit shot
// kedua), bukan cacat, tapi dicatat supaya checklist stills tidak kaget.
//
// GLYPH VERIFICATION: teks judul + kata hadits + atribusi diverifikasi
// huruf-per-huruf dari sumber signBoardTex (bukan still kecil) —
// ejaan persis seperti SCRIPT.md §DALIL; verifikasi piksel menunggu
// stills cloud setelah world.ts me-wire rig ini (pre-viz lokal butuh
// world.ts).
import * as THREE from "three";
import { LoadedAssets } from "../../core/assets";
import { FPS } from "../../core/camera";
import { NOINK } from "../../core/ink";
import { ctex } from "../../core/paint";
import { makePBRMat } from "../../core/pbr";
import { boxGeo, V } from "../../core/props";
import { signBoardTex } from "../../core/textures";
import { PAPAN_SUBUH_POS } from "./story";

/** Name of the isolated diorama group (world.ts toggles its visibility per shot). */
export const DALIL_CUTAWAY_GROUP_NAME = "dalilCutaway";

/** S32 first frame (story.ts SHOTS, retime RIIL 27bd4a2) — the lighting sequence is anchored here. */
const CUTAWAY_START_F = 1961;
const CUTAWAY_START_T = CUTAWAY_START_F / FPS; // 65.37 s
/** S32+S33 total hold (f1961–f2134 = 173f). */
const CUTAWAY_HOLD_S = 5.8;
/** "dalam jaminan Allah" diucapkan f2061 (words.json RIIL, L14) → localT 3.34 s. */
const TITLE_GLOW_AT_S = 3.3;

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
    /** Build a lit Standard material (labels that glow) instead of unlit Basic. */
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

/**
 * Builds the Dalil Cutaway diorama into `root` (isolated group centred
 * at PAPAN_SUBUH_POS). Fully procedural (canvas textures + standard
 * materials) — `assets` is optional, only used for a preloaded wood PBR
 * triplet on the plinth; the rig needs no async assets of its own.
 * Animation runs via the per-frame tick, stashed on
 * `root.userData.dalilCutawayUpdate` and `root.userData.update` —
 * world.ts drives it (via `wCutaway.userData.update(t)` on cutaway
 * shots, ep 3 contract); `tickDalilCutaway(root, t)` does the same.
 */
export function buildDalilCutaway(root: THREE.Group, assets?: LoadedAssets): void {
  const group = new THREE.Group();
  group.name = DALIL_CUTAWAY_GROUP_NAME;
  group.position.set(PAPAN_SUBUH_POS[0], PAPAN_SUBUH_POS[1], PAPAN_SUBUH_POS[2]);

  // ---- Backdrop: dawn sky (>= 2 m, [EDU_VOID_BACKDROP]) ----
  // Indigo night fading at the top, warm orange-pink dawn at the
  // horizon, a rising sun low-centre, a few fading stars, distant palm
  // silhouettes. The dawn that the episode is walking toward.
  const skyTex = ctex("subuh_dawn_sky_v2", 1024, 640, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 640);
    grad.addColorStop(0, "#0a0f24"); // near-black indigo, top
    grad.addColorStop(0.35, "#1c2340"); // deep indigo
    grad.addColorStop(0.62, "#5a3a5a"); // violet dusk band
    grad.addColorStop(0.8, "#c96a3a"); // orange dawn
    grad.addColorStop(1, "#ffb35c"); // warm horizon, bottom
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 640);
    // Warm dawn glow low-centre (the sun that is rising).
    const glow = g.createRadialGradient(512, 640, 20, 512, 640, 460);
    glow.addColorStop(0, "rgba(255, 190, 110, 0.65)");
    glow.addColorStop(1, "rgba(255, 190, 110, 0)");
    g.fillStyle = glow;
    g.fillRect(0, 180, 1024, 460);
    // Fading stars (deterministic LCG — same sky every frame).
    let seed = 11;
    const rnd = (): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 70; i++) {
      const sx = rnd() * 1024;
      const sy = rnd() * 300;
      const sr = 0.7 + rnd() * 1.5;
      g.fillStyle = `rgba(255, 244, 214, ${0.25 + rnd() * 0.45})`;
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
    }
    // Distant palm silhouettes low-east + low-west, darker than the sky.
    g.fillStyle = "#241a30";
    for (const px of [90, 170, 860, 940]) {
      g.fillRect(px, 520, 8, 120); // trunk
      for (let fr = 0; fr < 5; fr++) {
        const a = -Math.PI * (0.15 + fr * 0.18);
        g.beginPath();
        g.moveTo(px + 4, 520);
        g.quadraticCurveTo(px + 4 + Math.cos(a) * 55, 520 + Math.sin(a) * 55 - 18, px + 4 + Math.cos(a) * 78, 520 + Math.sin(a) * 78 + 12);
        g.quadraticCurveTo(px + 4 + Math.cos(a) * 55, 520 + Math.sin(a) * 55 + 6, px + 4, 520);
        g.closePath();
        g.fill();
      }
    }
  });
  const skyBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 3.2),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  skyBackdrop.position.set(0, 0.35, -3.5);
  skyBackdrop.layers.set(NOINK);
  group.add(skyBackdrop);

  // ---- Grounded plinth + dark cloth (zero floating) ----
  const woodTriplet = assets?.pbr["wood_teak"] ?? assets?.pbr["wood_planks"] ?? null;
  const teakMat = makePBRMat({
    key: "subuh_teak_v2",
    color: "#3a2a1a",
    roughness: 0.78,
    triplet: woodTriplet,
  });
  // Plinth: the diorama's wooden display base (bottom -1.0 sits
  // against the backdrop base, top -0.64 carries the cloth).
  const plinth = new THREE.Mesh(boxGeo(V(-1.3, -1.0, -0.3), V(1.3, -0.64, 0.4), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = true;
  group.add(plinth);
  const clothMat = makePBRMat({ key: "subuh_cloth_v2", color: "#2c2440", roughness: 0.95 });
  const cloth = new THREE.Mesh(boxGeo(V(-0.95, -0.64, -0.2), V(0.95, -0.56, 0.3), 0, true), clothMat);
  cloth.castShadow = cloth.receiveShadow = true;
  group.add(cloth);

  // ---- Shared materials ----
  const wallMat = new THREE.MeshStandardMaterial({ color: "#e9dfca", roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#864630", roughness: 0.82 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#e8b73c",
    roughness: 0.3,
    metalness: 0.6,
    emissive: "#7a5a10",
    emissiveIntensity: 0.3,
  });
  const windowMat = new THREE.MeshStandardMaterial({
    color: "#ffb35c",
    roughness: 0.4,
    emissive: "#ff9a3c",
    emissiveIntensity: 0.9,
  });

  // ---- Miniature musala (diorama_musala, breakdown.ts) ----
  // Walls + pelana roof + dome + minaret, at local [0, -0.7, -2.3]
  // (world [1.0, 0.5, -4.8]). The minaret (top local y +1.5) rises
  // above the plaque (top local y +0.6) — visible from the south
  // cameras; the body shows at the orbit extremes (parallax).
  const miniMusala = new THREE.Group();
  miniMusala.name = "diorama_musala"; // qa_prop_readability: named group so the gate can verify its geometry
  miniMusala.position.set(0, -0.7, -2.3);
  const miniWalls = new THREE.Mesh(boxGeo(V(-0.55, 0, -0.4), V(0.55, 0.7, 0.4), 0, true), wallMat);
  miniWalls.castShadow = miniWalls.receiveShadow = true;
  miniMusala.add(miniWalls);
  // Pelana roof: two sloped slabs meeting at the ridge.
  const roofSlabGeo = new THREE.BoxGeometry(1.24, 0.06, 0.5);
  const roofL = new THREE.Mesh(roofSlabGeo, roofMat);
  roofL.position.set(0, 0.82, -0.21);
  roofL.rotation.x = 0.5;
  roofL.castShadow = true;
  miniMusala.add(roofL);
  const roofR = new THREE.Mesh(roofSlabGeo, roofMat);
  roofR.position.set(0, 0.82, 0.21);
  roofR.rotation.x = -0.5;
  roofR.castShadow = true;
  miniMusala.add(roofR);
  // Dome on the ridge + finial.
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldMat);
  dome.position.set(0, 0.92, 0);
  dome.castShadow = true;
  miniMusala.add(dome);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), goldMat);
  finial.position.set(0, 1.16, 0);
  miniMusala.add(finial);
  // Minaret: shaft + balcony + cap, west of the body.
  const minaret = new THREE.Group();
  minaret.name = "diorama_menara"; // qa_prop_readability: named group so the gate can verify its geometry
  minaret.position.set(-0.72, 0, -0.1);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 1.9, 12), wallMat);
  shaft.position.set(0, 0.95, 0);
  shaft.castShadow = true;
  minaret.add(shaft);
  const balcony = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 12), roofMat);
  balcony.position.set(0, 1.55, 0);
  minaret.add(balcony);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 12), goldMat);
  cap.position.set(0, 2.05, 0);
  minaret.add(cap);
  miniMusala.add(minaret);
  // Warm windows (emissive) — the musala is awake for Subuh.
  for (const [wx, wz] of [[-0.3, 0.41], [0.3, 0.41]] as const) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.3), windowMat);
    win.position.set(wx, 0.35, wz);
    miniMusala.add(win);
  }
  group.add(miniMusala);

  // ---- Rising sun: the visible dawn motion ----
  // A glowing disc that climbs from the horizon (local y -0.5) to above
  // the miniature musala (local y +0.7) across S32+S33, with a warm
  // point light that brightens as it rises.
  const sunMat = new THREE.MeshBasicMaterial({ color: "#ffd98a" });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), sunMat);
  sun.position.set(0.85, -0.5, -3.3);
  group.add(sun);
  const sunLight = new THREE.PointLight("#ffb35c", 0.6, 6, 1.6);
  sunLight.position.copy(sun.position);
  group.add(sunLight);

  // ---- Hanging lantern: sways + breathes ----
  // A small carved lantern hanging from a thin cord at the diorama's
  // west edge — the lentera that is always behind the procession.
  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(-0.95, 0.55, -1.2);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.45, 6), new THREE.MeshStandardMaterial({ color: "#2e2a26", roughness: 0.9 }));
  cord.position.set(0, 0.22, 0);
  lanternGroup.add(cord);
  const lanternBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 8), new THREE.MeshStandardMaterial({ color: "#6b4f33", roughness: 0.7 }));
  lanternBody.position.set(0, -0.05, 0);
  lanternBody.castShadow = true;
  lanternGroup.add(lanternBody);
  const lanternGlowMat = new THREE.MeshStandardMaterial({ color: "#ffca7a", emissive: "#ff9a3c", emissiveIntensity: 1.2, roughness: 0.4 });
  const lanternGlow = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), lanternGlowMat);
  lanternGlow.position.set(0, -0.05, 0);
  lanternGroup.add(lanternGlow);
  const lanternLight = new THREE.PointLight("#ffb35c", 0.5, 2.5, 1.8);
  lanternLight.position.set(0, -0.05, 0);
  lanternGroup.add(lanternLight);
  group.add(lanternGroup);

  // ---- God-ray cone: slow dawn sweep ----
  // A translucent warm cone from the sun toward the plaque — the
  // light-ray payoff, rotating slowly so the rays visibly sweep.
  const rayMat = new THREE.MeshBasicMaterial({
    color: "#ffd98a",
    transparent: true,
    opacity: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const godRay = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.6, 12, 1, true), rayMat);
  godRay.position.set(0.45, 0.1, -1.6);
  godRay.rotation.z = 0.5;
  godRay.rotation.x = -0.35;
  group.add(godRay);

  // ---- Plaque (papan_subuh, breakdown.ts): light board, dark ink ----
  // The board itself: 1.6 x 1.2 m, plain light #f2e4ce, on the pedestal
  // (dudukan_papan, local y -1.2..-0.6). Labels sit 0.06 m in front.
  const plaqueMat = makePBRMat({ key: "subuh_plaque_v2", color: "#f2e4ce", roughness: 0.8 });
  const plaque = new THREE.Mesh(boxGeo(V(-0.8, -0.6, -0.03), V(0.8, 0.6, 0.03), 0, true), plaqueMat);
  plaque.castShadow = plaque.receiveShadow = true;
  // qa_prop_readability only finds Groups (o.isGroup) — wrap the board
  // mesh in a named group so the gate can verify its geometry.
  const papanGroup = new THREE.Group();
  papanGroup.name = "papan_subuh";
  papanGroup.add(plaque);
  group.add(papanGroup);
  const pedestalMat = makePBRMat({ key: "subuh_pedestal_v2", color: "#8a6d3b", roughness: 0.85 });
  const pedestal = new THREE.Mesh(boxGeo(V(-0.5, -1.2, -0.15), V(0.5, -0.6, 0.15), 0, true), pedestalMat);
  const dudukanGroup = new THREE.Group();
  dudukanGroup.name = "dudukan_papan";
  dudukanGroup.add(pedestal);
  group.add(dudukanGroup);
  pedestal.castShadow = pedestal.receiveShadow = true;

  // ---- Labels (all >= 0.5 m, fontSize >= 40, DARK on LIGHT) ----
  // Title: lights up in S33 when the narration says "dalam jaminan
  // Allah" (stepped emissive in the tick below — LOW peak 0.35, the
  // dark ink must stay readable on the light plaque).
  const judulLabel = makeLabel("subuh_judul_v2", ["DALAM JAMINAN ALLAH"], "poster_kertas", 1.05, 0.24, {
    fontSize: 56,
    bg: "#f2e4ce",
    accentBg: "#d9a24e",
    accentCol: "#8a6d1f",
    textCol: "#2e2a26",
    standard: true,
    emissive: "#ffca7a",
  });
  judulLabel.position.set(0, 0.45, 0.06);
  group.add(judulLabel);
  const judulMat = judulLabel.material as THREE.MeshStandardMaterial;

  // Hadith words — ON SCREEN for the whole S32+S33 (5,8 dtk, >= 3-5 dtk):
  // "barangsiapa shalat Subuh, ia berada dalam jaminan Allah."
  // (L-MUS-046: ep 4 had the words 0 s on screen — voice-only. Never again.)
  const kataLabel = makeLabel(
    "subuh_kata_hadits_v2",
    ["barangsiapa shalat Subuh,", "ia berada dalam jaminan Allah."],
    "poster_kertas",
    1.05,
    0.32,
    { fontSize: 40, bg: "#f2e4ce", accentBg: "#d9a24e", accentCol: "#2e2a26", textCol: "#2e2a26" },
  );
  kataLabel.position.set(0, 0.05, 0.06);
  group.add(kataLabel);

  // Attribution — EXACT, verified (riset-ramadhan-edukasi.md): HR Muslim
  // 657. One line, full fontSize; never add/remove a number.
  const atribusiLabel = makeLabel("subuh_atribusi_v2", ["HR MUSLIM 657"], "poster_kertas", 0.7, 0.18, {
    fontSize: 44,
    bg: "#f2e4ce",
    accentBg: "#d9a24e",
    accentCol: "#2e2a26",
    textCol: "#2e2a26",
  });
  atribusiLabel.position.set(0, -0.35, 0.06);
  group.add(atribusiLabel);

  // ---- Rig animation: rising sun + swaying lantern + sweeping rays + stepped glow ----
  // (Gate pattern: qa_edu_cutaway.mjs scans this file for the per-frame
  // tick below — keep its exact shape; do NOT write that signature in
  // a comment above it, or the gate's brace-matcher will extract the
  // comment instead of the function.)
  const update = (t: number): void => {
    const localT = Math.max(0, t - CUTAWAY_START_T);
    // Sun climbs from the horizon (local y -0.5) to above the miniature
    // musala (local y +0.7) across S32+S33 (5.8 s) — the dawn motion.
    const sunU = smooth01(localT / CUTAWAY_HOLD_S);
    sun.position.y = -0.5 + sunU * 1.2;
    sunLight.position.copy(sun.position);
    sunLight.intensity = 0.6 + sunU * 1.4;
    // Lantern sways gently + breathes (light pulses) — the lentera
    // that is always behind the procession.
    lanternGroup.rotation.z = Math.sin(t * 0.9) * 0.08;
    lanternLight.intensity = 0.5 + Math.sin(t * 2.2) * 0.18;
    (lanternGlowMat as THREE.MeshStandardMaterial).emissiveIntensity = 1.2 + Math.sin(t * 2.2) * 0.35;
    // God-ray cone sweeps slowly across the diorama.
    godRay.rotation.y = t * 0.25;
    (rayMat as THREE.MeshBasicMaterial).opacity = 0.08 + Math.sin(t * 0.7) * 0.03;
    // DALAM JAMINAN ALLAH menyala saat narasi S33 mengucapkannya
    // ("dalam" f2061, localT ~3.3 s): redup -> penuh (0.4 dtk). Puncak
    // 0.35 (bukan 1.3 — emissive penuh membanjiri muka label sampai teks
    // tak terbaca); tinta gelap di atas plakat terang tetap terbaca.
    const glow = smooth01((localT - TITLE_GLOW_AT_S) / 0.4);
    judulMat.emissiveIntensity = 0.05 + glow * 0.3;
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
