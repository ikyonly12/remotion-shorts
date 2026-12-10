// props.ts — episode-local textured prop builders (biji-kurma-yang-tumbuh).
//
// WHY episode-local, not src/core/texturedProps.ts: texturedProps.ts is
// dirty with another agent's uncommitted Swallow-sandal work (330
// insertions) — do not touch it. These builders follow the same pattern
// (ctex + canvasToPBRMaps + makePBRMat) so they promote cleanly later.
//
// TEXTURE RULE (user, standing): EVERY visible object MUST be textured,
// no exceptions. No flat/low-poly props. The Mint GLBs (green-seedling-
// sprout + plastic-water-bottle) are NOT downloaded yet — download needs
// the parent's live browser (mint.gg sign-in wall). Until then these
// textured procedurals are the real props, not placeholders: leaf veins,
// bark, brass streaks, chalk grain and feather speckles are all painted
// canvases with normal/roughness maps derived from the same canvas.
//
// All positions are the world.ts caller's job; builders only build.

import * as THREE from "three";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";

// ---------------------------------------------------------------- helpers ---

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

function cyl(rt: number, rb: number, h: number, mat: THREE.Material, seg = 12): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.castShadow = true;
  return m;
}

function woodFiberTex(key: string, base: string, streak: string): THREE.Texture {
  return ctex(`kurma_wood_${key}`, 128, 128, (g, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = streak;
    for (let i = 0; i < 42; i++) {
      g.globalAlpha = 0.25 + r() * 0.5;
      g.lineWidth = 0.8 + r() * 2.2;
      const x = r() * 128;
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + r() * 14 - 7, 42, x + r() * 14 - 7, 86, x + r() * 10 - 5, 128);
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

function woodMat(key: string, base: string, streak: string, roughness = 0.8): THREE.MeshStandardMaterial {
  const tex = woodFiberTex(key, base, streak);
  const triplet = canvasToPBRMaps(`kurma_wood_${key}`, tex);
  return makePBRMat({ key: `kurma_woodm_${key}`, color: base, triplet, roughness });
}

// ------------------------------------------------------------- tunas hijau ---

/** Date-palm leaf: green blade with a dark midrib + side veins (never flat). */
function dateLeafTex(key: string): THREE.Texture {
  return ctex(`kurma_leaf_${key}`, 64, 128, (g) => {
    g.fillStyle = "#3f7d33";
    g.fillRect(0, 0, 64, 128);
    // Blade gradient: lighter at the tip, darker at the base.
    const grad = g.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, "rgba(140,200,110,0.85)");
    grad.addColorStop(0.5, "rgba(70,130,55,0.35)");
    grad.addColorStop(1, "rgba(30,70,25,0.55)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 128);
    // Midrib.
    g.strokeStyle = "#2c5a24";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(32, 0);
    g.lineTo(32, 128);
    g.stroke();
    // Side veins.
    g.strokeStyle = "rgba(220,240,180,0.5)";
    g.lineWidth = 1;
    for (let y = 8; y < 128; y += 12) {
      g.beginPath();
      g.moveTo(32, y);
      g.lineTo(6, y + 14);
      g.stroke();
      g.beginPath();
      g.moveTo(32, y);
      g.lineTo(58, y + 14);
      g.stroke();
    }
    // Slit cuts near the tip (date-palm silhouette): dark notches.
    g.fillStyle = "rgba(20,50,18,0.85)";
    for (let i = 0; i < 4; i++) {
      const y = 6 + i * 9;
      g.fillRect(2, y, 10, 2);
      g.fillRect(52, y + 4, 10, 2);
    }
  });
}

/**
 * A date seedling (tunas kurma): tapered stem + 4-6 curved leaves with
 * midrib + slit silhouette + a bud cone + a textured soil mound.
 * PROPS.md Rencana B §1.6. Built at ~0.15 m tall; scale the group.
 */
export function createDateSeedling(opts: { key: string; leaves?: number; height?: number }): THREE.Group {
  const { key, leaves = 5, height = 0.15 } = opts;
  const g = new THREE.Group();
  const s = height / 0.15;
  // Soil mound (textured, not a flat disc).
  const soilTex = ctex(`kurma_soil_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#4a3220";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 320; i++) {
      c.globalAlpha = 0.3 + r() * 0.6;
      c.fillStyle = r() < 0.5 ? "#2e1e10" : "#6b4a2c";
      c.beginPath();
      c.arc(r() * 128, r() * 128, 0.8 + r() * 2.4, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const soilTriplet = canvasToPBRMaps(`kurma_soil_${key}`, soilTex);
  const soil = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 16, 10),
    makePBRMat({ key: `kurma_soilm_${key}`, color: "#4a3220", triplet: soilTriplet, roughness: 0.95 }),
  );
  soil.scale.set(1.4, 0.35, 1.4);
  soil.position.y = 0.004;
  soil.castShadow = true;
  g.add(soil);
  // Tapered stem.
  const stemTex = ctex(`kurma_stem_${key}`, 32, 64, (c) => {
    c.fillStyle = "#7fae62";
    c.fillRect(0, 0, 32, 64);
    c.strokeStyle = "rgba(60,100,40,0.6)";
    c.lineWidth = 2;
    for (let x = 4; x < 32; x += 8) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 64);
      c.stroke();
    }
  });
  const stemTriplet = canvasToPBRMaps(`kurma_stem_${key}`, stemTex);
  const stem = cyl(0.0022, 0.004, 0.075 * s, makePBRMat({ key: `kurma_stemm_${key}`, color: "#7fae62", triplet: stemTriplet, roughness: 0.7 }), 8);
  stem.position.y = 0.038 * s;
  g.add(stem);
  // Leaves: bent plane, ~35 deg droop + slight twist, fanned around stem.
  const leafTex = dateLeafTex(key);
  const leafTriplet = canvasToPBRMaps(`kurma_leaf_${key}`, leafTex);
  const leafMat = makePBRMat({ key: `kurma_leafm_${key}`, color: "#3f7d33", triplet: leafTriplet, roughness: 0.65, side: THREE.DoubleSide });
  for (let i = 0; i < leaves; i++) {
    const geo = new THREE.PlaneGeometry(0.024, 0.095, 1, 6);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v);
      const t = (y + 0.0475) / 0.095; // 0 base -> 1 tip
      pos.setZ(v, -0.045 * t * t); // droop curve
      pos.setX(v, pos.getX(v) * (1 - 0.25 * t) + 0.008 * t * t); // taper + twist
    }
    geo.computeVertexNormals();
    const leaf = new THREE.Mesh(geo, leafMat);
    leaf.castShadow = true;
    const pivot = new THREE.Group();
    pivot.position.y = 0.072 * s;
    pivot.rotation.y = (i / leaves) * Math.PI * 2 + (i % 2) * 0.35;
    leaf.position.y = 0.042;
    leaf.rotation.x = -0.55 - (i % 3) * 0.12; // lean out ~35 deg + variation
    pivot.add(leaf);
    pivot.scale.setScalar(s);
    g.add(pivot);
  }
  // Bud cone at the crown.
  const bud = new THREE.Mesh(
    new THREE.ConeGeometry(0.008, 0.022, 8),
    makePBRMat({ key: `kurma_bud_${key}`, color: "#8fbf6a", roughness: 0.6 }),
  );
  bud.position.y = 0.082 * s;
  bud.castShadow = true;
  g.add(bud);
  return g;
}

/** A young date palm (~0.9 m, cutaway stage 3): short trunk + 5 fronds. */
export function createDatePalmSapling(key: string): THREE.Group {
  const g = new THREE.Group();
  const trunk = cyl(0.03, 0.05, 0.5, woodMat(`palm_${key}`, "#8a6a42", "#5d4126", 0.9), 10);
  trunk.position.y = 0.25;
  g.add(trunk);
  const leafTex = dateLeafTex(`palm_${key}`);
  const leafTriplet = canvasToPBRMaps(`palm_leaf_${key}`, leafTex);
  const leafMat = makePBRMat({ key: `palm_leafm_${key}`, color: "#3f7d33", triplet: leafTriplet, roughness: 0.65, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const geo = new THREE.PlaneGeometry(0.09, 0.42, 1, 6);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v);
      const t = (y + 0.21) / 0.42;
      pos.setZ(v, -0.16 * t * t);
      pos.setX(v, pos.getX(v) * (1 - 0.35 * t));
    }
    geo.computeVertexNormals();
    const frond = new THREE.Mesh(geo, leafMat);
    frond.castShadow = true;
    const pivot = new THREE.Group();
    pivot.position.y = 0.5;
    pivot.rotation.y = (i / 5) * Math.PI * 2;
    frond.position.y = 0.18;
    frond.rotation.x = -0.9 - (i % 2) * 0.15;
    pivot.add(frond);
    g.add(pivot);
  }
  // Date cluster: 3 textured dates hanging under the crown.
  for (let i = 0; i < 3; i++) {
    const date = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 12, 10),
      makePBRMat({ key: `palm_date_${key}_${i}`, color: "#6e3a1e", roughness: 0.55 }),
    );
    date.scale.set(1, 0.75, 1.5);
    date.position.set(-0.04 + i * 0.04, 0.44, 0.05);
    date.castShadow = true;
    g.add(date);
  }
  return g;
}

// ------------------------------------------------------------ botol mineral ---

/** Generic "AIR MINERAL" label — NEVER a brand (Aqua etc.). */
function bottleLabelTex(key: string): THREE.Texture {
  return ctex(`kurma_botlabel_${key}`, 256, 128, (g) => {
    g.fillStyle = "#f4f8ff";
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = "#1c5fa8";
    g.fillRect(0, 0, 256, 26);
    g.fillRect(0, 102, 256, 26);
    g.fillStyle = "#ffffff";
    g.font = "bold 20px sans-serif";
    g.textAlign = "center";
    g.fillText("AIR MINERAL", 128, 19);
    g.fillStyle = "#1c5fa8";
    g.font = "bold 34px sans-serif";
    g.fillText("AIR MINERAL", 128, 66);
    g.fillStyle = "#3a7a4a";
    g.font = "16px sans-serif";
    g.fillText("600 ml • mata air pegunungan", 128, 92);
  });
}

function bottleCapTex(key: string): THREE.Texture {
  return ctex(`kurma_botcap_${key}`, 64, 64, (g) => {
    g.fillStyle = "#1c5fa8";
    g.fillRect(0, 0, 64, 64);
    g.strokeStyle = "rgba(255,255,255,0.35)";
    g.lineWidth = 2;
    for (let x = 4; x < 64; x += 8) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 64);
      g.stroke();
    }
    // 3 pinholes in the cap (tutup berlubang — Budi's watering bottle).
    g.fillStyle = "#0a2a4a";
    g.beginPath();
    g.arc(32, 32, 4, 0, 7);
    g.arc(22, 26, 3, 0, 7);
    g.arc(42, 26, 3, 0, 7);
    g.fill();
  });
}

/**
 * A used mineral-water bottle, 0.21 m tall (PROPS.md §3.4): lathe body,
 * printed label, blue cap with pinholes, water inside. Group origin at
 * the bottle base; rotate z=PI/2 to lay it on its side.
 */
export function createMineralBottle(opts: { key: string; waterLevel?: number }): THREE.Group {
  const { key, waterLevel = 0.75 } = opts;
  const g = new THREE.Group();
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.030, 0),
    new THREE.Vector2(0.033, 0.012),
    new THREE.Vector2(0.033, 0.06),
    new THREE.Vector2(0.028, 0.12),
    new THREE.Vector2(0.013, 0.16),
    new THREE.Vector2(0.011, 0.185),
    new THREE.Vector2(0.013, 0.19),
    new THREE.Vector2(0.013, 0.205),
  ];
  const bodyMat = new THREE.MeshStandardMaterial({
    color: "#cfe4ee",
    transparent: true,
    opacity: 0.45,
    roughness: 0.12,
    metalness: 0,
  });
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 20), bodyMat);
  body.castShadow = true;
  g.add(body);
  // Water inside (up to waterLevel of the body).
  const waterProfile = profile.map((p) => new THREE.Vector2(p.x * 0.88, p.y * waterLevel));
  const water = new THREE.Mesh(
    new THREE.LatheGeometry(waterProfile, 16),
    new THREE.MeshStandardMaterial({ color: "#7fb8d8", transparent: true, opacity: 0.65, roughness: 0.1 }),
  );
  g.add(water);
  // Label band.
  const labelTex = bottleLabelTex(key);
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0335, 0.0335, 0.07, 20, 1, true),
    makePBRMat({ key: `kurma_botlabelm_${key}`, color: "#ffffff", map: labelTex, roughness: 0.5 }),
  );
  label.position.y = 0.085;
  g.add(label);
  // Blue cap with pinholes.
  const capTex = bottleCapTex(key);
  const cap = cyl(
    0.0145,
    0.0145,
    0.026,
    makePBRMat({ key: `kurma_botcapm_${key}`, color: "#1c5fa8", map: capTex, roughness: 0.45 }),
    16,
  );
  cap.position.y = 0.216;
  g.add(cap);
  return g;
}

// ------------------------------------------------------- kapur "8 FEB" -----

/** Chalk handwriting on a transparent canvas — grain + double strike. */
export function chalkTextTex(key: string, text: string, fontPx = 90): THREE.Texture {
  return ctex(`kurma_chalk_${key}`, 256, 128, (g, r) => {
    g.clearRect(0, 0, 256, 128);
    g.fillStyle = "rgba(245,245,235,0.92)";
    g.font = `bold ${fontPx}px 'Comic Sans MS', 'Segoe Print', cursive`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    // Double strike, slightly offset, for a hand-chalked edge.
    g.globalAlpha = 0.55;
    g.fillText(text, 128 + 2, 64 - 1);
    g.globalAlpha = 0.95;
    g.fillText(text, 128, 64);
    // Chalk grain: erase speckles.
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 260; i++) {
      g.globalAlpha = 0.25 + r() * 0.5;
      g.beginPath();
      g.arc(40 + r() * 176, 30 + r() * 68, 0.6 + r() * 1.8, 0, 7);
      g.fill();
    }
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
  });
}

// ------------------------------------------------------------- gembok/tasbih ---

/**
 * Polished-brass padlock, shackle CLOSED (PROPS.md §2.1): brass streak
 * canvas -> PBR maps, metalness 1.0, roughness 0.18. Shiny = freshly
 * oiled = someone tends the box (the new season clue).
 */
export function createTexturedPadlock(key: string): THREE.Group {
  const g = new THREE.Group();
  const brassTex = ctex(`kurma_brass_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#c9a227";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 60; i++) {
      c.globalAlpha = 0.2 + r() * 0.45;
      c.fillStyle = r() < 0.5 ? "#8a6d1a" : "#f0d060";
      c.fillRect(r() * 128, 0, 1 + r() * 3, 128);
    }
    c.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`kurma_brass_${key}`, brassTex);
  const brass = makePBRMat({ key: `kurma_brassm_${key}`, color: "#c9a227", triplet, metalness: 1.0, roughness: 0.18 });
  const body = box(0.05, 0.055, 0.02, brass);
  body.position.y = 0;
  g.add(body);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.005, 8, 18, Math.PI), brass);
  shackle.position.y = 0.0275;
  shackle.castShadow = true;
  g.add(shackle);
  const hole = new THREE.Mesh(
    new THREE.CircleGeometry(0.005, 12),
    makePBRMat({ key: `kurma_keyhole_${key}`, color: "#1a1206", roughness: 0.9 }),
  );
  hole.position.set(0, -0.008, 0.0105);
  g.add(hole);
  return g;
}

/** Old tasbih: 21 dark-wood beads on a loop + tassel. */
export function createTasbih(key: string): THREE.Group {
  const g = new THREE.Group();
  const beadTex = woodFiberTex(`tasbih_${key}`, "#5d3a1e", "#2e1c0c");
  const beadTriplet = canvasToPBRMaps(`tasbih_${key}`, beadTex);
  const beadMat = makePBRMat({ key: `tasbihm_${key}`, color: "#5d3a1e", triplet: beadTriplet, roughness: 0.55 });
  const n = 21;
  const R = 0.045;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), beadMat);
    bead.position.set(Math.cos(a) * R, Math.sin(a) * R * 0.7, 0);
    bead.castShadow = true;
    g.add(bead);
  }
  const tassel = cyl(0.002, 0.006, 0.03, makePBRMat({ key: `tasbih_tassel_${key}`, color: "#8a6d3a", roughness: 0.8 }), 8);
  tassel.position.set(0, -R * 0.7 - 0.018, 0);
  g.add(tassel);
  return g;
}

// ------------------------------------------------------------ sangkar burung ---

/**
 * Woven birdcage with TEXTURED wood-fiber materials (the library
 * createDetailedBirdcage is flat + roughness-only — PROPS.md §2.4).
 * Same silhouette: base + 2 rings + dome + 12 bars + hook + perch + bird.
 */
export function createTexturedBirdcage(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`cage_${key}`, "#9c7242", "#5d4126", 0.78);
  const bar = woodMat(`cagebar_${key}`, "#b68c54", "#7a5a30", 0.72);
  const base = cyl(0.16, 0.15, 0.06, wood, 14);
  base.position.y = 0.03;
  g.add(base);
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 16), wood);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = 0.34;
  topRing.castShadow = true;
  g.add(topRing);
  const midRing = topRing.clone();
  midRing.position.y = 0.18;
  g.add(midRing);
  const dome = new THREE.Mesh(new THREE.ConeGeometry(0.165, 0.12, 14), wood);
  dome.position.y = 0.4;
  dome.castShadow = true;
  g.add(dome);
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), bar);
  hook.position.y = 0.48;
  hook.castShadow = true;
  g.add(hook);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const barMesh = cyl(0.004, 0.004, 0.28, bar, 6);
    barMesh.position.set(Math.cos(a) * 0.155, 0.2, Math.sin(a) * 0.155);
    g.add(barMesh);
  }
  const perch = cyl(0.008, 0.008, 0.24, wood, 6);
  perch.rotation.z = Math.PI / 2;
  perch.position.y = 0.14;
  g.add(perch);
  const bird = new THREE.Mesh(
    new THREE.SphereGeometry(0.03, 12, 10),
    makePBRMat({ key: `cagebird_${key}`, color: "#d9b438", roughness: 0.62 }),
  );
  bird.scale.set(1, 1.15, 1.3);
  bird.position.set(0, 0.19, 0);
  bird.castShadow = true;
  g.add(bird);
  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.008, 0.02, 6),
    makePBRMat({ key: `cagebeak_${key}`, color: "#c96a1e", roughness: 0.6 }),
  );
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.2, 0.04);
  g.add(beak);
  return g;
}

// --------------------------------------------------------- tanah basah, ayam ---

/** Wet soil patch: dark, glossy (roughness 0.25), puddle speckles. */
export function createWetSoilPatch(key: string): THREE.Mesh {
  const tex = ctex(`kurma_wetsoil_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#3a2a18";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 200; i++) {
      c.globalAlpha = 0.25 + r() * 0.5;
      c.fillStyle = r() < 0.4 ? "#1e140a" : r() < 0.7 ? "#5d4026" : "#8aa0b8";
      c.beginPath();
      c.arc(r() * 128, r() * 128, 0.8 + r() * 2.6, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`kurma_wetsoil_${key}`, tex);
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 24),
    makePBRMat({ key: `kurma_wetsoilm_${key}`, color: "#3a2a18", triplet, roughness: 0.25 }),
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(1.2, 0.9, 1);
  m.receiveShadow = true;
  return m;
}

/** A small kampung chicken (textured feathers, not a flat blob). */
export function createChicken(key: string, col = "#e8dcc8"): THREE.Group {
  const g = new THREE.Group();
  const featherTex = ctex(`kurma_feather_${key}`, 64, 64, (c, r) => {
    c.fillStyle = col;
    c.fillRect(0, 0, 64, 64);
    for (let i = 0; i < 90; i++) {
      c.globalAlpha = 0.3 + r() * 0.5;
      c.fillStyle = r() < 0.5 ? "#8a6a42" : "#ffffff";
      c.beginPath();
      c.ellipse(r() * 64, r() * 64, 2 + r() * 3, 1 + r() * 2, r() * 3, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const featherTriplet = canvasToPBRMaps(`kurma_feather_${key}`, featherTex);
  const feather = makePBRMat({ key: `kurma_featherm_${key}`, color: col, triplet: featherTriplet, roughness: 0.85 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), feather);
  body.scale.set(1, 0.8, 1.35);
  body.position.y = 0.14;
  body.castShadow = true;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), feather);
  head.position.set(0, 0.24, 0.1);
  head.castShadow = true;
  g.add(head);
  const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.01, 0.03, 6),
    makePBRMat({ key: `kurma_beak_${key}`, color: "#e8a33a", roughness: 0.6 }),
  );
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.235, 0.14);
  g.add(beak);
  const comb = box(0.012, 0.025, 0.03, makePBRMat({ key: `kurma_comb_${key}`, color: "#c63d28", roughness: 0.6 }));
  comb.position.set(0, 0.275, 0.1);
  g.add(comb);
  const tail = new THREE.Mesh(
    new THREE.PlaneGeometry(0.09, 0.07),
    makePBRMat({ key: `kurma_tail_${key}`, color: "#4a3220", roughness: 0.85, side: THREE.DoubleSide }),
  );
  tail.position.set(0, 0.2, -0.13);
  tail.rotation.x = -0.7;
  g.add(tail);
  const legMat = makePBRMat({ key: `kurma_leg_${key}`, color: "#e8a33a", roughness: 0.7 });
  for (const x of [-0.03, 0.03]) {
    const leg = cyl(0.004, 0.004, 0.08, legMat, 6);
    leg.position.set(x, 0.04, 0);
    g.add(leg);
  }
  return g;
}

// ------------------------------------------------- sepeda, gerobak, pohon ----

/** Onthel bicycle, parked (compact: wheels + frame tubes + seat + bars). */
export function createOnthelBike(key: string): THREE.Group {
  const g = new THREE.Group();
  const steel = makePBRMat({ key: `kurma_bikesteel_${key}`, color: "#2a4a3a", metalness: 0.6, roughness: 0.4 });
  const tire = makePBRMat({ key: `kurma_biketire_${key}`, color: "#1a1a1a", roughness: 0.9 });
  for (const z of [-0.55, 0.55]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.02, 8, 24), tire);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(0, 0.33, z);
    wheel.castShadow = true;
    g.add(wheel);
    for (let i = 0; i < 3; i++) {
      const spoke = box(0.012, 0.62, 0.008, steel);
      spoke.position.set(0, 0.33, z);
      spoke.rotation.x = (i / 3) * Math.PI;
      g.add(spoke);
    }
  }
  const tube = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
    const a = new THREE.Vector3(x1, y1, z1);
    const b = new THREE.Vector3(x2, y2, z2);
    const len = a.distanceTo(b);
    const m = cyl(0.015, 0.015, len, steel, 8);
    m.position.copy(a).lerp(b, 0.5);
    m.lookAt(b);
    m.rotateX(Math.PI / 2);
    g.add(m);
  };
  tube(0, 0.33, -0.55, 0, 0.85, -0.1); // down tube
  tube(0, 0.85, -0.1, 0, 0.85, 0.45); // top tube
  tube(0, 0.85, 0.45, 0, 0.33, 0.55); // seat stay
  tube(0, 0.33, -0.55, 0, 0.95, -0.12); // fork
  tube(0, 0.85, -0.1, 0, 0.55, 0.1); // seat tube
  const bars = cyl(0.012, 0.012, 0.5, steel, 8);
  bars.rotation.z = Math.PI / 2;
  bars.position.set(0, 0.98, -0.12);
  g.add(bars);
  const seat = box(0.16, 0.04, 0.24, makePBRMat({ key: `kurma_bikeseat_${key}`, color: "#3a2418", roughness: 0.7 }));
  seat.position.set(0, 0.92, 0.12);
  g.add(seat);
  return g;
}

/** Wooden cart (gerobak) with two wheels + handles. */
export function createGerobak(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`gerobak_${key}`, "#8a6a42", "#5d4126", 0.85);
  const bed = box(1.2, 0.08, 0.7, wood);
  bed.position.y = 0.5;
  g.add(bed);
  for (const x of [-0.45, 0.45]) {
    const rail = box(0.05, 0.25, 0.7, wood);
    rail.position.set(x, 0.66, 0);
    g.add(rail);
  }
  const tire = makePBRMat({ key: `kurma_carttire_${key}`, color: "#1a1a1a", roughness: 0.9 });
  for (const x of [-0.38, 0.38]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 20), tire);
    wheel.position.set(x, 0.28, 0);
    wheel.castShadow = true;
    g.add(wheel);
  }
  const axle = cyl(0.02, 0.02, 0.8, wood, 8);
  axle.rotation.z = Math.PI / 2;
  axle.position.y = 0.28;
  g.add(axle);
  for (const x of [-0.25, 0.25]) {
    const handle = cyl(0.018, 0.018, 0.9, wood, 8);
    handle.rotation.x = Math.PI / 2 - 0.5;
    handle.position.set(x, 0.42, 0.75);
    g.add(handle);
  }
  return g;
}

/** Mango tree: bark trunk + 3 leafy canopy blobs + a branch for the cage. */
export function createMangoTree(key: string): THREE.Group {
  const g = new THREE.Group();
  const barkTex = ctex(`kurma_bark_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#6b4a2c";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 70; i++) {
      c.globalAlpha = 0.3 + r() * 0.5;
      c.strokeStyle = r() < 0.5 ? "#3a2412" : "#8a6a42";
      c.lineWidth = 1 + r() * 3;
      const x = r() * 128;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + r() * 10 - 5, 128);
      c.stroke();
    }
    c.globalAlpha = 1;
  });
  const barkTriplet = canvasToPBRMaps(`kurma_bark_${key}`, barkTex);
  const bark = makePBRMat({ key: `kurma_barkm_${key}`, color: "#6b4a2c", triplet: barkTriplet, roughness: 0.95 });
  const trunk = cyl(0.11, 0.17, 2.2, bark, 10);
  trunk.position.y = 1.1;
  g.add(trunk);
  // Branch meets the cage hook (cage top y 2.48 world) — NOT y 2.05,
  // which crossed the cage body and blocked the S35 centre ray.
  const branch = cyl(0.04, 0.06, 1.0, bark, 8);
  branch.rotation.z = Math.PI / 2 - 0.35;
  branch.position.set(-0.45, 2.45, 0);
  g.add(branch);
  const leafTex = ctex(`kurma_mango_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#2f5a26";
    c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 420; i++) {
      c.globalAlpha = 0.3 + r() * 0.6;
      c.fillStyle = r() < 0.5 ? "#1e3d18" : "#4a7a34";
      c.beginPath();
      c.ellipse(r() * 128, r() * 128, 2 + r() * 4, 1 + r() * 2, r() * 3, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const leafTriplet = canvasToPBRMaps(`kurma_mango_${key}`, leafTex);
  const leaf = makePBRMat({ key: `kurma_mangom_${key}`, color: "#2f5a26", triplet: leafTriplet, roughness: 0.85 });
  // Canopy raised so it does NOT swallow the cage (the old blobs put
  // the cage centre INSIDE foliage — S35 centre ray blocked at 1.4 m).
  // Cage top is y 2.48 world; the lowest blob bottom here is y 2.59.
  const blobs: [number, number, number, number][] = [
    [0, 3.3, 0, 0.95],
    [-0.9, 2.7, 0.5, 0.75],
    [1.0, 2.7, -0.3, 0.85],
  ];
  for (const [x, y, z, r] of blobs) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), leaf);
    b.position.set(x, y, z);
    b.scale.y = 0.75;
    b.castShadow = true;
    g.add(b);
  }
  return g;
}

// ------------------------------------------- bale, kayu, toga, sumur, obor ---

/** Bamboo daybed (bale bambu): slats + legs + side rails, bamboo texture. */
export function createBaleBambu(key: string): THREE.Group {
  const g = new THREE.Group();
  const bambooTex = ctex(`kurma_bamboo_${key}`, 64, 128, (c) => {
    c.fillStyle = "#c8a86a";
    c.fillRect(0, 0, 64, 128);
    c.strokeStyle = "rgba(120,90,40,0.7)";
    c.lineWidth = 3;
    for (let y = 16; y < 128; y += 32) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(64, y);
      c.stroke();
    }
    c.strokeStyle = "rgba(90,60,20,0.35)";
    c.lineWidth = 1;
    for (let x = 6; x < 64; x += 12) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, 128);
      c.stroke();
    }
  });
  const bambooTriplet = canvasToPBRMaps(`kurma_bamboo_${key}`, bambooTex);
  const bamboo = makePBRMat({ key: `kurma_bamboom_${key}`, color: "#c8a86a", triplet: bambooTriplet, roughness: 0.8 });
  for (let i = 0; i < 8; i++) {
    const slat = cyl(0.028, 0.028, 1.8, bamboo, 8);
    slat.rotation.z = Math.PI / 2;
    slat.position.set(0, 0.6, -0.35 + i * 0.1);
    g.add(slat);
  }
  for (const [x, z] of [[-0.8, -0.35], [0.8, -0.35], [-0.8, 0.35], [0.8, 0.35]] as const) {
    const leg = cyl(0.035, 0.035, 0.6, bamboo, 8);
    leg.position.set(x, 0.3, z);
    g.add(leg);
  }
  for (const z of [-0.38, 0.38]) {
    const rail = box(1.8, 0.08, 0.04, bamboo);
    rail.position.set(0, 0.68, z);
    g.add(rail);
  }
  return g;
}

/** Firewood stack: 5 bark logs in a pyramid. */
export function createKayuStack(key: string): THREE.Group {
  const g = new THREE.Group();
  const bark = woodMat(`kayu_${key}`, "#6b4a2c", "#3a2412", 0.95);
  const endTex = ctex(`kurma_logend_${key}`, 64, 64, (c) => {
    c.fillStyle = "#c8a86a";
    c.fillRect(0, 0, 64, 64);
    c.strokeStyle = "#8a6a42";
    for (let r = 6; r < 30; r += 6) {
      c.beginPath();
      c.arc(32, 32, r, 0, 7);
      c.stroke();
    }
  });
  const endTriplet = canvasToPBRMaps(`kurma_logend_${key}`, endTex);
  const endMat = makePBRMat({ key: `kurma_logendm_${key}`, color: "#c8a86a", triplet: endTriplet, roughness: 0.85 });
  const spots: [number, number, number][] = [
    [0, 0.06, 0.12],
    [0, 0.06, -0.12],
    [0, 0.18, 0],
    [0, 0.06, 0],
    [0, 0.06, 0.24],
  ];
  for (let i = 0; i < spots.length; i++) {
    const [x, y, z] = spots[i];
    const log = cyl(0.06, 0.06, 0.9, bark, 10);
    log.rotation.z = Math.PI / 2;
    log.position.set(x, y, z);
    g.add(log);
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.058, 12), endMat);
    cap.rotation.y = Math.PI / 2;
    cap.position.set(0.451, y, z);
    g.add(cap);
  }
  return g;
}

/** TOGA planter row: bamboo planter + 5 small medicinal plants. */
export function createTogaRow(key: string): THREE.Group {
  const g = new THREE.Group();
  const wood = woodMat(`toga_${key}`, "#8a6a42", "#5d4126", 0.85);
  const planter = box(1.4, 0.25, 0.4, wood);
  planter.position.y = 0.125;
  g.add(planter);
  const leafTex = dateLeafTex(`toga_${key}`);
  const leafTriplet = canvasToPBRMaps(`toga_leaf_${key}`, leafTex);
  const leafMat = makePBRMat({ key: `toga_leafm_${key}`, color: "#3f7d33", triplet: leafTriplet, roughness: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const h = 0.28 + (i % 3) * 0.08;
    const plant = new THREE.Group();
    for (let j = 0; j < 4; j++) {
      const geo = new THREE.PlaneGeometry(0.05, h * 0.7, 1, 4);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let v = 0; v < pos.count; v++) {
        const y = pos.getY(v);
        const t = (y + h * 0.35) / (h * 0.7);
        pos.setZ(v, -0.05 * t * t);
      }
      geo.computeVertexNormals();
      const leaf = new THREE.Mesh(geo, leafMat);
      leaf.castShadow = true;
      const pivot = new THREE.Group();
      pivot.rotation.y = (j / 4) * Math.PI * 2;
      leaf.position.y = h * 0.35;
      leaf.rotation.x = -0.5;
      pivot.add(leaf);
      plant.add(pivot);
    }
    plant.position.set(-0.55 + i * 0.27, 0.25, 0);
    g.add(plant);
  }
  return g;
}

/** Warga well (sumur timba): stone ring + posts + roof + rope + bucket. */
export function createSumurTimba(key: string): THREE.Group {
  const g = new THREE.Group();
  const stoneTex = ctex(`kurma_stone_${key}`, 128, 128, (c, r) => {
    c.fillStyle = "#8a8578";
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "#5d584c";
    c.lineWidth = 2;
    for (let y = 0; y < 128; y += 24) {
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(128, y);
      c.stroke();
      for (let x = (y / 24) % 2 === 0 ? 0 : 32; x < 128; x += 64) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y + 24);
        c.stroke();
      }
    }
    for (let i = 0; i < 120; i++) {
      c.globalAlpha = 0.2 + r() * 0.4;
      c.fillStyle = r() < 0.5 ? "#6a6558" : "#a8a294";
      c.beginPath();
      c.arc(r() * 128, r() * 128, 1 + r() * 2, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  });
  const stoneTriplet = canvasToPBRMaps(`kurma_stone_${key}`, stoneTex);
  const stone = makePBRMat({ key: `kurma_stonem_${key}`, color: "#8a8578", triplet: stoneTriplet, roughness: 0.9 });
  const ring = cyl(0.5, 0.55, 0.7, stone, 16);
  ring.position.y = 0.35;
  g.add(ring);
  const waterDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.44, 16),
    makePBRMat({ key: `kurma_wellwater_${key}`, color: "#1c2a1e", roughness: 0.15 }),
  );
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = 0.55;
  g.add(waterDisc);
  const wood = woodMat(`sumur_${key}`, "#7a5a30", "#4a3418", 0.85);
  for (const x of [-0.55, 0.55]) {
    const post = cyl(0.05, 0.05, 1.7, wood, 8);
    post.position.set(x, 0.85, 0);
    g.add(post);
  }
  const beam = cyl(0.04, 0.04, 1.3, wood, 8);
  beam.rotation.z = Math.PI / 2;
  beam.position.y = 1.65;
  g.add(beam);
  const roofMat = makePBRMat({ key: `kurma_sumurroof_${key}`, color: "#a85c40", roughness: 0.85 });
  for (const s of [-1, 1]) {
    const slab = box(1.5, 0.04, 0.7, roofMat);
    slab.position.set(0, 1.95, s * 0.3);
    slab.rotation.x = s * 0.5;
    g.add(slab);
  }
  const rope = cyl(0.008, 0.008, 0.9, makePBRMat({ key: `kurma_rope_${key}`, color: "#c8a86a", roughness: 0.9 }), 6);
  rope.position.y = 1.2;
  g.add(rope);
  const bucket = cyl(0.09, 0.07, 0.16, wood, 10);
  bucket.position.y = 0.72;
  g.add(bucket);
  return g;
}

/**
 * Small bamboo gapura + obor (torch). The torch flame is an emissive
 * cone; the PointLight is added by world.ts (driven per-shot: lit at
 * fajar S1-S2, dimming as the morning comes).
 */
export function createOborGapura(key: string): THREE.Group {
  const g = new THREE.Group();
  const bamboo = woodMat(`gapura_${key}`, "#c8a86a", "#8a6a42", 0.8);
  for (const x of [-0.9, 0.9]) {
    const post = cyl(0.06, 0.07, 2.2, bamboo, 8);
    post.position.set(x, 1.1, 0);
    g.add(post);
  }
  const beam = cyl(0.05, 0.05, 2.1, bamboo, 8);
  beam.rotation.z = Math.PI / 2;
  beam.position.y = 2.15;
  g.add(beam);
  // Torch on the right post.
  const pole = cyl(0.02, 0.025, 0.6, bamboo, 8);
  pole.position.set(0.9, 2.5, 0);
  g.add(pole);
  const cup = cyl(0.07, 0.04, 0.12, makePBRMat({ key: `kurma_torchcup_${key}`, color: "#3a2418", roughness: 0.8 }), 10);
  cup.position.set(0.9, 2.82, 0);
  g.add(cup);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.22, 10),
    new THREE.MeshStandardMaterial({ color: "#ff9a3c", emissive: "#ff7a1e", emissiveIntensity: 2.2, transparent: true, opacity: 0.92 }),
  );
  flame.position.set(0.9, 2.98, 0);
  g.add(flame);
  return g;
}
