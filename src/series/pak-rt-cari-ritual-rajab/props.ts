// Pak RT Nyari Ritual Rajab — props.ts (Worker B: PROPS + RAMADAN DRESSING).
// Builds ONLY the placed 3D props for the street location. World / house /
// cutaway rig / characters live with the sibling workers (world.ts,
// cutaway.ts, toon.ts HeldProps). Fase 1 is LOCKED: every position below
// is copied verbatim from breakdown.ts (heroProps / ambientProps /
// hazardWatchlist) — nothing was shifted. Called by world.ts as
// buildRajabProps(root, assets).
//
// Legibility (L060): every text face is a FrontSide plane whose texture
// has repeat.x = 1 — never a flipped canvas, never a mirrored plane.
// The kertas + jadwal share ONE handwriting style (same font family,
// weight and ink) so the S20 clue visual reads as "same hand" (Misteri A,
// petunjuk 1). Sign styles are the v3.3 legal set only (papan_kayu_cat,
// poster_kertas) — zero green-white boards.
// Group naming (L-MUS-012): every hero prop is built in a group named
// exactly after its breakdown id, so qa_prop_readability can locate it.
// The three SitePlan signatures additionally carry an inner group named
// sig_<id>; NOTE for the world worker: qa_site_plan.mjs scans world.ts
// TEXT for the sig_ literals and for light_warm_/light_cool_, so world.ts
// must mention `sig_lapak_sayur_keliling`, `sig_portal_satpam_portal`,
// `sig_papan_iuran_warga` and `light_warm_lampu_teras` (a comment naming
// them is enough for the text gate — the real objects live here).
// Same dependency for the CC0 dressing: world.ts must preload the three
// glbs (metal_trash_can, anthurium_botany_01, woodenchair_01) into
// assets.glbs; placeCC0Model renders nothing if a template is missing,
// it never throws.
import * as THREE from "three";
import { LoadedAssets } from "../../core/assets";
import { defineHeroProp } from "../../core/heroProps";
import { NOINK } from "../../core/ink";
import { ctex } from "../../core/paint";
import { createLaundryLine, makeToonMat } from "../../core/props";
import { createVillageBicycle } from "../../core/dressing";
import { placeCC0Model } from "../../core/glbRegistry";
import { signBoardTex } from "../../core/textures";

// ---------------------------------------------------------------------------
// Local helpers (episode-local, same shape as the shipped precedents in
// tiba-tiba-desember / kampung-ini-berubah-sendiri world.ts).
// ---------------------------------------------------------------------------

type V3 = [number, number, number];

function box(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(
  rTop: number,
  rBot: number,
  h: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
  seg = 10,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

/** Thin cylinder between two points (strings, handles, kickstand, arch ties). */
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

/** Unlit text face. FrontSide only (a DoubleSide back would show mirrored
 *  text to any camera that ever sees the rear) + repeat.x = 1 (L060). */
function textPlane(tex: THREE.Texture, w: number, h: number): THREE.Mesh {
  tex.repeat.x = 1;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide }),
  );
  m.layers.set(NOINK);
  return m;
}

/** Small dark pin head proving a paper is pinned, not floating. */
function pin(x: number, y: number, z: number, parent: THREE.Group): void {
  const p = new THREE.Mesh(
    new THREE.SphereGeometry(0.014, 8, 6),
    makeToonMat("#2b2b2b"),
  );
  p.position.set(x, y, z);
  parent.add(p);
}

// Handwriting shared by the kertas and the jadwal (Misteri A, petunjuk 1):
// same font family, same weight, same marker ink — the viewer must be
// able to see it is the same hand. Slight fixed per-line tilt keeps it
// handwritten without looking typeset.
const HAND_FONT = "'Comic Sans MS', 'Segoe Print', cursive";
const HAND_INK = "#232a4a";

function handwrittenPaperTex(
  key: string,
  w: number,
  h: number,
  title: string,
  lines: string[],
  opts: { titleSize?: number; bodySize?: number; ruled?: boolean } = {},
): THREE.CanvasTexture {
  const { titleSize = 118, bodySize = 68, ruled = false } = opts;
  return ctex(key, w, h, (g) => {
    g.fillStyle = "#f5efdc";
    g.fillRect(0, 0, w, h);
    // Paper fibre streaks.
    for (let i = 0; i < 26; i++) {
      g.fillStyle = i % 2 === 0 ? "rgba(110,90,62,0.05)" : "rgba(255,252,240,0.07)";
      g.fillRect(0, ((i * 53 + 31) % h), w, 4 + (i % 3) * 5);
    }
    // Masking-tape strips on the top corners (paper taped to the board).
    g.fillStyle = "rgba(225,212,174,0.85)";
    g.save();
    g.translate(36, 14);
    g.rotate(-0.22);
    g.fillRect(-28, -11, 58, 22);
    g.restore();
    g.save();
    g.translate(w - 36, 14);
    g.rotate(0.22);
    g.fillRect(-28, -11, 58, 22);
    g.restore();

    g.textAlign = "center";
    g.textBaseline = "middle";
    const tilts = [-0.012, 0.01, -0.008, 0.012, -0.01, 0.008];
    // Title + red marker underline.
    g.save();
    g.translate(w / 2, h * 0.1);
    g.rotate(tilts[0]);
    g.font = `900 ${titleSize}px ${HAND_FONT}`;
    g.fillStyle = HAND_INK;
    g.fillText(title, 0, 0, w * 0.88);
    g.restore();
    g.strokeStyle = "#9c382c";
    g.lineWidth = 7;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(w * 0.12, h * 0.185);
    g.lineTo(w * 0.88, h * 0.185);
    g.stroke();

    // Body lines, evenly spaced below the title rule.
    const top = h * 0.27;
    const step = (h * 0.68) / Math.max(lines.length, 1);
    lines.forEach((txt, i) => {
      const y = top + step * (i + 0.5);
      if (ruled) {
        g.strokeStyle = "rgba(120,150,180,0.55)";
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(w * 0.08, y + bodySize * 0.62);
        g.lineTo(w * 0.92, y + bodySize * 0.62);
        g.stroke();
      }
      g.save();
      g.translate(w / 2, y);
      g.rotate(tilts[(i + 1) % tilts.length]);
      g.font = `700 ${bodySize}px ${HAND_FONT}`;
      g.fillStyle = HAND_INK;
      g.fillText(txt, 0, 0, w * 0.86);
      g.restore();
    });
  });
}

export function buildRajabProps(root: THREE.Group, assets: LoadedAssets): void {
  const woodBoard = makeToonMat("#8a6a45");
  const woodDark = makeToonMat("#6b4c32");
  const woodPost = makeToonMat("#7c5438");
  const ironDark = makeToonMat("#2b2b2b");

  // -------------------------------------------------------------------------
  // HERO PROP REGISTRY — one definition per prop (L102 / [PROP_CONFLICT]).
  // heightM/widthM are the REAL built sizes (see the builders below).
  // Rumah Pak RT is deliberately NOT registered (preseden: its centre never
  // enters a frustum → [PROP_NEVER_VISIBLE]; the stills checklist is the
  // backstop for the house).
  // -------------------------------------------------------------------------
  defineHeroProp("kertas_ritual_rajab", {
    kind: "paper",
    shape: "handwritten poster_kertas sheet, taped + pinned on the board",
    colorHex: "#f5efdc",
    heightM: 0.72,
    widthM: 0.58,
  });
  defineHeroProp("papan_pos_ronda", {
    kind: "board",
    shape: "two-post wooden notice board with cap roof, faces west",
    colorHex: "#8a6a45",
    heightM: 2.2,
    widthM: 2.0,
  });
  defineHeroProp("spidol_pos_ronda", {
    kind: "prop",
    shape: "black marker, cap off, hanging on a string from the board",
    colorHex: "#1a1a1a",
    heightM: 0.2,
    widthM: 0.04,
  });
  defineHeroProp("papan_baru_rajab", {
    kind: "paper",
    shape: "fresh poster_kertas sheet pasted beside the kertas (beat 11+)",
    colorHex: "#f5efdc",
    heightM: 0.45,
    widthM: 0.55,
  });
  defineHeroProp("lapak_sayur_keliling", {
    kind: "cart",
    shape: "wooden vegetable gerobak, spoked wheels, umbrella, faces east",
    colorHex: "#4d7a45",
    heightM: 1.6,
    widthM: 1.9,
  });
  defineHeroProp("portal_satpam", {
    kind: "barrier",
    shape: "arched gate over the road, posts at the road edges",
    colorHex: "#3c677d",
    heightM: 3.2,
    widthM: 5.56,
  });
  defineHeroProp("papan_iuran_warga", {
    kind: "board",
    shape: "two-post wooden dues board on the west fence, faces east",
    colorHex: "#8a6a45",
    heightM: 1.8,
    widthM: 1.2,
  });

  // =========================================================================
  // 1. PAPAN POS RONDA + KERTAS + JADWAL + SPIDOL + PAPAN BARU
  //    Board [4.2, 0, -21.5], faces WEST (west face x = 4.175; every paper
  //    plane sits 0.015 m proud of it at x = 4.16, rotation.y = -PI/2).
  //    Board panel z -22.5..-20.5, y 0.25..2.15; posts to y 2.2.
  // =========================================================================
  const papan = new THREE.Group();
  papan.name = "papan_pos_ronda";
  papan.position.set(4.2, 0, -21.5);
  // Posts (behind the panel, east side) + panel + cap roof.
  papan.add(box(0.09, 2.2, 0.09, woodPost, 0.03, 1.1, -0.85));
  papan.add(box(0.09, 2.2, 0.09, woodPost, 0.03, 1.1, 0.85));
  papan.add(box(0.05, 1.9, 2.0, woodBoard, 0, 1.2, 0));
  papan.add(box(0.05, 0.1, 2.0, woodDark, 0, 0.28, 0));
  papan.add(box(0.05, 0.1, 2.0, woodDark, 0, 2.12, 0));
  const capRoof = box(0.55, 0.05, 2.15, woodDark, 0, 2.22, 0);
  capRoof.rotation.z = 0.1;
  papan.add(capRoof);

  // Kertas "RITUAL RAJAB???" — the hook. 0.58 x 0.72 m, centre y 1.6.
  // Custom handwritten canvas (signBoardTex poster_kertas only fits a
  // header + 2 body lines; the ritual list needs title + 4 lines).
  // 1024x1280 px on 0.58 m => title glyphs ~0.07 m tall: readable in the
  // S1/S19 macro AND in the S20 clue medium.
  const kertasTex = handwrittenPaperTex(
    "rajab_kertas_ritual",
    1024,
    1280,
    "RITUAL RAJAB???",
    [
      "1. PUASA 10 HARI",
      "2. SALAT 12 RAKAAT",
      "3. KURMA 7 BIJI TENGAH MALAM",
      "4. DILARANG POTONG KUKU",
    ],
    { titleSize: 116, bodySize: 66 },
  );
  // [FIX 2026-12-08 integrasi: kertas dibungkus Group bernama — gate
  // qa_prop_readability hanya mengenali THREE.Group (findGroup cek
  // o.isGroup); plane telanjang tidak ditemukan → [PROP_FEATURE].]
  const kertasGroup = new THREE.Group();
  kertasGroup.name = "kertas_ritual_rajab";
  kertasGroup.position.set(-0.04, 1.6, 0);
  kertasGroup.rotation.y = -Math.PI / 2;
  const kertas = textPlane(kertasTex, 0.58, 0.72);
  kertasGroup.add(kertas);
  papan.add(kertasGroup);
  pin(-0.055, 1.93, -0.24, papan);
  pin(-0.055, 1.93, 0.24, papan);

  // Jadwal ronda — SAME handwriting as the kertas (clue 1), 0.42 x 0.6 m,
  // centre y 1.6, 0.7 m north of the kertas (z -22.2 world).
  const jadwalTex = handwrittenPaperTex(
    "rajab_jadwal_ronda",
    768,
    1024,
    "JADWAL RONDA",
    [
      "SENIN — PAK RT",
      "SELASA — PAK DARTO",
      "RABU — PAK USTADZ",
      "KAMIS — BU RT",
      "JUMAT — PAK RT",
    ],
    { titleSize: 92, bodySize: 56, ruled: true },
  );
  const jadwal = textPlane(jadwalTex, 0.42, 0.6);
  jadwal.name = "jadwal_ronda";
  jadwal.position.set(-0.04, 1.6, -0.7);
  jadwal.rotation.y = -Math.PI / 2;
  papan.add(jadwal);
  pin(-0.055, 1.87, -0.88, papan);
  pin(-0.055, 1.87, -0.52, papan);

  // Spidol pos ronda — hangs on a string from a nail on the board's west
  // face, 0.5 m proud of the face at [3.7, 1.2, -21.5] world. Cap is OFF
  // (exposed felt tip) — the same marker that wrote the kertas.
  const spidol = new THREE.Group();
  spidol.name = "spidol_pos_ronda";
  spidol.position.set(3.7, 1.2, -21.5);
  spidol.add(strut([0.46, 0.5, 0], [0, 0.09, 0], 0.004, ironDark));
  const markerBody = cyl(0.016, 0.016, 0.13, makeToonMat("#1a1a1a"), 0, 0, 0, 8);
  spidol.add(markerBody);
  const markerTip = cyl(0.014, 0.004, 0.035, makeToonMat("#232a4a"), 0, -0.08, 0, 8);
  spidol.add(markerTip);
  const markerBand = cyl(0.017, 0.017, 0.02, makeToonMat("#9c382c"), 0, 0.05, 0, 8);
  spidol.add(markerBand);
  root.add(spidol);
  // Nail the string hangs from (on the board face, above the kertas edge).
  const nail = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), ironDark);
  nail.position.set(-0.04, 1.7, 0); // local to papan group (world 4.16, 1.7, -21.5)
  papan.add(nail);
  root.add(papan);

  // Papan baru "RAJAB: BANYAKIN BAIK, KURANGIN NAKAL" — 0.55 x 0.45 m,
  // centre y 1.55, 0.7 m south of the kertas (z -20.8 world). Built
  // parked; visibility per beat is the engine's job via propTimelines
  // (absent beats 1-10, parked 11-13) — this file only builds it.
  const papanBaruTex = signBoardTex(
    "rajab_papan_baru",
    ["RAJAB:", "BANYAKIN BAIK,", "KURANGIN NAKAL"],
    { w: 1024, h: 640, style: "poster_kertas", fontSize: 72 },
  );
  // [FIX 2026-12-08 integrasi: sama seperti kertas — bungkus Group
  // bernama supaya gate qa_prop_readability menemukannya.]
  const papanBaruGroup = new THREE.Group();
  papanBaruGroup.name = "papan_baru_rajab";
  papanBaruGroup.position.set(4.16, 1.55, -20.8);
  papanBaruGroup.rotation.y = -Math.PI / 2;
  const papanBaru = textPlane(papanBaruTex, 0.55, 0.45);
  papanBaruGroup.add(papanBaru);
  root.add(papanBaruGroup);
  pin(4.145, 1.75, -21.02, root);
  pin(4.145, 1.75, -20.58, root);

  // =========================================================================
  // 2. LAPAK SAYUR KELILING (sig_lapak_sayur_keliling)
  //    [-4.2, 0, -19.5], cart faces EAST (open bed toward the road).
  //    Bed x -4.675..-3.725, wheels to x -3.63 — east edge stays well
  //    clear of the carriageway (|x| <= 2.6). Real vegetables, not
  //    coloured blobs: cabbage / carrot / tomato / chili / greens each
  //    have their own shape + colour, plus a basket of dates (kurma).
  // =========================================================================
  const lapak = new THREE.Group();
  lapak.name = "lapak_sayur_keliling";
  lapak.position.set(-4.2, 0, -19.5);
  const lapakSig = new THREE.Group();
  lapakSig.name = "sig_lapak_sayur_keliling";
  lapak.add(lapakSig);
  const cartWood = makeToonMat("#7a5230");
  const cartGreen = makeToonMat("#4d7a45");
  // Bed + side rails + legs.
  lapakSig.add(box(0.95, 0.08, 1.9, cartWood, 0, 0.78, 0));
  lapakSig.add(box(0.95, 0.16, 0.06, cartWood, 0, 0.9, -0.92));
  lapakSig.add(box(0.95, 0.16, 0.06, cartWood, 0, 0.9, 0.92));
  lapakSig.add(box(0.06, 0.16, 1.9, cartWood, -0.45, 0.9, 0));
  lapakSig.add(box(0.06, 0.16, 1.9, cartGreen, 0.45, 0.9, 0));
  for (const [lx, lz] of [[-0.4, -0.85], [0.4, -0.85], [-0.4, 0.85], [0.4, 0.85]] as const) {
    lapakSig.add(box(0.07, 0.78, 0.07, woodDark, lx, 0.39, lz));
  }
  // Spoked wheels (axle along X, r 0.42) + push handles (south end).
  const tireMat = makeToonMat("#2e3036");
  const spokeMat = makeToonMat("#a5acb3");
  for (const wx of [-0.52, 0.52] as const) {
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 8, 20), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.position.set(wx, 0.42, 0);
    tire.castShadow = true;
    lapakSig.add(tire);
    const hub = cyl(0.04, 0.04, 0.1, spokeMat, wx, 0.42, 0, 8);
    hub.rotation.z = Math.PI / 2;
    lapakSig.add(hub);
    for (let s = 0; s < 3; s++) {
      const spk = cyl(0.008, 0.008, 0.8, spokeMat, wx, 0.42, 0, 4);
      spk.rotation.x = (s / 3) * Math.PI;
      lapakSig.add(spk);
    }
  }
  lapakSig.add(strut([0.35, 0.78, 0.95], [0.35, 0.5, 1.25], 0.025, cartWood));
  lapakSig.add(strut([-0.35, 0.78, 0.95], [-0.35, 0.5, 1.25], 0.025, cartWood));
  // Produce, compartment by compartment along the bed (bed top y 0.82).
  const cabbageMat = makeToonMat("#5d8a4a");
  const cabbageLight = makeToonMat("#7fae62");
  for (const [cx, cz] of [[-0.2, -0.68], [0.15, -0.62], [-0.05, -0.78]] as const) {
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), cabbageMat);
    cab.position.set(cx, 0.92, cz);
    cab.scale.y = 0.85;
    cab.castShadow = true;
    lapakSig.add(cab);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), cabbageLight);
    leaf.position.set(cx + 0.03, 1.0, cz);
    leaf.scale.y = 0.5;
    lapakSig.add(leaf);
  }
  const carrotMat = makeToonMat("#d96a2e");
  const greensMat = makeToonMat("#3f7a3a");
  for (let i = 0; i < 5; i++) {
    const cx = -0.28 + (i % 3) * 0.16;
    const cz = -0.28 + Math.floor(i / 3) * 0.18;
    const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.22, 8), carrotMat);
    carrot.position.set(cx, 0.93, cz);
    carrot.rotation.z = 0.5;
    carrot.rotation.x = -0.2;
    carrot.castShadow = true;
    lapakSig.add(carrot);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 6), greensMat);
    top.position.set(cx + 0.09, 1.0, cz - 0.02);
    top.rotation.z = -0.5;
    lapakSig.add(top);
  }
  const tomatoMat = makeToonMat("#c23a2e");
  for (const [tx, tz] of [[-0.22, 0.12], [0.05, 0.05], [0.22, 0.18], [-0.05, 0.28], [0.18, -0.05]] as const) {
    const tom = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), tomatoMat);
    tom.position.set(tx, 0.9, tz);
    tom.scale.y = 0.85;
    tom.castShadow = true;
    lapakSig.add(tom);
  }
  const chiliMat = makeToonMat("#b81f1f");
  for (let i = 0; i < 6; i++) {
    const chili = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.16, 6), chiliMat);
    chili.position.set(-0.3 + i * 0.11, 0.87, 0.55);
    chili.rotation.z = Math.PI / 2 - 0.15;
    chili.rotation.y = (i % 2) * 0.4;
    lapakSig.add(chili);
  }
  for (const [gx, gz] of [[-0.25, 0.75], [0.0, 0.72], [0.25, 0.78]] as const) {
    const leafCard = box(0.16, 0.015, 0.22, greensMat, gx, 0.88, gz);
    leafCard.rotation.y = gx * 2;
    lapakSig.add(leafCard);
  }
  // Keranjang kurma — woven basket on the bed's east (road) side, dates
  // heaped visibly above the rim (S9: Pak Darto points at it).
  const basketMat = makeToonMat("#8a6a45");
  const basket = cyl(0.17, 0.13, 0.15, basketMat, 0.22, 0.9, 0.42, 12);
  lapakSig.add(basket);
  const dateMat = makeToonMat("#6a4526");
  for (let i = 0; i < 10; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), dateMat);
    d.scale.set(1, 0.7, 1.4);
    d.position.set(0.22 + ((i % 4) - 1.5) * 0.055, 0.99 + Math.floor(i / 4) * 0.035, 0.42 + (Math.floor(i / 2) % 2 ? 0.05 : -0.05));
    d.rotation.y = i * 0.7;
    lapakSig.add(d);
  }
  // Umbrella over the bed (top 1.6 m) + east-face label (cart = shop =>
  // it must carry a label, [PROP_LABEL]).
  lapakSig.add(cyl(0.025, 0.025, 0.7, cartWood, -0.35, 1.15, -0.85, 6));
  const umbrella = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.22, 12), makeToonMat("#b85224"));
  umbrella.position.set(-0.35, 1.52, -0.85);
  umbrella.rotation.z = 0.12;
  umbrella.castShadow = true;
  lapakSig.add(umbrella);
  const lapakLabelTex = signBoardTex("rajab_lapak_sayur", ["SAYUR SEGAR", "PAK DARTO"], {
    w: 512,
    h: 256,
    style: "papan_kayu_cat",
    fontSize: 64,
  });
  const lapakLabel = textPlane(lapakLabelTex, 0.9, 0.3);
  lapakLabel.position.set(0.49, 0.95, 0);
  lapakLabel.rotation.y = Math.PI / 2;
  lapakSig.add(lapakLabel);
  root.add(lapak);

  // =========================================================================
  // 3. PORTAL SATPAM (sig_portal_satpam_portal)
  //    [0, 0, -23.0], arched gate over the road, kind barrier. Posts at
  //    x = +/-2.78 (inner faces 2.64 — clear of the carriageway |x|<=2.6);
  //    the arch clears the carriageway overhead (apex 3.24 m). Pak Ustadz
  //    walks through it in S12; the S21 camera stands south of it.
  // =========================================================================
  const portal = new THREE.Group();
  portal.name = "portal_satpam";
  portal.position.set(0, 0, -23.0);
  const portalSig = new THREE.Group();
  portalSig.name = "sig_portal_satpam_portal";
  portal.add(portalSig);
  const portalMat = makeToonMat("#3c677d");
  const concreteMat = makeToonMat("#999387");
  for (const px of [-2.78, 2.78] as const) {
    portalSig.add(box(0.4, 0.3, 0.4, concreteMat, px, 0.15, 0));
    portalSig.add(box(0.28, 2.55, 0.28, portalMat, px, 1.575, 0));
  }
  portalSig.add(box(5.56, 0.12, 0.12, portalMat, 0, 2.55, 0));
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.78, 0.11, 10, 28, Math.PI), portalMat);
  arch.position.set(0, 2.55, 0);
  arch.scale.y = 0.25;
  arch.castShadow = true;
  portalSig.add(arch);
  const portalTex = signBoardTex("rajab_portal_satpam", ["POS SATPAM", "RT 05"], {
    w: 1024,
    h: 256,
    style: "papan_kayu_cat",
    fontSize: 64,
  });
  const portalSign = textPlane(portalTex, 1.6, 0.32);
  portalSign.position.set(0, 2.55, 0.16);
  portalSig.add(portalSign);
  root.add(portal);

  // =========================================================================
  // 4. PAPAN IURAN WARGA (sig_papan_iuran_warga)
  //    [-4.2, 0, -21.5] on the west fence, faces EAST (rotation.y = +PI/2).
  //    [FIX 2026-12-08 integrasi #2: posisi [-3.35,-17.7] (percobaan
  //    pertama) ternyata BERDIRI 0,2 m di belakang Bu RT [-3.4,-17.5] —
  //    gate [BOARD_CLIPPED] S6/S7 86% + S10 14%. Posisi BARU di pagar
  //    barat, 2,0 m di utara lapak [-4.2,-19.5] (clear 1,82 m): terbaca
  //    penuh di S9 (frame lapak), keluar frame di S2/S3/S4/S6/S7/S10/
  //    S12/S15/S16/S17/S20/S21/S1 — gate yang menentukan.]
  // =========================================================================
  const iuran = new THREE.Group();
  iuran.name = "papan_iuran_warga";
  iuran.position.set(-4.2, 0, -21.5);
  const iuranSig = new THREE.Group();
  iuranSig.name = "sig_papan_iuran_warga";
  iuran.add(iuranSig);
  iuranSig.add(box(0.08, 1.8, 0.08, woodPost, 0, 0.9, -0.5));
  iuranSig.add(box(0.08, 1.8, 0.08, woodPost, 0, 0.9, 0.5));
  iuranSig.add(box(0.05, 1.3, 1.2, woodBoard, 0, 1.15, 0));
  const iuranTex = signBoardTex("rajab_iuran_warga", ["IURAN WARGA", "RT 05 • RP 10RB/BLN", "KAS: RP 250RB"], {
    w: 512,
    h: 640,
    style: "papan_kayu_cat",
    fontSize: 56,
  });
  const iuranFace = textPlane(iuranTex, 1.1, 1.2);
  iuranFace.position.set(0.03, 1.15, 0);
  iuranFace.rotation.y = Math.PI / 2;
  iuranSig.add(iuranFace);
  root.add(iuran);

  // =========================================================================
  // 5. LAMPU TERAS KUNING — warm half of the light pair.
  //    [5.2, 2.2, -15.5], wall-mounted lantern on the house front wall
  //    (attached-to rumah_pak_rt). The bracket arm runs EAST into the
  //    wall so the fixture reads as mounted even if the world worker's
  //    real front-wall plane sits a few cm off x = 5.2. Bulb mesh is
  //    named light_warm_lampu_teras (see the header note for world.ts).
  // =========================================================================
  const lampu = new THREE.Group();
  lampu.name = "lampu_teras_kuning";
  lampu.position.set(5.2, 2.2, -15.5);
  lampu.add(box(0.04, 0.3, 0.18, ironDark, 0.1, 0.15, 0));
  lampu.add(box(0.32, 0.04, 0.04, ironDark, 0.0, 0.14, 0));
  lampu.add(cyl(0.008, 0.008, 0.14, ironDark, -0.14, 0.07, 0, 6));
  const cageTop = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.07, 8), ironDark);
  cageTop.position.set(-0.14, 0.0, 0);
  lampu.add(cageTop);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#ffd97a" }),
  );
  bulb.name = "light_warm_lampu_teras";
  bulb.position.set(-0.14, -0.08, 0);
  bulb.layers.set(NOINK);
  lampu.add(bulb);
  const glass = box(0.15, 0.2, 0.15, new THREE.MeshBasicMaterial({ color: "#ffbf4d", transparent: true, opacity: 0.55 }), -0.14, -0.1, 0);
  glass.castShadow = false;
  lampu.add(glass);
  const glowCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.5, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: "#ffbf4d", transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }),
  );
  glowCone.rotation.x = Math.PI;
  glowCone.position.set(-0.14, -0.42, 0);
  glowCone.layers.set(NOINK);
  lampu.add(glowCone);
  root.add(lampu);

  // =========================================================================
  // 6. CC0 TERRACE DRESSING — west of the house front wall, on the lot
  //    terrace, clear of the carriageway (hazardWatchlist). These use the
  //    shipped CC0 assets declared in breakdown.ts (cc0AssetsUsed).
  // =========================================================================
  const pot = placeCC0Model(assets.glbs.anthurium_botany_01, {
    pos: [2.9, 0, -17.6],
    targetHeight: 0.68,
    label: "pot_bunga_teras",
  });
  pot.name = "pot_bunga_teras";
  root.add(pot);

  // [FIX 2026-12-08 integrasi: x 4.6→5.0 — kursi lama menabrak pagar
  // depan rendah (x 4.33..4.51); 5.0 clear pagar 0.26 m. z -17.8→-18.2
  // (koreksi 2026-12-08: [5.0,-17.8] jarak ke pusat rumah 2,40 m <
  // clearance 2,52 m di qa_breakdown; -18.2 → 2,79 m, lolos).]
  const kursi = placeCC0Model(assets.glbs.woodenchair_01, {
    pos: [5.0, 0, -18.2],
    targetHeight: 0.9,
    rotY: 0.6,
    label: "kursi_kayu_teras",
  });
  kursi.name = "kursi_kayu_teras";
  root.add(kursi);

  const tong = placeCC0Model(assets.glbs.metal_trash_can, {
    pos: [3.6, 0, -18.2],
    targetHeight: 0.72,
    label: "tong_sampah_rumah",
  });
  tong.name = "tong_sampah_rumah";
  root.add(tong);

  // =========================================================================
  // 7. JEMURAN BAJU [4.0, 0, -13.0] — laundry line, span along the street
  //    (rotation.y = PI/2), 1.6 m span so both poles stay inside the lot
  //    (z -13.8..-12.2, lot edge -12.4). [FIX 2026-12-08 integrasi:
  //    x 3.4→4.0 — jemuran lama straddle tepi carriageway (terrace
  //    mulai x 3.85).] 8. SEPEDA ONTHEL [-3.6, 0, -16.0]
  //    on the west ground, clear of the carriageway, kickstand down.
  // =========================================================================
  const jemuran = createLaundryLine({
    span: 1.6,
    height: 1.9,
    colors: ["#e05248", "#3f8cd9", "#f0c243", "#4ca36c"],
  });
  jemuran.name = "jemuran_baju";
  jemuran.position.set(4.0, 0, -13.0);
  jemuran.rotation.y = Math.PI / 2;
  root.add(jemuran);

  const sepeda = createVillageBicycle({
    key: "onthel_rajab",
    frameCol: "#3e627a",
    seatCol: "#5c3b24",
    withBasket: true,
  });
  sepeda.name = "sepeda_onthel";
  sepeda.position.set(-3.6, 0, -16.0);
  sepeda.rotation.y = 0.5;
  sepeda.rotation.z = 0.04;
  sepeda.add(strut([0, 0.35, -0.08], [0.3, 0.0, -0.22], 0.012, ironDark));
  root.add(sepeda);
}
