// Dalil Cutaway Rig — "Kurma di Pintu Pak RT" (episode-local rig).
//
// Diorama sedekah sembunyi-sembunyi di PAPAN_SEDEKAH_POS (story.ts):
// tangan memberi dalam gelap (lengan muncul dari kegelapan, koin emas
// jatuh ke telapak tangan penerima yang menengadah — di telapaknya
// 3 butir kurma, mengikat ke misteri episode) + payung naungan emas
// di atas kedua tangan (naungan 7 golongan — 7 manik emas di rim
// payung) + label "SEDEKAH DIAM-DIAM" + atribusi
// "HR BUKHARI 1423 · MUSLIM 1031". TIDAK ADA otak/belt di rig ini.
//
// KEJUJURAN (SCRIPT.md §DALIL — JANGAN PERNAH dilanggar):
// Hadits 7 golongan = HR Bukhari 1423, Muslim 1031 — SHAHIH,
// terverifikasi 9 Des 2026. Atribusi di rig ini ditulis PERSIS
// begitu — jangan tambah/kurangi nomor, jangan tambah "Nabi bersabda"
// sebagai teks di diorama (narasi yang mengucapkannya, N8). Teks
// hadits yang diparafrase narasi: "bersedekah diam-diam, sampai tangan
// kirinya tak tahu" — diorama MENUNJUKKANNYA (tangan memberi dalam
// gelap), bukan menuliskan terjemahan hadits sebagai label.
//
// WIRING (world.ts — ditulis worker WORLD paralel, JANGAN edit di sini):
//   import { buildDalilCutaway } from "./cutaway";
//   buildDalilCutaway(wCutaway);                 // sekali, saat createWorld
//   // — atau buildDalilCutaway(wCutaway, assets) bila triplet kayu PBR
//   //   mau dipakai untuk plinth (opsional; tanpa assets pun jalan).
//   // Per-shot visibility (scene "cutaway_sedekah", S12-S13 saja):
//   wCutaway.visible = shot.scene === "cutaway_sedekah";
//   // Tick tiap frame di shot cutaway (salah satu — keduanya di-set):
//   tickDalilCutaway(wCutaway, t);
//   // — atau baca langsung wCutaway.userData.update(t), kontrak yang
//   //   dipakai world.ts ep 3 (keduanya di-set oleh builder ini).
// Grup rig bernama "dalilCutaway" (root.getObjectByName) — world.ts
// menampilkannya HANYA di S12-S13 (scene "cutaway_sedekah") dan
// menyembunyikannya di shot lain (per-shot .visible group, L090).
// Diorama ini malam-dalam-gelap di dalam episode subuh→pagi (exempt
// dari kontinuitas waktu — scene mengandung "cutaway", story.ts).
//
// GATE NOTES (scripts/qa_edu_cutaway.mjs — gate jalan SETELAH world.ts
// me-wire rig ini; sampai saat itu verifikasi standalone, lihat log):
// - Backdrop: `skyBackdrop` PlaneGeometry 6.0 m (>= 2 m) —
//   [EDU_VOID_BACKDROP]. Langit malam gelap + bintang + bulan sabit +
//   siluet menara musala + pijar subuh di horizon — bukan void.
// - Labels: semua label >= 0.5 m, fontSize >= 40 (judul 56, atribusi
//   44, strip golongan 40) — [EDU_LABEL_TOO_SMALL].
// - Teks TIDAK PERNAH di-flip: semua texture repeat.x = 1 (L060) —
//   [EDU_BELT_FLIPPED]. Tidak ada belt.
// - Mekanisme: 3 koin emas berjalan di kurva jatuh (getPoint +
//   position.copy) + cincin payung berputar kontinu + stepped emissive
//   pada label SEDEKAH DIAM-DIAM (menyala di S13, saat narasi
//   mengucapkan "bersedekah diam-diam") + flare cincin —
//   [EDU_MECHANISM_STATIC].
// - Tidak ada otak di rig ini — [EDU_BRAIN_FLAT_SPHERE] skip.
//
// FRAMING FLAG (untuk koordinator — BUKAN cacat rig): kamera S12/S13
// (story.ts, LOCKED) mengorbit radius 3,0/4,2 m, fov 38, look
// [0, 1.65, -1.9] — iris horizontal di bidang diorama hanya selebar
// ±0,58 m (S12) dan ±0,81 m (S13); vertikal ±1,03 m (S12) / ±1,45 m
// (S13) di sekitar look point (y lokal +0,45). Yang TERBACA PENUH di
// S12: judul + atribusi (lebar 1,05 m, ±0,525 m) + payung + kedua
// tangan + koin jatuh. Strip "TUJUH GOLONGAN DINAUNGI" (y -0,50,
// tepi bawah frame S12) TERBACA PENUH di S13 — pola yang sama seperti
// placard ep 2 / label petak ep 3 (di luar iris shot pertama, masuk
// lewat orbit shot kedua), bukan cacat, tapi dicatat supaya checklist
// stills tidak kaget.
//
// GLYPH VERIFICATION: teks judul + atribusi + strip diverifikasi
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
import { PAPAN_SEDEKAH_POS } from "./story";

/** Name of the isolated diorama group (world.ts toggles its visibility per shot). */
export const DALIL_CUTAWAY_GROUP_NAME = "dalilCutaway";

/** S12 first frame (story.ts SHOTS) — the lighting sequence is anchored here. */
const CUTAWAY_START_F = 894;
const CUTAWAY_START_T = CUTAWAY_START_F / FPS; // 29.8 s

const smooth01 = (x: number): number => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

/** Same label helper shape as the ep 3 kebun rig (gate-readable). */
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

/**
 * Builds the Dalil Cutaway diorama into `root` (isolated group centred
 * at PAPAN_SEDEKAH_POS). Fully procedural (canvas textures + standard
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
  group.position.set(PAPAN_SEDEKAH_POS[0], PAPAN_SEDEKAH_POS[1], PAPAN_SEDEKAH_POS[2]);

  // ---- Backdrop: night sky in the dark (>= 2 m, [EDU_VOID_BACKDROP]) ----
  // Deep navy night, stars, a crescent moon top-east, a faint warm
  // subuh glow on the horizon, a mosque minaret + dome silhouette
  // low-west. The giving hand works in darkness — the backdrop IS the
  // dark, never an empty beige void.
  const skyTex = ctex("sedekah_night_sky", 1024, 640, (g) => {
    const grad = g.createLinearGradient(0, 640, 0, 0);
    grad.addColorStop(0, "#3a2a18"); // warm subuh horizon, bottom
    grad.addColorStop(0.25, "#1c2340"); // deep indigo
    grad.addColorStop(0.65, "#101736"); // night navy
    grad.addColorStop(1, "#0a0f24"); // near-black, top
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 640);
    // Warm subuh glow low-centre (the dawn that is coming).
    const glow = g.createRadialGradient(512, 640, 20, 512, 640, 420);
    glow.addColorStop(0, "rgba(255, 176, 92, 0.5)");
    glow.addColorStop(1, "rgba(255, 176, 92, 0)");
    g.fillStyle = glow;
    g.fillRect(0, 220, 1024, 420);
    // Stars (deterministic LCG — same sky every frame).
    let seed = 7;
    const rnd = (): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 110; i++) {
      const sx = rnd() * 1024;
      const sy = rnd() * 430;
      const sr = 0.8 + rnd() * 1.8;
      g.fillStyle = `rgba(255, 244, 214, ${0.35 + rnd() * 0.6})`;
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
    }
    // Crescent moon, top-east.
    g.fillStyle = "#ffe9a8";
    g.beginPath();
    g.arc(800, 96, 36, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#121a3a";
    g.beginPath();
    g.arc(816, 84, 32, 0, Math.PI * 2);
    g.fill();
    // Moon halo.
    const halo = g.createRadialGradient(800, 96, 10, 800, 96, 130);
    halo.addColorStop(0, "rgba(255, 233, 168, 0.35)");
    halo.addColorStop(1, "rgba(255, 233, 168, 0)");
    g.fillStyle = halo;
    g.fillRect(660, 0, 280, 240);
    // Mosque silhouette low-west (dome + minaret), darker than the sky.
    g.fillStyle = "#0b1128";
    g.fillRect(120, 470, 26, 170); // minaret shaft
    g.beginPath();
    g.moveTo(112, 470);
    g.quadraticCurveTo(133, 428, 154, 470);
    g.closePath();
    g.fill(); // minaret cap
    g.beginPath();
    g.moveTo(190, 640);
    g.quadraticCurveTo(250, 520, 330, 640);
    g.closePath();
    g.fill(); // dome
    g.fillRect(246, 500, 8, 34); // dome finial
  });
  const skyBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(6.0, 3.2),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  skyBackdrop.position.set(0, 0.35, -0.7);
  skyBackdrop.layers.set(NOINK);
  group.add(skyBackdrop);

  // ---- Grounded plinth + dark cloth (zero floating) ----
  const woodTriplet = assets?.pbr["wood_teak"] ?? assets?.pbr["wood_planks"] ?? null;
  const teakMat = makePBRMat({
    key: "sedekah_teak",
    color: "#3a2a1a",
    roughness: 0.78,
    triplet: woodTriplet,
  });
  // Plinth: the diorama's wooden display base (bottom -1.0 sits
  // against the backdrop base, top -0.64 carries the cloth).
  const plinth = new THREE.Mesh(boxGeo(V(-1.3, -1.0, -0.3), V(1.3, -0.64, 0.4), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = true;
  group.add(plinth);
  const clothMat = makePBRMat({ key: "sedekah_cloth", color: "#2c2440", roughness: 0.95 });
  const cloth = new THREE.Mesh(boxGeo(V(-0.95, -0.64, -0.2), V(0.95, -0.56, 0.3), 0, true), clothMat);
  cloth.castShadow = cloth.receiveShadow = true;
  group.add(cloth);

  // ---- Shared materials ----
  const skinMat = new THREE.MeshStandardMaterial({ color: "#8a5a3b", roughness: 0.7 });
  const sleeveGreenMat = new THREE.MeshStandardMaterial({ color: "#2e4a2e", roughness: 0.9 });
  const sleeveBrownMat = new THREE.MeshStandardMaterial({ color: "#4a3220", roughness: 0.9 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#e8b73c",
    roughness: 0.3,
    metalness: 0.6,
    emissive: "#7a5a10",
    emissiveIntensity: 0.3,
  });
  const kurmaMat = new THREE.MeshStandardMaterial({ color: "#4a2a12", roughness: 0.55 });

  // ---- Hands: one giving in the dark, one receiving, palms facing ----
  // Stylised diorama hands (palm + 4 fingers + thumb + wrist), built
  // in local space with fingers pointing -Y; the giving hand keeps
  // that orientation (palm down), the receiving hand is flipped
  // (rotation.x ~ PI) so its palm faces up to catch the coins.
  const buildHand = (): THREE.Group => {
    const hand = new THREE.Group();
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), skinMat);
    palm.scale.set(1.0, 0.42, 1.3);
    palm.castShadow = true;
    hand.add(palm);
    const fingerLens = [0.08, 0.095, 0.09, 0.075];
    fingerLens.forEach((len, i) => {
      const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, len, 8), skinMat);
      finger.position.set(-0.048 + i * 0.032, -0.1, 0.005);
      finger.rotation.z = (i - 1.5) * 0.08;
      finger.castShadow = true;
      hand.add(finger);
    });
    const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.013, 0.07, 8), skinMat);
    thumb.position.set(0.078, -0.03, 0.02);
    thumb.rotation.z = -0.9;
    thumb.castShadow = true;
    hand.add(thumb);
    const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.09, 10), skinMat);
    wrist.position.set(0, 0.1, 0);
    wrist.castShadow = true;
    hand.add(wrist);
    return hand;
  };

  // Giving hand — upper left, palm down, sleeve emerging from the dark.
  const givingHand = buildHand();
  givingHand.position.set(-0.26, 0.12, 0.12);
  givingHand.rotation.set(0.15, 0, 0.35);
  group.add(givingHand);
  const givingSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.4, 12), sleeveGreenMat);
  givingSleeve.position.set(-0.435, 0.355, 0.1);
  givingSleeve.rotation.z = 0.785;
  givingSleeve.castShadow = true;
  group.add(givingSleeve);

  // Receiving hand — lower centre, palm up on a velvet cushion, sleeve
  // disappearing into the plinth (grounded, not floating).
  const cushionMat = makePBRMat({ key: "sedekah_cushion", color: "#6b2233", roughness: 0.95 });
  const cushion = new THREE.Mesh(boxGeo(V(-0.09, -0.56, 0.0), V(0.25, -0.48, 0.24), 0, true), cushionMat);
  cushion.castShadow = cushion.receiveShadow = true;
  group.add(cushion);
  const receivingHand = buildHand();
  receivingHand.position.set(0.08, -0.4, 0.12);
  receivingHand.rotation.set(Math.PI - 0.25, 0, -0.15);
  group.add(receivingHand);
  const receivingSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.35, 12), sleeveBrownMat);
  receivingSleeve.position.set(0.221, -0.638, 0.13);
  receivingSleeve.rotation.z = -2.36;
  receivingSleeve.castShadow = true;
  group.add(receivingSleeve);

  // ---- Coins + kurma in the receiving palm (the episode's tie-in) ----
  // Two static coins + 3 dates rest in the cupped palm.
  const coinGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.008, 16);
  for (const [cx, cz, rz] of [[0.03, 0.1, 0.2], [0.1, 0.16, -0.3]] as const) {
    const coin = new THREE.Mesh(coinGeo, goldMat);
    coin.position.set(cx, -0.375, cz);
    coin.rotation.x = Math.PI / 2;
    coin.rotation.z = rz;
    coin.castShadow = true;
    group.add(coin);
  }
  for (const [kx, kz] of [[0.02, 0.08], [0.08, 0.12], [0.13, 0.1]] as const) {
    const kurma = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), kurmaMat);
    kurma.scale.set(1, 1.6, 1);
    kurma.position.set(kx, -0.372, kz);
    kurma.rotation.z = 0.4;
    kurma.castShadow = true;
    group.add(kurma);
  }

  // ---- Falling coins: the visible "memberi" motion ----
  // Three gold discs travel the giving curve (fingertips -> palm) on
  // a staggered loop — the rig's curve-travel mechanism.
  const coinCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.26, -0.02, 0.14),
    new THREE.Vector3(-0.08, -0.2, 0.16),
    new THREE.Vector3(0.08, -0.36, 0.14),
  );
  const coins: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const coin = new THREE.Mesh(coinGeo, goldMat);
    coin.rotation.x = Math.PI / 2;
    coin.castShadow = true;
    group.add(coin);
    coins.push(coin);
  }

  // ---- Payung naungan: the shade of the 7 groups ----
  // A golden canopy above both hands — the naungan on the Day when
  // there is no shade but His. 7 gold beads ride its rim (the 7
  // golongan); a thin gold ring under the rim spins continuously with
  // a comet bead, and flares once the SEDEKAH label is fully lit.
  const canopyMat = new THREE.MeshStandardMaterial({
    color: "#d9a441",
    roughness: 0.45,
    metalness: 0.35,
    emissive: "#8a6d1f",
    emissiveIntensity: 0.35,
  });
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.18, 24), canopyMat);
  canopy.position.set(0, 0.46, 0.02);
  canopy.castShadow = true;
  group.add(canopy);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), goldMat);
  finial.position.set(0, 0.58, 0.02);
  group.add(finial);
  const ringMat = new THREE.MeshStandardMaterial({
    color: "#facc15",
    roughness: 0.3,
    metalness: 0.55,
    emissive: "#facc15",
    emissiveIntensity: 0.6,
  });
  const shadeRing = new THREE.Group();
  shadeRing.position.set(0, 0.36, 0.02);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.012, 8, 48), ringMat);
  rim.rotation.x = Math.PI / 2;
  shadeRing.add(rim);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), ringMat);
    bead.position.set(Math.cos(a) * 0.56, 0, Math.sin(a) * 0.56);
    shadeRing.add(bead);
  }
  const comet = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), ringMat);
  comet.position.set(0.56, 0, 0.02);
  shadeRing.add(comet);
  group.add(shadeRing);

  // ---- Labels (all >= 0.5 m, fontSize >= 40) ----
  // Title: lights up in S13 when the narration says "bersedekah
  // diam-diam" (stepped emissive in the tick below).
  const sedekahLabel = makeLabel("sedekah_judul", ["SEDEKAH DIAM-DIAM"], "papan_kayu_cat", 0.95, 0.24, {
    fontSize: 56,
    bg: "#4a3423",
    accentBg: "#d9a24e",
    accentCol: "#f2e7ce",
    standard: true,
    emissive: "#facc15",
  });
  sedekahLabel.position.set(0, 1.18, 0.06);
  group.add(sedekahLabel);
  const sedekahMat = sedekahLabel.material as THREE.MeshStandardMaterial;

  // Attribution — EXACT, verified (SCRIPT.md §DALIL): HR Bukhari 1423,
  // Muslim 1031. One line, full fontSize; never add/remove a number.
  const atribusiLabel = makeLabel(
    "sedekah_atribusi",
    ["HR BUKHARI 1423 · MUSLIM 1031"],
    "poster_kertas",
    1.05,
    0.2,
    { fontSize: 44, bg: "#f5efdc", accentBg: "#d9a24e", accentCol: "#2e2410" },
  );
  atribusiLabel.position.set(0, 0.88, 0.06);
  group.add(atribusiLabel);

  // The 7 groups, named under the hands (fully readable in S13).
  const golonganLabel = makeLabel(
    "sedekah_golongan",
    ["TUJUH GOLONGAN DINAUNGI"],
    "poster_kertas",
    1.0,
    0.16,
    { fontSize: 40, bg: "#20242c", accentBg: "#d9a24e", accentCol: "#f2e7ce" },
  );
  golonganLabel.position.set(0, -0.5, 0.06);
  group.add(golonganLabel);

  // ---- Rig animation: falling coins + spinning shade ring + stepped glow ----
  // (Gate pattern: qa_edu_cutaway.mjs scans this file for the per-frame
  // tick below — keep its exact shape; do NOT write that signature in
  // a comment above it, or the gate's brace-matcher will extract the
  // comment instead of the function.)
  const update = (t: number): void => {
    const localT = Math.max(0, t - CUTAWAY_START_T);
    // Cincin payung: continuous rotation — the 7 beads orbit the rim.
    shadeRing.rotation.y = t * 0.5;
    // Coins fall from the giving fingertips to the receiving palm on a
    // staggered loop (period ~1.25 s) — the "memberi" motion.
    coins.forEach((coin, i) => {
      const ph = (((t * 0.8 + i / 3) % 1) + 1) % 1;
      coin.position.copy(coinCurve.getPoint(ph));
    });
    // SEDEKAH DIAM-DIAM menyala saat narasi S13 mengucapkannya
    // (localT ~3.2 s = f991): redup -> penuh (0.4 dtk). Puncak 0.65
    // (bukan 1.3 — ep 3: emissive penuh membanjiri muka label sampai
    // teks tak terbaca); tinta gelap di atas emas tetap terbaca.
    const glow = smooth01((localT - 3.2) / 0.4);
    sedekahMat.emissiveIntensity = 0.05 + glow * 0.6;
    // The ring flares gold once SEDEKAH DIAM-DIAM is fully lit (S13).
    const ringU = smooth01((localT - 3.6) / 0.5);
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
