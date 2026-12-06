// Lab Suara Cutaway Rig — "LAB SUARA" (v3.3, edu-redesign spec).
// Visualises mondegreen + phonemic restoration as REAL OBJECTS on a
// wooden warung table in a warm dark room:
//   Block 1 (S14, MONDEGREEN): 3 giant word cards UDUK / DUDUK / WUDHU;
//     sound-wave rings travel from an old telephone horn to the cards and
//     the DUDUK card lights up (the WRONG word — the ear guessed it).
//   Block 2 (S16, PHONEMIC RESTORATION): a wave ribbon with ONE gap (the
//     missing phoneme); a hand places the letter tile "U" into the gap —
//     the brain patches the missing sound.
//   Block 3 (S18, WARREN 1970): a bar graph "YANG DIUCAPKAN: UDUK"
//     (short) vs "YANG DIDENGAR: DUDUK" (2x taller); the bars change
//     height between frames. Caption: "Warren 1970 · Science 167:392–393".
// No brain, no belt text, no Diderot rig, no small wooden plaques
// (L152–L156). Only 2 floating title labels (MONDEGREEN, OTAK MENAMBAL
// SUARA HILANG); every other text is a physical object on the table
// (word cards, bar captions, Warren card) — same pattern as Diderot's
// price tags + research card.
// Follows the createDiderotChainRig pattern: grounded plinth, open-front
// diorama, animated mechanism via `update(t)`.
//
// Chamber z=140 (CUTAWAY_ORIGIN in breakdown.ts). Backdrop = blue-night
// gradient panel + stars + warm hanging lamp (never a void). Slice
// framing: each cutaway shot looks at its block's centre (~1.5 m up,
// ~4.5 m out, fov 48) — the table + backdrop fill the frame, the
// chamber edges never show (L043).
import * as THREE from "three";
import { NOINK } from "./ink";
import { ctex } from "./paint";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";
import { signBoardTex } from "./textures";

function makeLabel(
  key: string,
  lines: string[],
  style: "poster_kertas" | "papan_kayu_cat" | "neon_box",
  w: number,
  h: number,
  opts: { bg?: string; accentBg?: string; textCol?: string; fontSize?: number } = {},
): THREE.Mesh {
  // NOTE: `papan_kayu_cat` in signBoardTex draws its text from `accentCol`,
  // NOT `textCol` (textCol is ignored by every style). Forward textCol as
  // accentCol so a dark textCol on a light bg actually renders dark —
  // without this the word cards came out cream-on-cream (white-on-white
  // emboss, unreadable at phone size; stills f1194/f1431).
  const tex = signBoardTex(key, lines, {
    w: 512,
    h: Math.round(512 * (h / w)),
    style,
    bg: opts.bg ?? "#20242c",
    accentBg: opts.accentBg ?? "#d9a24e",
    accentCol: opts.textCol ?? "#f2e7ce",
    textCol: opts.textCol ?? "#f4ead2",
    fontSize: opts.fontSize ?? 50,
  });
  tex.repeat.x = 1; // L060: drawn normally, never flipped
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true }),
  );
  m.layers.set(NOINK);
  return m;
}

/** Letter tile: a small physical tile with one letter (signBoardTex directly,
 * NOT makeLabel — it is 0.3 m wide, a diegetic object like Diderot's price tags). */
function makeLetterTile(key: string, letter: string): THREE.Mesh {
  // Same papan_kayu_cat accentCol quirk as makeLabel (see above): the tile
  // face needs an explicit dark accentCol or the letter renders cream-on-cream.
  const tex = signBoardTex(`${key}_tile`, [letter], {
    w: 256, h: 256, style: "papan_kayu_cat", bg: "#f2e7ce", accentBg: "#c96a2e", accentCol: "#231c16", textCol: "#231c16", fontSize: 120,
  });
  tex.repeat.x = 1;
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.3, 0.04),
    new THREE.MeshStandardMaterial({ color: "#f2e7ce", roughness: 0.8 }),
  );
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.28, 0.28),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  face.position.z = 0.025;
  face.layers.set(NOINK);
  m.add(face);
  return m;
}

/** Old telephone horn (the sound source): brass horn + stand, facing right toward the cards. */
function makeTelephoneHorn(key: string): THREE.Group {
  const g = new THREE.Group();
  const brassMat = new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.35, metalness: 0.6 });
  const darkMat = new THREE.MeshStandardMaterial({ color: "#2c2c30", roughness: 0.6, metalness: 0.3 });
  // Horn cone (flares to the right, toward the cards).
  const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 16, 1, true), brassMat);
  horn.rotation.z = -Math.PI / 2;
  horn.position.set(0.1, 0.12, 0);
  const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10), darkMat);
  mouth.rotation.z = Math.PI / 2;
  mouth.position.set(-0.08, 0.12, 0);
  // Stand: small post + round base.
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8), darkMat);
  post.position.set(-0.02, 0.02, 0);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.03, 12), darkMat);
  base.position.set(-0.02, -0.06, 0);
  g.add(horn, mouth, post, base);
  g.name = key;
  return g;
}

/** Simple 2D-style hand (palm + fingers, flat) that holds the "U" tile. */
function makePlacingHand(key: string): THREE.Group {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: "#c98a5e", roughness: 0.75 });
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.05), skinMat);
  palm.position.y = 0.1;
  const thumb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.05), skinMat);
  thumb.position.set(-0.1, 0.08, 0);
  thumb.rotation.z = 0.5;
  g.add(palm, thumb);
  for (let i = 0; i < 4; i++) {
    const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 6), skinMat);
    finger.position.set(-0.06 + i * 0.04, -0.02, 0);
    finger.rotation.x = 0.4; // curled under the tile
    g.add(finger);
  }
  g.name = key;
  return g;
}

export function createLabSuaraRig(opts: { key: string }): {
  group: THREE.Group;
  update: (t: number) => void;
} {
  const { key } = opts;
  const group = new THREE.Group();

  const teakMat = makePBRMat({ key: `lab_tk_${key}`, color: "#4a3423", roughness: 0.78 });
  const tableMat = makePBRMat({ key: `lab_tb_${key}`, color: "#6a4a2e", roughness: 0.82 });
  const cableMat = new THREE.MeshStandardMaterial({ color: "#1d2229", roughness: 0.8 });

  // Grounded plinth (diorama base, ZERO floating) + wooden warung table.
  const plinth = new THREE.Mesh(boxGeo(V(-1.85, 0, -0.6), V(1.85, 0.14, 0.6), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = true;
  group.add(plinth);
  const tableTop = new THREE.Mesh(boxGeo(V(-1.7, 0.72, -0.45), V(1.7, 0.78, 0.45), 0, true), tableMat);
  tableTop.castShadow = tableTop.receiveShadow = true;
  group.add(tableTop);
  for (const [lx, lz] of [[-1.6, -0.35], [-1.6, 0.35], [1.6, -0.35], [1.6, 0.35]] as Array<[number, number]>) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.58, 0.08), tableMat);
    leg.position.set(lx, 0.43, lz);
    group.add(leg);
  }

  // Blue-night backdrop panel (never a void): gradient + stars.
  const skyTex = ctex(`lab_sky_${key}`, 512, 512, (g) => {
    const grad = g.createLinearGradient(0, 512, 0, 0);
    grad.addColorStop(0, "#0d1e33");
    grad.addColorStop(0.55, "#274a6b");
    grad.addColorStop(0.85, "#e8a34e");
    grad.addColorStop(1, "#e8a34e");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(255,255,255,0.9)";
    for (let i = 0; i < 30; i++) {
      const sx = ((i * 97) % 512) + 4;
      const sy = ((i * 61) % 220) + 8;
      g.fillRect(sx, sy, 2.5, 2.5);
    }
  });
  const skyBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 2.9),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  skyBackdrop.position.set(0, 1.85, -0.5);
  skyBackdrop.layers.set(NOINK);
  group.add(skyBackdrop);

  // Warm hanging lamp (sways gently) + one strand of warm string lights.
  const lampGroup = new THREE.Group();
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.7, 6), cableMat);
  lampCord.position.y = 0.35;
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.14, 16, 1, true),
    new THREE.MeshStandardMaterial({ color: "#3a2e22", roughness: 0.6, side: THREE.DoubleSide }),
  );
  lampShade.position.y = 0;
  const lampBulbMat = new THREE.MeshStandardMaterial({
    color: "#ffb454", emissive: "#ffb454", emissiveIntensity: 1.8, roughness: 0.4,
  });
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), lampBulbMat);
  lampBulb.position.y = -0.06;
  lampGroup.add(lampCord, lampShade, lampBulb);
  // Lamp hangs over the RIGHT end of the table (x=1.0), clear of the
  // "OTAK MENAMBAL" title (board x -0.3..0.9, text to ~0.82): at x=0 the
  // shade sat inside the title's screen rect in ALL THREE cutaway shots
  // and covered "TAK M" in every still (f1058-f1470). Projected clearance
  // at x=1.0 is >= 0.06 NDC in S14/S16/S18 (lamp still in frame in all
  // three; the string lights keep the warm read in S14).
  lampGroup.position.set(1.0, 2.9, -0.15);
  group.add(lampGroup);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: "#ffb454", emissive: "#ffb454", emissiveIntensity: 1.6, roughness: 0.4,
  });
  const strandPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    strandPts.push(new THREE.Vector3(-1.7 + u * 3.4, 2.62 - 0.32 * 4 * u * (1 - u), -0.35));
  }
  const strandCurve = new THREE.CatmullRomCurve3(strandPts);
  const strandCable = new THREE.Mesh(new THREE.TubeGeometry(strandCurve, 24, 0.008, 6), cableMat);
  group.add(strandCable);
  for (let i = 0; i <= 8; i++) {
    const p = strandCurve.getPointAt(i / 8);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), bulbMat);
    bulb.position.set(p.x, p.y - 0.05, p.z);
    group.add(bulb);
  }

  // ---- Block 1 (x -1.8..-0.2): word cards + telephone horn + travelling rings ----
  const horn = makeTelephoneHorn(`lab_horn_${key}`);
  horn.position.set(-1.68, 0.86, 0.28);
  horn.rotation.y = -0.35; // horn mouth aims right, toward the cards
  group.add(horn);

  // Three giant word cards standing on the table (each >= 0.5 m wide).
  const cardDefs: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; x: number }> = [];
  const cardWords = ["UDUK", "DUDUK", "WUDHU"];
  const cardXs = [-1.5, -0.95, -0.4];
  cardWords.forEach((word, i) => {
    const card = makeLabel(`lab_card_${word.toLowerCase()}_${key}`, [word], "papan_kayu_cat", 0.5, 0.4, {
      bg: "#f2e7ce", accentBg: "#c96a2e", textCol: "#231c16", fontSize: 64,
    });
    card.position.set(cardXs[i], 1.0, 0.05);
    // Small easel foot so the card stands on the table (grounded, not floating).
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.12), teakMat);
    foot.position.set(cardXs[i], 0.795, 0.05);
    group.add(foot);
    const mat = card.material as THREE.MeshBasicMaterial;
    cardDefs.push({ mesh: card, mat, x: cardXs[i] });
    group.add(card);
  });
  // The DUDUK card (the WRONG guess) gets its own warm-glow material for the light-up.
  const dudukGlowMat = new THREE.MeshStandardMaterial({
    color: "#ffb454", emissive: "#ffb454", emissiveIntensity: 0, roughness: 0.5, transparent: true, opacity: 0,
  });
  const dudukGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.44), dudukGlowMat);
  dudukGlow.position.set(-0.95, 1.0, 0.06);
  group.add(dudukGlow);

  // Sound-wave rings travel horn -> cards along a curve (the mechanism).
  const ringCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.55, 1.0, 0.28),
    new THREE.Vector3(-1.3, 1.12, 0.2),
    new THREE.Vector3(-0.95, 1.05, 0.1),
  ]);
  const ringMat = new THREE.MeshBasicMaterial({
    color: "#ffd28a", transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false,
  });
  const rings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 24), ringMat.clone());
    ring.rotation.y = Math.PI / 2; // ring plane faces along the travel direction
    group.add(ring);
    rings.push(ring);
  }

  // ---- Block 2 (x -0.1..0.7): wave ribbon with ONE gap + hand placing the "U" tile ----
  const ribbonHumps: THREE.Mesh[] = [];
  const ribbonMat = new THREE.MeshStandardMaterial({ color: "#7fb2e5", roughness: 0.5, emissive: "#2e5a8a", emissiveIntensity: 0.4 });
  // 12 humps along a sine wave; hump #6 is MISSING (the gap — the missing phoneme).
  for (let i = 0; i < 12; i++) {
    if (i === 6) continue; // the gap
    const u = i / 11;
    const x = -0.05 + u * 0.7;
    const y = 1.15 + Math.sin(u * Math.PI * 2) * 0.12;
    const hump = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), ribbonMat);
    hump.position.set(x, y, 0.05);
    group.add(hump);
    ribbonHumps.push(hump);
  }
  // Thin base line under the ribbon (the "wave" the humps ride on).
  const ribbonBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.015), ribbonMat);
  ribbonBase.position.set(0.3, 1.08, 0.05);
  group.add(ribbonBase);

  // The hand + "U" tile: lowers into the gap, holds, rises — on a ~4 s loop.
  const handGroup = new THREE.Group();
  const hand = makePlacingHand(`lab_hand_${key}`);
  hand.position.set(0, 0.05, 0);
  const uTile = makeLetterTile(`lab_u_${key}`, "U");
  uTile.position.set(0, -0.12, 0.03);
  handGroup.add(hand, uTile);
  handGroup.position.set(0.3, 1.75, 0.05);
  group.add(handGroup);
  // Gap marker: a faint dashed outline where the tile belongs (so the gap reads even when the tile is up).
  const gapMarkMat = new THREE.MeshBasicMaterial({ color: "#ffd28a", transparent: true, opacity: 0.35, side: THREE.DoubleSide });
  const gapMark = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.3), gapMarkMat);
  gapMark.position.set(0.3, 1.15, 0.05);
  group.add(gapMark);

  // ---- Block 3 (x 0.9..1.7): bar graph UDUK vs DUDUK + Warren caption ----
  // Bars stand on the table; pivot groups at the base so scale.y grows upward.
  const barUdukMat = new THREE.MeshStandardMaterial({ color: "#2e6fb0", roughness: 0.6, emissive: "#2e6fb0", emissiveIntensity: 0.15 });
  const barDudukMat = new THREE.MeshStandardMaterial({ color: "#c96a2e", roughness: 0.6, emissive: "#c96a2e", emissiveIntensity: 0.15 });
  const mkBar = (mat: THREE.MeshStandardMaterial, x: number): { pivot: THREE.Group; mesh: THREE.Mesh } => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.78, 0.05);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1, 0.12), mat);
    mesh.position.y = 0.5; // unit height, scaled by the pivot
    pivot.add(mesh);
    group.add(pivot);
    return { pivot, mesh };
  };
  const barUduk = mkBar(barUdukMat, 1.05);
  const barDuduk = mkBar(barDudukMat, 1.5);
  // Bar captions (physical labels above the bars, >= 0.5 m wide).
  // Raised to y=2.25: at y=1.55 the captions shared the bars' x-centres
  // while the bars' front faces (z=0.11) stood IN FRONT of the caption
  // planes (z=0.05), so the tall orange DUDUK bar (top y up to 2.03)
  // occluded the middle of "YANG DIDENGAR: DUDUK" and the right tail of
  // "YANG DIUCAPKAN: UDUK" in S18 (f1431). At y=2.25 both captions clear
  // the tallest bar top (2.03) by 0.12 m in every cutaway shot.
  const capUduk = makeLabel(`lab_cap_uduk_${key}`, ["YANG DIUCAPKAN: UDUK"], "poster_kertas", 0.7, 0.2, {
    bg: "#f2e7ce", accentBg: "#2e6fb0", textCol: "#231c16", fontSize: 40,
  });
  capUduk.position.set(1.05, 2.25, 0.05);
  const capDuduk = makeLabel(`lab_cap_duduk_${key}`, ["YANG DIDENGAR: DUDUK"], "poster_kertas", 0.7, 0.2, {
    bg: "#f2e7ce", accentBg: "#c96a2e", textCol: "#231c16", fontSize: 40,
  });
  capDuduk.position.set(1.5, 2.25, 0.05);
  group.add(capUduk, capDuduk);
  // Warren caption — a physical card lying flat on the table (like Diderot's research card).
  const warrenCard = makeLabel(`lab_warren_${key}`, ["Warren 1970 · Science 167:392–393"], "poster_kertas", 0.9, 0.22, {
    bg: "#f2e7ce", accentBg: "#8a3d16", textCol: "#231c16", fontSize: 40,
  });
  warrenCard.position.set(1.28, 0.8, 0.32);
  warrenCard.rotation.x = -Math.PI / 2 + 0.12;
  group.add(warrenCard);

  // ---- Only 2 floating title labels (both big, above the frame) ----
  const titleMondegreen = makeLabel(`lab_t1_${key}`, ["MONDEGREEN"], "papan_kayu_cat", 1.2, 0.3, {
    bg: "#4a3423", accentBg: "#d9a24e", textCol: "#f2e7ce", fontSize: 50,
  });
  titleMondegreen.position.set(-0.95, 2.85, -0.3);
  const titleRestorasi = makeLabel(`lab_t2_${key}`, ["OTAK MENAMBAL", "SUARA HILANG"], "papan_kayu_cat", 1.2, 0.5, {
    bg: "#4a3423", accentBg: "#d9a24e", textCol: "#f2e7ce", fontSize: 40,
  });
  titleRestorasi.position.set(0.3, 2.8, -0.3);
  group.add(titleMondegreen, titleRestorasi);

  const smooth01 = (x: number): number => {
    const u = Math.max(0, Math.min(1, x));
    return u * u * (3 - 2 * u);
  };

  const update = (t: number): void => {
    // Block 1 — rings travel horn -> cards on a ~4 s loop; the DUDUK card
    // lights up as each ring arrives (curve travel on a non-brain target).
    rings.forEach((ring, i) => {
      const u = ((t * 0.25 + i / 3) % 1);
      ringCurve.getPointAt(u, ring.position);
      const s = 0.6 + u * 1.1;
      ring.scale.setScalar(s);
      const m = ring.material as THREE.MeshBasicMaterial;
      m.opacity = 0.95 * (1 - u);
    });
    const ringU = (t * 0.25) % 1;
    const arrive = smooth01((ringU - 0.75) / 0.2);
    dudukGlowMat.opacity = 0.45 * arrive;
    dudukGlowMat.emissiveIntensity = 1.2 * arrive;
    // Cards sway gently as the rings pass.
    cardDefs.forEach((c, i) => {
      c.mesh.rotation.z = Math.sin(t * 1.2 + i * 0.9) * 0.02;
    });
    // Block 2 — the hand lowers the "U" tile into the gap, holds, rises
    // (rotation amplitude 0.08 rad on the hand; the tile visibly travels).
    const handCycle = (t * 0.25) % 1;
    const down = smooth01(handCycle / 0.35) * (1 - smooth01((handCycle - 0.6) / 0.3));
    handGroup.position.y = 1.75 - 0.55 * down;
    handGroup.rotation.z = Math.sin(t * 1.5) * 0.08;
    gapMarkMat.opacity = 0.35 * (1 - down) + 0.05;
    // Ribbon humps pulse along the wave.
    ribbonHumps.forEach((h, i) => {
      h.scale.y = 1 + 0.25 * Math.sin(t * 2 + i * 0.55);
    });
    // Block 3 — bars change height between frames; the DUDUK bar pulses
    // taller while the UDUK bar stays short (stepped state change on the
    // bar materials + visible scale change).
    const barCycle = (t * 0.2) % 1;
    const grow = 0.5 + 0.5 * Math.sin(barCycle * Math.PI * 2);
    barUduk.pivot.scale.y = 0.5 + 0.08 * Math.sin(t * 1.4);
    barDuduk.pivot.scale.y = 1.0 + 0.25 * grow;
    barUdukMat.emissiveIntensity = 0.15 + 0.1 * Math.sin(t * 1.4);
    barDudukMat.emissiveIntensity = 0.15 + 0.45 * grow;
    // Warm hanging lamp sways gently + breathes.
    lampGroup.rotation.z = Math.sin(t * 0.8) * 0.06;
    lampBulbMat.emissiveIntensity = 1.7 + 0.2 * Math.sin(t * 1.6);
  };

  return { group, update };
}
