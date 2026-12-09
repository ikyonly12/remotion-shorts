// Pak RT Yang Nulis Sendiri?! — props.ts (Worker PROPS).
// Builds ONLY the placed 3D hero props + SitePlan signatures for this
// episode. World / house / musala shell / cutaway rig / characters live
// with the sibling workers (world.ts, cutaway.ts, toon.ts HeldProps).
// Called by world.ts as buildPakRtProps(root) for the street location
// and buildPakRtMusalaProps(interiorRoot) for the musala interior
// (LOCAL coordinates — a different group from the street root).
//
// Fase 1 is LOCKED: every position below is copied verbatim from
// breakdown.ts (heroProps / ambientProps / hazardWatchlist) — nothing
// was shifted. The kertas + jadwal keep the EXACT canvas content of
// episode 1 (pak-rt-cari-ritual-rajab): it is the SAME physical paper,
// same hand, same spidol — the mystery depends on the viewer
// recognising it. Same ctex keys, same font, same ink.
//
// Legibility (L060): every text face is a FrontSide plane whose texture
// has repeat.x = 1 — never a flipped canvas, never a mirrored plane.
// Sign styles are the v3.3 legal set only (papan_kayu_cat,
// poster_kertas, custom handwritten canvases) — zero green-white boards.
// Group naming (L-MUS-012 / qa_prop_readability): every hero prop is
// built in a group named exactly after its defineHeroProp id, so the
// gate can locate it. The three SitePlan signatures additionally carry
// an inner group named sig_<id>.
//
// NOTES FOR THE WORLD WORKER (world.ts):
// - qa_site_plan.mjs scans world.ts TEXT for the sig_ literals and for
//   light_warm_/light_cool_, so world.ts must mention
//   `sig_jemuran_sarung_panjang`, `sig_rak_sandal_santri`,
//   `sig_pos_jaga_penjaga` (a comment naming them is enough for the
//   text gate — the real objects live here).
// - DEPENDENCY: the table kertas (kertas_ritual_rajab_meja) and the
//   buku doa rest on the meja ronda top, which world.ts builds at
//   y = 0.80 (breakdown: meja_ronda height 0.8). If the real tabletop
//   lands at another height, move those two groups with it.
// - DEPENDENCY: the kotak + rak sandal are built in LOCAL musala
//   coordinates (loft floor y 2.4); world.ts must add them to the
//   interior group, never to the street root.
// - The flashback spidol in Pak RT's hand (S6/S7) is a 2D-welded
//   HeldProp (toon.ts worker, L019) — this file does NOT build a
//   second 3D spidol on the table; the table kertas below is its
//   writing surface.
//
// S1 MACRO CONFLICT — READ BEFORE STORY LOCK (reported to coordinator):
// the locked S1 camera (story.ts: macroInsertShot target
// [3.85, 1.6, -21.35], offset [-1.6, 0.1, -0.3], fov 40) CANNOT fit
// both papers fully in frame. Verified by projecting the paper corners
// with a real THREE.PerspectiveCamera (1080x1920): kertas NDC x
// 0.11..1.58, jadwal NDC x -1.69..-0.45 — both outer edges are far
// outside |x| <= 1, while the kertas height fill is a healthy 56%
// (inside the 40-80% target). The binding constraint is the locked
// 0.7 m paper spacing vs ~0.71 m visible width at 1.63 m distance:
// no prop-side change can fix it (shrinking the papers to fit would
// need ~0.12 m-wide sheets with unreadable glyphs, and spacing below
// the 0.52 m [CLEARANCE] floor). The fix must come from story.ts
// (pull the S1 camera back to ~2.7-3.2 m AND use taller, narrower
// papers so h/span >= 0.78 keeps the 40% height fill) or from
// breakdown.ts (reduce the spacing). This file builds the props at
// the locked sizes/positions and does NOT silently shrink them.
//
// S1 FIX APPLIED (Fase 2, world worker, 2026-12-09 — this file +
// story.ts + breakdown.ts): camera pulled back to 2.70 m (story.ts
// offset [-2.65, 0.17, -0.5], target [3.85, 1.6, -21.3]); papers
// rebuilt taller/narrower — kertas 0.45 x 0.85 m, jadwal 0.35 x 0.75 m
// (registry below matches); spacing tightened 0.7 -> 0.6 m
// (breakdown.ts JADWAL_RONDA_POS z -21.6, still >= 0.52 m
// [CLEARANCE]). Span 1.00 m, h/span = 0.85. Re-projection (real
// THREE.PerspectiveCamera, 1080x1920): u=0 width 86.1% / height
// 41.3%, u=1 width 88.9% / height 42.6% — both papers fully in
// frame, pair height inside 40-80%. The table staging of the kertas
// (S7) keeps the OLD 0.58 x 0.72 m plane + its own 1024x1280 texture
// (different ctex key) so it is not distorted by the tall board
// texture. Texture canvases were re-sized to match the new plane
// aspects exactly (no stretch): kertas 720x1360, jadwal 672x1440.
import * as THREE from "three";
import { defineHeroProp } from "../../core/heroProps";
import { NOINK } from "../../core/ink";
import { ctex } from "../../core/paint";
import { makeToonMat } from "../../core/props";

// ---------------------------------------------------------------------------
// Local helpers (episode-local, same shape as the shipped precedents).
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

/** Thin cylinder between two points (strings, handles, kentongan ties). */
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

// Handwriting shared by the kertas and the jadwal (Misteri ep 1,
// petunjuk 1): same font family, same weight, same marker ink — the
// viewer must be able to see it is the same hand. IDENTICAL to
// episode 1 (same paper, same hand — continuity, not a copy).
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

// ---------------------------------------------------------------------------
// More texture helpers (episode-local).
// ---------------------------------------------------------------------------

/** Slightly tapered draped sarong panel (same silhouette family as the
 *  sarong kind in src/core/ambientLife.ts createSwayingLaundry). */
function sarongGeo(w: number, h: number): THREE.ShapeGeometry {
  const sh = new THREE.Shape();
  sh.moveTo(-w * 0.34, 0);
  sh.lineTo(-w * 0.38, -h);
  sh.lineTo(w * 0.38, -h);
  sh.lineTo(w * 0.34, 0);
  sh.closePath();
  return new THREE.ShapeGeometry(sh);
}

/** Woven sarung cloth: base colour + darker hem band + accent stripes. */
function sarungTex(key: string, base: string, accent: string): THREE.CanvasTexture {
  return ctex(key, 256, 512, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 512);
    // Subtle vertical weave.
    for (let x = 0; x < 256; x += 8) {
      g.fillStyle = "rgba(0,0,0,0.03)";
      g.fillRect(x, 0, 2, 512);
    }
    // Accent stripes above the hem + thin stripe near the top.
    g.fillStyle = accent;
    g.fillRect(0, 400, 256, 10);
    g.fillRect(0, 424, 256, 5);
    g.fillRect(0, 36, 256, 5);
    // Darker hem band.
    g.fillStyle = "rgba(0,0,0,0.25)";
    g.fillRect(0, 462, 256, 50);
  });
}

/** The kotak's faded label — DELIBERATELY UNREADABLE (season mystery):
 *  aged paper + stains + three wavy faded strokes. No glyphs at all, so
 *  it cannot accidentally read as words in stills (breakdown
 *  hazardWatchlist: if the label reads, blur/fade it — here there is
 *  nothing to read). */
function fadedLabelTex(key: string): THREE.CanvasTexture {
  return ctex(key, 256, 160, (g) => {
    g.fillStyle = "#b8a888";
    g.fillRect(0, 0, 256, 160);
    // Age stains.
    g.fillStyle = "rgba(90,70,45,0.18)";
    g.beginPath();
    g.ellipse(60, 40, 42, 26, 0.4, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(200, 120, 52, 30, -0.3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(70,55,35,0.12)";
    g.fillRect(0, 0, 256, 12);
    g.fillRect(0, 148, 256, 12);
    // Three wavy "handwriting" strokes, faded to near-illegibility.
    g.strokeStyle = "rgba(90,75,55,0.45)";
    g.lineWidth = 5;
    g.lineCap = "round";
    for (const y0 of [52, 84, 116]) {
      g.beginPath();
      g.moveTo(28, y0);
      g.bezierCurveTo(80, y0 - 9, 120, y0 + 9, 170, y0 - 3);
      g.bezierCurveTo(200, y0 - 7, 220, y0 + 4, 232, y0);
      g.stroke();
    }
    // Torn bottom-right corner (a fold, not a glyph).
    g.fillStyle = "rgba(240,232,210,0.5)";
    g.beginPath();
    g.moveTo(256, 128);
    g.lineTo(228, 160);
    g.lineTo(256, 160);
    g.closePath();
    g.fill();
  });
}

/** Buku doa cover: green cloth, gold double border, gold serif title. */
function doaCoverTex(key: string): THREE.CanvasTexture {
  return ctex(key, 256, 352, (g) => {
    g.fillStyle = "#285741";
    g.fillRect(0, 0, 256, 352);
    // Cloth weave.
    for (let y = 0; y < 352; y += 6) {
      g.fillStyle = "rgba(255,255,255,0.02)";
      g.fillRect(0, y, 256, 2);
    }
    // Gold double border.
    g.strokeStyle = "#c9a227";
    g.lineWidth = 6;
    g.strokeRect(12, 12, 232, 328);
    g.lineWidth = 2;
    g.strokeRect(24, 24, 208, 304);
    // Title + subtitle + ornament.
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#e8c95a";
    g.font = "900 40px Georgia, 'Times New Roman', serif";
    g.fillText("DOA RAJAB", 128, 150, 190);
    g.font = "700 22px Georgia, 'Times New Roman', serif";
    g.fillStyle = "#d8b84a";
    g.fillText("DOA HARIAN", 128, 198, 190);
    g.fillStyle = "#c9a227";
    for (const dx of [-28, 0, 28]) {
      g.save();
      g.translate(128 + dx, 258);
      g.rotate(Math.PI / 4);
      g.fillRect(-6, -6, 12, 12);
      g.restore();
    }
  });
}

// ---------------------------------------------------------------------------
// HERO PROP REGISTRY — one definition per prop (L102 / [PROP_CONFLICT]).
// heightM/widthM are the REAL built sizes (see the builders below).
// NOTE on naming: the task brief names the jadwal prop
// `papan_jadwal_ronda`; breakdown.ts calls the same prop `jadwal_ronda`
// in its heroProps/propTimelines. The defineHeroProp id + group name
// here follow the brief (`papan_jadwal_ronda`); qa_prop_readability's
// substring fallback (`o.name.includes(id)`) still finds this group
// for a `jadwal_ronda` lookup, so both names resolve.
// ---------------------------------------------------------------------------
function registerHeroProps(): void {
  defineHeroProp("kertas_ritual_rajab", {
    kind: "paper",
    shape: "handwritten poster_kertas sheet, taped + pinned on the board",
    colorHex: "#f5efdc",
    heightM: 0.85, // S1 FIX: was 0.72 — taller/narrower so the S1 macro fits both papers
    widthM: 0.45, // S1 FIX: was 0.58
  });
  defineHeroProp("papan_pos_ronda", {
    kind: "board",
    shape: "two-post wooden notice board with cap roof, faces west",
    colorHex: "#8a6a45",
    heightM: 2.2,
    widthM: 2.0,
  });
  defineHeroProp("papan_jadwal_ronda", {
    kind: "paper",
    shape: "handwritten poster_kertas jadwal sheet, same hand as the kertas, pinned 0.6 m north of it",
    colorHex: "#f5efdc",
    heightM: 0.75, // S1 FIX: was 0.6
    widthM: 0.35, // S1 FIX: was 0.42
  });
  defineHeroProp("spidol_pos_ronda", {
    kind: "prop",
    shape: "black marker, cap off, hanging on a string from the board",
    colorHex: "#1a1a1a",
    heightM: 0.2,
    widthM: 0.04,
  });
  defineHeroProp("buku_doa_rajab", {
    kind: "book",
    shape: "small pocket doa book, green cover, gold title, lying on the ronda table",
    colorHex: "#285741",
    heightM: 0.22,
    widthM: 0.16,
  });
  defineHeroProp("kotak_loteng_musala", {
    kind: "prop",
    shape: "locked dusty wooden chest, rusty padlock, faded unreadable label",
    colorHex: "#674d31",
    heightM: 0.4,
    widthM: 0.55,
  });
  defineHeroProp("jemuran_sarung_panjang", {
    kind: "prop",
    shape: "long sarong clothesline, five sarungs on bamboo poles",
    colorHex: "#3c6b66",
    heightM: 1.9,
    widthM: 3.0,
  });
  defineHeroProp("rak_sandal_santri", {
    kind: "prop",
    shape: "three-shelf wooden sandal rack, sandals in rows",
    colorHex: "#674d31",
    heightM: 1.15,
    widthM: 1.16,
  });
  defineHeroProp("pos_jaga_penjaga", {
    kind: "structure",
    shape: "open timber shelter roof over the board + ronda table, hanging kentongan",
    colorHex: "#6d4c32",
    heightM: 2.44,
    widthM: 3.8,
  });
}

// ===========================================================================
// STREET LOCATION — buildPakRtProps(root)
// ===========================================================================
export function buildPakRtProps(root: THREE.Group): void {
  registerHeroProps();
  const woodBoard = makeToonMat("#8a6a45");
  const woodDark = makeToonMat("#6b4c32");
  const woodPost = makeToonMat("#7c5438");
  const ironDark = makeToonMat("#2b2b2b");

  // =========================================================================
  // 1. PAPAN POS RONDA + KERTAS + JADWAL + SPIDOL
  //    Board [4.0, 0, -21.0], faces WEST (west face x = 3.975; every paper
  //    plane sits 0.015 m proud of it at x = 3.96, rotation.y = -PI/2).
  //    Panel 2.0 m wide, shifted 0.2 m north inside the group so both
  //    papers sit with margin (jadwal north edge -21.91 vs panel edge
  //    -22.2; kertas south edge -20.71 vs panel edge -20.2).
  // =========================================================================
  const papan = new THREE.Group();
  papan.name = "papan_pos_ronda";
  papan.position.set(4.0, 0, -21.0);
  // Posts (behind the panel, east side) + panel + rails + cap roof.
  papan.add(box(0.09, 2.2, 0.09, woodPost, 0.03, 1.1, -1.15));
  papan.add(box(0.09, 2.2, 0.09, woodPost, 0.03, 1.1, 0.75));
  papan.add(box(0.05, 1.9, 2.0, woodBoard, 0, 1.2, -0.2));
  papan.add(box(0.05, 0.1, 2.0, woodDark, 0, 0.28, -0.2));
  papan.add(box(0.05, 0.1, 2.0, woodDark, 0, 2.12, -0.2));
  const capRoof = box(0.55, 0.05, 2.15, woodDark, 0, 2.22, -0.2);
  capRoof.rotation.z = 0.1;
  papan.add(capRoof);

  // Kertas "RITUAL RAJAB???" — the hook, the SAME paper as episode 1
  // (identical canvas content + ctex key: continuity by construction).
  // 0.45 x 0.85 m, centre y 1.6 (S1 FIX: was 0.58 x 0.72 m — taller/
  // narrower so the S1 macro fits both papers; canvas 720x1360
  // matches the plane aspect exactly). 720x1360 px on 0.45 m => title
  // glyphs ~0.05 m tall: readable in the S1 macro AND the S2 medium.
  const kertasTex = handwrittenPaperTex(
    "rajab_kertas_ritual",
    720,
    1360,
    "RITUAL RAJAB???",
    [
      "1. PUASA 10 HARI",
      "2. SALAT 12 RAKAAT",
      "3. KURMA 7 BIJI TENGAH MALAM",
      "4. DILARANG POTONG KUKU",
    ],
    { titleSize: 82, bodySize: 46 },
  );
  // Group-named (qa_prop_readability only recognises THREE.Group).
  const kertasGroup = new THREE.Group();
  kertasGroup.name = "kertas_ritual_rajab";
  kertasGroup.position.set(-0.04, 1.6, 0);
  kertasGroup.rotation.y = -Math.PI / 2;
  const kertas = textPlane(kertasTex, 0.45, 0.85);
  kertasGroup.add(kertas);
  papan.add(kertasGroup);
  pin(-0.055, 1.93, -0.24, papan);
  pin(-0.055, 1.93, 0.24, papan);

  // Jadwal ronda — SAME handwriting as the kertas (clue 1), 0.35 x 0.75 m,
  // centre y 1.6, 0.6 m north of the kertas (z -21.6 world; S1 FIX: was
  // 0.42 x 0.6 m at 0.7 m / z -21.7; canvas 672x1440 matches the plane).
  const jadwalTex = handwrittenPaperTex(
    "rajab_jadwal_ronda",
    672,
    1440,
    "JADWAL RONDA",
    [
      "SENIN — PAK RT",
      "SELASA — PAK DARTO",
      "RABU — PAK USTADZ",
      "KAMIS — BU RT",
      "JUMAT — PAK RT",
    ],
    { titleSize: 80, bodySize: 49, ruled: true },
  );
  const jadwalGroup = new THREE.Group();
  jadwalGroup.name = "papan_jadwal_ronda";
  jadwalGroup.position.set(-0.04, 1.6, -0.6);
  jadwalGroup.rotation.y = -Math.PI / 2;
  const jadwal = textPlane(jadwalTex, 0.35, 0.75);
  jadwalGroup.add(jadwal);
  papan.add(jadwalGroup);
  pin(-0.055, 1.87, -0.78, papan);
  pin(-0.055, 1.87, -0.42, papan);

  // Spidol pos ronda — hangs on a string from a nail on the board's west
  // face, 0.8 m proud of the face at [3.2, 1.2, -20.5] world. Cap is OFF
  // (exposed felt tip) — the same marker that wrote the kertas.
  const spidol = new THREE.Group();
  spidol.name = "spidol_pos_ronda";
  spidol.position.set(3.2, 1.2, -20.5);
  spidol.add(strut([0.76, 0.5, 0], [0, 0.09, 0], 0.004, ironDark));
  const markerBody = cyl(0.016, 0.016, 0.13, makeToonMat("#1a1a1a"), 0, 0, 0, 8);
  spidol.add(markerBody);
  const markerTip = cyl(0.014, 0.004, 0.035, makeToonMat("#232a4a"), 0, -0.08, 0, 8);
  spidol.add(markerTip);
  const markerBand = cyl(0.017, 0.017, 0.02, makeToonMat("#9c382c"), 0, 0.05, 0, 8);
  spidol.add(markerBand);
  root.add(spidol);
  // Nail the string hangs from (on the board face, above the kertas edge).
  const nail = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), ironDark);
  nail.position.set(-0.04, 1.7, 0.5); // local to papan group (world 3.96, 1.7, -20.5)
  papan.add(nail);
  root.add(papan);

  // =========================================================================
  // 2. KERTAS DI MEJA RONDA (flashback staging, S7) + BUKU DOA (S9)
  //    The SAME paper, second staging: lying flat on the meja ronda top
  //    (world.ts builds the table, top y 0.80) while Pak RT sleep-writes
  //    on it — the S7 macro subject. Same content as the board kertas but
  //    its OWN 1024x1280 texture (ctex key rajab_kertas_ritual_meja) at
  //    the old 0.58 x 0.72 m plane — the board texture went tall/narrow
  //    in the S1 fix and would distort here.
  //    Group name is suffixed so it never collides with the board
  //    instance; kindFromName() has no pattern for it, so the gate
  //    never flags it [PROP_UNREGISTERED].
  // =========================================================================
  const kertasMejaTex = handwrittenPaperTex(
    "rajab_kertas_ritual_meja",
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
  const kertasMeja = new THREE.Group();
  kertasMeja.name = "kertas_ritual_rajab_meja";
  kertasMeja.position.set(3.5, 0.8, -19.35);
  kertasMeja.rotation.y = 0.5 - Math.PI / 2; // S7 FIX (Fase 2, 2026-12-09, pre-viz f570): was 0.5 — text read ~90° sideways in the S7 macro (S7 camera looks east, so the title must point east); now the title reads horizontally in the macro
  const kertasFlat = textPlane(kertasMejaTex, 0.58, 0.72);
  kertasFlat.rotation.x = -Math.PI / 2; // face up; title reads from the west
  kertasFlat.position.y = 0.004;
  kertasMeja.add(kertasFlat);
  root.add(kertasMeja);

  // Buku doa kecil — pocket book lying on the table's south-east corner,
  // cover up (S9: Pak RT finds it on the meja ronda and holds it up;
  // once picked up it is a 2D-welded HeldProp in toon.ts, L019).
  const buku = new THREE.Group();
  buku.name = "buku_doa_rajab";
  buku.position.set(3.8, 0.8, -18.98);
  buku.rotation.y = -0.5;
  buku.add(box(0.16, 0.012, 0.22, makeToonMat("#1e4d33"), 0, 0.006, 0)); // bottom cover
  buku.add(box(0.15, 0.018, 0.21, makeToonMat("#f5efdc"), 0, 0.021, 0)); // pages
  const coverTex = doaCoverTex("ep2_buku_doa_cover");
  const cover = textPlane(coverTex, 0.16, 0.22);
  cover.rotation.x = -Math.PI / 2;
  cover.position.y = 0.031;
  buku.add(cover);
  root.add(buku);

  // =========================================================================
  // 3. JEMURAN SARUNG PANJANG (sig_jemuran_sarung_panjang)
  //    [4.6, 0, -14.0], east shoulder, span 3.0 m along the street.
  //    Bamboo poles + rope + 5 sarungs (tapered panels, woven-stripe
  //    canvas, wooden clothespins). Reads in the S3/S8 wides. Faces
  //    west toward the road cameras.
  // =========================================================================
  const jemuran = new THREE.Group();
  jemuran.name = "jemuran_sarung_panjang";
  jemuran.position.set(4.6, 0, -14.0);
  const jemuranSig = new THREE.Group();
  jemuranSig.name = "sig_jemuran_sarung_panjang";
  jemuran.add(jemuranSig);
  const bambooMat = makeToonMat("#8f7848");
  const ropeMat = makeToonMat("#2a2628");
  const pinMat = makeToonMat("#a67e4c");
  for (const pz of [-1.5, 1.5] as const) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.9, 8), bambooMat);
    pole.position.set(0, 0.95, pz);
    pole.castShadow = true;
    jemuranSig.add(pole);
  }
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 3.0, 6), ropeMat);
  rope.rotation.x = Math.PI / 2;
  rope.position.y = 1.78;
  jemuranSig.add(rope);
  const sarungCols: Array<[string, string]> = [
    ["#3c6b66", "#d9cdb5"], // hijau + krem stripe
    ["#2e4a6b", "#e8c95a"], // biru + gold stripe
    ["#674d31", "#c9b458"], // coklat + kuning stripe
    ["#7a3b3b", "#e0d8c8"], // marun + krem stripe
    ["#d9cdb5", "#3c6b66"], // krem + hijau stripe
  ];
  sarungCols.forEach(([base, accent], i) => {
    const z = -1.2 + i * 0.6;
    const h = 0.88 + (i % 3) * 0.06;
    const tex = sarungTex(`ep2_sarung_${i}`, base, accent);
    const cloth = new THREE.Mesh(
      sarongGeo(0.5, h),
      new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide }),
    );
    cloth.position.set(0, 1.78, z);
    cloth.rotation.y = -Math.PI / 2; // faces west (road)
    cloth.castShadow = true;
    jemuranSig.add(cloth);
    // Two wooden clothespins gripping the rope.
    for (const px of [-0.11, 0.11] as const) {
      const pinMesh = box(0.022, 0.065, 0.024, pinMat, 0, 1.79, z + px);
      jemuranSig.add(pinMesh);
    }
  });
  root.add(jemuran);

  // =========================================================================
  // 4. POS JAGA PENJAGA (sig_pos_jaga_penjaga)
  //    Open timber shelter roof over the board + ronda table — a roof
  //    STRUCTURE, not a clearance-checked prop (breakdown: it CONTAINS
  //    the board + table, so [CLEARANCE] cannot express it). Four posts
  //    (clear of the table radius, clear of every S1/S2/S5 camera ray),
  //    a slightly sloped slab, cross beams, ridge beam, and a bamboo
  //    kentongan hanging under the roof behind the board. No second
  //    signboard: the papan_pos_ronda IS this post's sign. Filmed in
  //    S1/S2/S5-S7.
  // =========================================================================
  const posJaga = new THREE.Group();
  posJaga.name = "pos_jaga_penjaga";
  const posJagaSig = new THREE.Group();
  posJagaSig.name = "sig_pos_jaga_penjaga";
  posJaga.add(posJagaSig);
  const shelterWood = makeToonMat("#6d4c32");
  const shelterRoof = makeToonMat("#a85f42");
  for (const [px, pz] of [[2.85, -22.3], [4.6, -22.3], [2.85, -18.9], [4.6, -18.9]] as const) {
    posJagaSig.add(box(0.09, 2.34, 0.09, shelterWood, px, 1.17, pz));
  }
  // Cross beams (post tops -> roof) at both ends of the shelter.
  posJagaSig.add(box(1.9, 0.08, 0.08, shelterWood, 3.75, 2.32, -22.3));
  posJagaSig.add(box(1.9, 0.08, 0.08, shelterWood, 3.75, 2.32, -18.9));
  // Sloped slab (high east, low west) + ridge beam.
  const slab = box(2.1, 0.06, 3.8, shelterRoof, 3.75, 2.38, -20.6);
  slab.rotation.z = 0.02;
  posJagaSig.add(slab);
  posJagaSig.add(box(0.08, 0.08, 3.8, shelterWood, 3.75, 2.44, -20.6));
  // Kentongan: bamboo slit-drum hanging by two strings under the roof,
  // behind (east of) the board panel — dressing for the S3 wide, never
  // in front of a paper.
  const kentongan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.5, 10),
    makeToonMat("#8a6a45"),
  );
  kentongan.rotation.x = Math.PI / 2;
  kentongan.position.set(4.25, 2.08, -22.0);
  kentongan.castShadow = true;
  posJagaSig.add(kentongan);
  posJagaSig.add(box(0.02, 0.03, 0.34, ironDark, 4.16, 2.08, -22.0)); // slit
  posJagaSig.add(strut([4.25, 2.36, -22.15], [4.25, 2.17, -22.15], 0.004, ironDark));
  posJagaSig.add(strut([4.25, 2.36, -21.85], [4.25, 2.17, -21.85], 0.004, ironDark));
  root.add(posJaga);
}

// ===========================================================================
// MUSALA INTERIOR — buildPakRtMusalaProps(interiorRoot)
// LOCAL coordinates (a different group from the street root — world.ts
// adds this to the per-shot .visible interior group, never co-visible
// with the street, L090). Loft floor y 2.4; prayer-hall floor y 0.
// ===========================================================================
export function buildPakRtMusalaProps(interiorRoot: THREE.Group): void {
  registerHeroProps();
  const woodRack = makeToonMat("#674d31");
  const woodDark = makeToonMat("#4a3524");
  const ironRust = makeToonMat("#4a3a30");

  // =========================================================================
  // 5. RAK SANDAL SANTRI (sig_rak_sandal_santri)
  //    Local [2.5, 0, 1.5], near the musala entrance. Three shelves run
  //    along z; sandals point west (toes toward the room) so they read
  //    from the S14/S15 interior cameras. Every sandal has a flat sole
  //    AND a contrasting strap ([L-MUS-018]: a sandal without straps is
  //    a flat plate, not a sandal).
  // =========================================================================
  const rak = new THREE.Group();
  rak.name = "rak_sandal_santri";
  rak.position.set(2.5, 0, 1.5);
  const rakSig = new THREE.Group();
  rakSig.name = "sig_rak_sandal_santri";
  rak.add(rakSig);
  for (const pz of [-0.58, 0.58] as const) {
    rakSig.add(box(0.06, 1.15, 0.06, woodRack, 0, 0.575, pz));
  }
  for (const sy of [0.25, 0.6, 0.95] as const) {
    rakSig.add(box(0.32, 0.04, 1.16, woodRack, 0, sy, 0));
  }
  const sandalCols = ["#3c6b66", "#b85224", "#2e4a6b", "#7a3b3b", "#c9b458", "#4d7a45"];
  const strapCols = ["#e0d8c8", "#2b2b2b", "#e0d8c8", "#e8c95a", "#2b2b2b", "#e0d8c8"];
  let sandalIdx = 0;
  // Two pairs per shelf (z -0.3 / +0.3), two sandals per pair.
  for (const sy of [0.27, 0.62, 0.97] as const) {
    for (const pz of [-0.3, 0.3] as const) {
      for (const dz of [-0.12, 0.12] as const) {
        const soleMat = makeToonMat(sandalCols[sandalIdx % sandalCols.length]);
        const strapMat = makeToonMat(strapCols[sandalIdx % strapCols.length]);
        const sole = box(0.26, 0.02, 0.09, soleMat, 0, sy + 0.01, pz + dz);
        rakSig.add(sole);
        // Cross strap over the front third (contrasting colour — the
        // strap must read against the sole, L-MUS-018).
        const strap = box(0.05, 0.012, 0.09, strapMat, -0.06, sy + 0.026, pz + dz);
        rakSig.add(strap);
        sandalIdx++;
      }
    }
  }
  // One pair on the floor in front of the rack (west side).
  for (const dz of [-0.12, 0.12] as const) {
    const soleMat = makeToonMat("#3c6b66");
    rakSig.add(box(0.26, 0.02, 0.09, soleMat, -0.35, 0.01, dz));
    rakSig.add(box(0.05, 0.012, 0.09, makeToonMat("#e0d8c8"), -0.41, 0.026, dz));
  }
  interiorRoot.add(rak);

  // =========================================================================
  // 6. KOTAK LOTENG MUSALA (season mystery)
  //    Local [0, 2.6, -3.0] — body bottom sits on the loft floor y 2.4,
  //    total height 0.40 (body 0.34 + lid 0.06). Front (+z local) faces
  //    the S16/S17 look-up cameras: rusty padlock + hasp at centre,
  //    faded UNREADABLE label to the right, iron bands, plank grooves,
  //    dust on the lid. Contents (letter + old checklist) are NOT
  //    shown and NOT revealed until the start of Ramadan.
  // =========================================================================
  const kotak = new THREE.Group();
  kotak.name = "kotak_loteng_musala";
  kotak.position.set(0, 2.6, -3.0);
  const chestWood = makeToonMat("#674d31");
  const lidWood = makeToonMat("#5d4128");
  const rustMat = makeToonMat("#7a5230");
  const rustDark = makeToonMat("#5d3d26");
  // Body + lid.
  kotak.add(box(0.55, 0.34, 0.4, chestWood, 0, -0.03, 0));
  kotak.add(box(0.57, 0.06, 0.42, lidWood, 0, 0.17, 0));
  // Plank grooves on the front face (run behind the hardware).
  for (const gy of [-0.14, -0.02, 0.1] as const) {
    kotak.add(box(0.55, 0.012, 0.006, woodDark, 0, gy, 0.203));
  }
  // Iron bands (front + top straps).
  for (const bx of [-0.18, 0.18] as const) {
    kotak.add(box(0.05, 0.4, 0.015, ironRust, bx, 0, 0.205));
    kotak.add(box(0.05, 0.015, 0.42, ironRust, bx, 0.205, 0));
  }
  // Hasp + rusty padlock (centre front).
  kotak.add(box(0.08, 0.12, 0.015, ironRust, 0, 0.05, 0.21));
  const lockBody = box(0.09, 0.11, 0.035, rustMat, 0, -0.02, 0.23);
  kotak.add(lockBody);
  kotak.add(box(0.03, 0.04, 0.005, rustDark, -0.02, 0.0, 0.249)); // rust patch
  kotak.add(box(0.025, 0.03, 0.005, rustDark, 0.025, -0.04, 0.249)); // rust patch
  const shackle = new THREE.Mesh(
    new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI),
    rustMat,
  );
  shackle.position.set(0, 0.055, 0.23);
  shackle.castShadow = true;
  kotak.add(shackle);
  // Faded label — wavy strokes, no glyphs (see fadedLabelTex).
  const labelTex = fadedLabelTex("ep2_kotak_label_pudar");
  const label = textPlane(labelTex, 0.2, 0.12);
  label.position.set(0.15, -0.12, 0.208);
  kotak.add(label);
  // Dust on the lid (thin translucent dusty plane, face up).
  const dust = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.4),
    new THREE.MeshBasicMaterial({
      color: "#a89a7c",
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
    }),
  );
  dust.rotation.x = -Math.PI / 2;
  dust.position.set(0, 0.202, 0);
  dust.layers.set(NOINK);
  kotak.add(dust);
  interiorRoot.add(kotak);
}
