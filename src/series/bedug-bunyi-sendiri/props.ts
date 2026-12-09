// Bedug Bunyi Sendiri — props.ts (Worker PROPS).
// Builds ONLY the placed 3D hero props for this episode. World / house /
// musala shell / cutaway rig / characters live with the sibling workers
// (world.ts, cutaway.ts, toon.ts HeldProps). Called by world.ts as
// buildBedugProps(root) for the street location and
// buildBedugMusalaProps(interiorRoot) for the musala interior (LOCAL
// coordinates — a different group from the street root).
//
// Fase 1 is LOCKED: every position below is copied verbatim from
// story.ts (BEDUG_POS / PAK_RT_BASE / S1-S19 camera + DoF targets) —
// nothing was shifted. The kotak keeps the EXACT geometry of episode 2
// (pak-rt-yang-nulis-sendiri): same size, same padlock, same faded
// UNREADABLE label (the season mystery) — PLUS the ep 3 fresh scratch
// beside the padlock.
//
// Group naming (L-MUS-012 / qa_prop_readability): every hero prop is
// built in a group named exactly after its defineHeroProp id, so the
// gate can locate it. The bedug additionally carries an inner group
// named sig_bedug_dan_kentongan (SitePlan signature).
//
// NOTES FOR THE WORLD WORKER (world.ts):
// - qa_site_plan.mjs scans world.ts TEXT for the sig_ literals, so
//   world.ts must mention `sig_bedug_dan_kentongan` (a comment naming
//   it is enough for the text gate — the real object lives here).
// - MALLET ANIMATION: the pemukul swings via updateBedugProps(f, shotId)
//   (exported below; strikes in S1 + S11, gentle sway otherwise).
//   world.ts MUST call it from updateScene every frame, or use the
//   { malletPivot } returned by buildBedugProps + bedugMalletSwingAt().
//   The mallet is part of the bedug group — never a separate prop.
// - DEPENDENCY — TANGGA SERAMBI (jejak_sandal_basah): the musala steps
//   must have step tops y = 0.15 / 0.30 / 0.45 with tread nosings at
//   z = -18.55 / -18.85 / -19.15 (tread depth 0.30, centred x = 2.5,
//   width >= 1.2 m); ground y = 0 up to z -18.55, serambi floor y 0.45
//   beyond z -19.45. The five wet prints sit 0.006 m above those
//   surfaces — if the real steps land at other heights, move the prints
//   with them (qa_prop_readability [PROP_FLOATING] will fail otherwise).
//   The trail is centred on the S9 macro target (bbox centre z -19.0):
//   one print per tread, alternating feet, 0.30 m stride.
// - DEPENDENCY — SARUNG PAK SLAMET: the sarong draped here MUST be the
//   same cloth as the one Pak Slamet wears (the S8 re-watch clue).
//   Canonical spec is exported below (SARUNG_SLAMET_BASE / _ACCENT /
//   _PATTERN): base #2e4a6b, gold stripes #e8c95a, toon pattern
//   "stripes". world.ts MUST use exactly these values in
//   OUTFIT_PAK_SLAMET (pattern "stripes", patternCol "#e8c95a").
// - HELD PROPS (2D-welded HeldProp in toon.ts, [V3.3_HANDHELD_2D_ONLY] —
//   this file does NOT build a second 3D phone/pouch in the hand):
//   hp_cctv in hand = stock { kind: "phone" } (dark body, lit blue
//   screen #8cd3ff); garam_hantu in hand = { kind: "custom", draw }
//   (pale cloth pouch #d9cdb5 + tie #8a6a45, ~16u wide x 22u tall —
//   there is no stock "salt" kind). The 3D groups built here are the
//   RESTING states only: the phone on its bamboo tripod (the CCTV
//   setup — visible once set up, shots 7-9; he picks it up again in
//   S10) and the pouch hanging from the bedug stand. world.ts SHOULD
//   toggle hp_cctv visible for shots 7-9 (set up in S6, held in S10).
//   OPEN QUESTION for the coordinator / world worker: S6 needs Pak RT
//   holding BOTH props at once, but toon.ts supports ONE HeldProp per
//   hero call (propHand left/right/both). Suggested: a single custom
//   draw that paints the phone at the given wrist and the pouch at the
//   mirrored wrist — or stage the pouch at his belt in S6.
// - The kotak's defineHeroProp shape string differs from episode 2 by
//   the scratch clause (same box, new physical state). The registry is
//   per-process and each episode renders in its own process, so this
//   cannot conflict with ep 2's definition at runtime.
//
// Legibility (L060): every text/unlit face is a FrontSide plane whose
// texture has repeat.x = 1 — never a flipped canvas, never a mirrored
// plane. The kotak label stays glyph-free BY DESIGN (the mystery);
// the FRESH SCRATCH is bright unlit #e8d9b0 geometry (not a texture),
// ~0.09 m long, verified by projection at S18/S19 (see harness note
// in comms/muse.md) — never judged from a small still.
//
// NIGHT (sodium_vapor_night): unlit faces (drumheads, phone screen,
// scratch, text) read in any light; bodies are Lambert toon mats in
// light warm colours (cream heads, gold stripes, pale pouch) so the
// sodium wash never turns a hero prop into a dark blob.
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

/** Thin cylinder between two points (strings, ropes, kentongan ties). */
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

/** Unlit disc face (drumheads): CircleGeometry + MeshBasicMaterial so
 *  the head reads in any light. FrontSide only (L060). */
function unlitDisc(tex: THREE.Texture, r: number): THREE.Mesh {
  tex.repeat.x = 1;
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(r, 24),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide }),
  );
  m.layers.set(NOINK);
  return m;
}

/** Unlit face. FrontSide only (a DoubleSide back would show mirrored
 *  content to any camera that ever sees the rear) + repeat.x = 1 (L060). */
function textPlane(tex: THREE.Texture, w: number, h: number): THREE.Mesh {
  tex.repeat.x = 1;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide }),
  );
  m.layers.set(NOINK);
  return m;
}

// ---------------------------------------------------------------------------
// Canonical sarong — Pak Slamet's cloth (see header: world worker MUST
// use these exact values in OUTFIT_PAK_SLAMET).
// ---------------------------------------------------------------------------
export const SARUNG_SLAMET_BASE = "#2e4a6b"; // dark blue sarong cloth
export const SARUNG_SLAMET_ACCENT = "#e8c95a"; // gold stripes + hem band
export const SARUNG_SLAMET_PATTERN = "stripes"; // toon TextilePattern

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

/** Woven sarung cloth: base colour + gold stripes + darker hem band.
 *  The stripes are the re-watch clue — they must match the toon
 *  "stripes" pattern (patternCol gold) on Pak Slamet's outfit. */
function sarungTex(key: string, base: string, accent: string): THREE.CanvasTexture {
  return ctex(key, 256, 512, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 512);
    // Subtle vertical weave.
    for (let x = 0; x < 256; x += 8) {
      g.fillStyle = "rgba(0,0,0,0.03)";
      g.fillRect(x, 0, 2, 512);
    }
    // Gold stripes above the hem + thin stripe near the top.
    g.fillStyle = accent;
    g.fillRect(0, 400, 256, 10);
    g.fillRect(0, 424, 256, 5);
    g.fillRect(0, 36, 256, 5);
    // Darker hem band.
    g.fillStyle = "rgba(0,0,0,0.25)";
    g.fillRect(0, 462, 256, 50);
  });
}

/** Bedug drum body: warm wood + vertical stave seams (staves run along
 *  the drum length = canvas verticals). */
function bedugBodyTex(key: string): THREE.CanvasTexture {
  return ctex(key, 512, 256, (g) => {
    g.fillStyle = "#6b4c32";
    g.fillRect(0, 0, 512, 256);
    // Wood grain streaks.
    for (let i = 0; i < 40; i++) {
      g.fillStyle = i % 2 === 0 ? "rgba(60,38,20,0.12)" : "rgba(150,110,70,0.10)";
      const x = (i * 47 + 13) % 512;
      g.fillRect(x, 0, 3 + (i % 3) * 2, 256);
    }
    // Stave seams (9 staves around the drum).
    g.fillStyle = "rgba(40,26,14,0.55)";
    for (let i = 0; i < 9; i++) {
      g.fillRect(Math.round((i * 512) / 9), 0, 3, 256);
    }
    // Darker bands where the iron hoops sit.
    g.fillStyle = "rgba(30,20,12,0.25)";
    g.fillRect(0, 0, 512, 10);
    g.fillRect(0, 246, 512, 10);
  });
}

/** Bedug drumhead: cream membrane + darker rim ring + a worn strike
 *  mark slightly below centre (where the mallet lands). */
function bedugHeadTex(key: string): THREE.CanvasTexture {
  return ctex(key, 512, 512, (g) => {
    g.fillStyle = "#e8dcc0";
    g.fillRect(0, 0, 512, 512);
    // Slight radial darkening toward the rim.
    const grad = g.createRadialGradient(256, 256, 60, 256, 256, 256);
    grad.addColorStop(0, "rgba(255,246,220,0.25)");
    grad.addColorStop(0.8, "rgba(120,95,60,0.05)");
    grad.addColorStop(1, "rgba(120,95,60,0.28)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    // Rim ring (where the membrane meets the hoop).
    g.strokeStyle = "#8a6a45";
    g.lineWidth = 14;
    g.beginPath();
    g.arc(256, 256, 238, 0, Math.PI * 2);
    g.stroke();
    // Worn strike mark, slightly below centre (mallet lands ~0.12 m
    // below the head centre).
    g.fillStyle = "rgba(120,90,55,0.35)";
    g.beginPath();
    g.arc(256, 312, 52, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "rgba(90,65,40,0.4)";
    g.beginPath();
    g.arc(256, 312, 26, 0, Math.PI * 2);
    g.fill();
    // Age spots.
    g.fillStyle = "rgba(110,85,55,0.12)";
    g.beginPath();
    g.ellipse(120, 130, 34, 22, 0.5, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(400, 420, 28, 18, -0.4, 0, Math.PI * 2);
    g.fill();
  });
}

/** CCTV phone screen: the recording shows NOTHING (S10 "HP ngerekam
 *  kosong") — dark empty serambi, red REC dot, 02:00 timestamp. */
function cctvScreenTex(key: string): THREE.CanvasTexture {
  return ctex(key, 256, 448, (g) => {
    g.fillStyle = "#0d1520";
    g.fillRect(0, 0, 256, 448);
    // Faint empty-serambi hint: doorposts + floor line (nothing there).
    g.fillStyle = "#1c2836";
    g.fillRect(52, 90, 10, 240);
    g.fillRect(194, 90, 10, 240);
    g.fillStyle = "#18222e";
    g.fillRect(0, 330, 256, 6);
    // Top bar: red REC dot + REC + time.
    g.fillStyle = "#e5484d";
    g.beginPath();
    g.arc(28, 34, 11, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f5f5f5";
    g.font = "900 30px Arial, Helvetica, sans-serif";
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText("REC", 48, 34);
    g.textAlign = "right";
    g.fillText("02:00", 232, 34);
    // Bottom bar: running timestamp + battery.
    g.textAlign = "left";
    g.font = "700 24px Arial, Helvetica, sans-serif";
    g.fillStyle = "#c8d4e0";
    g.fillText("02:00:13", 16, 414);
    g.strokeStyle = "#c8d4e0";
    g.lineWidth = 3;
    g.strokeRect(196, 402, 40, 22);
    g.fillStyle = "#c8d4e0";
    g.fillRect(238, 408, 5, 10);
    g.fillRect(199, 405, 28, 16);
  });
}

/** The kotak's faded label — DELIBERATELY UNREADABLE (season mystery):
 *  aged paper + stains + three wavy faded strokes. No glyphs at all, so
 *  it cannot accidentally read as words in stills. Same drawing as
 *  episode 2 (same physical box), new ctex key for this episode. */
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

/** One wet sandal footprint: sole outline (narrow heel, wide ball),
 *  0.27 m long along local +y (north after the flat rotation). */
function footprintGeo(): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.135);
  s.bezierCurveTo(0.035, -0.135, 0.038, -0.09, 0.032, -0.05);
  s.bezierCurveTo(0.028, -0.02, 0.048, 0.02, 0.05, 0.06);
  s.bezierCurveTo(0.052, 0.105, 0.03, 0.135, 0, 0.135);
  s.bezierCurveTo(-0.03, 0.135, -0.052, 0.105, -0.05, 0.06);
  s.bezierCurveTo(-0.048, 0.02, -0.028, -0.02, -0.032, -0.05);
  s.bezierCurveTo(-0.038, -0.09, -0.035, -0.135, 0, -0.135);
  return new THREE.ShapeGeometry(s, 12);
}

// ---------------------------------------------------------------------------
// HERO PROP REGISTRY — one definition per prop (L102 / [PROP_CONFLICT]).
// heightM/widthM are the REAL sizes: the phone stays real-size (0.15 m)
// even though its CCTV rig is built taller, harbolnas/mau-uduk-gak
// precedent. The kotak shape string differs from episode 2 ONLY by the
// scratch clause (same box, new physical state — see header).
// ---------------------------------------------------------------------------
function registerHeroProps(): void {
  defineHeroProp("bedug_musala", {
    kind: "prop",
    shape: "big horizontal bedug drum on a wooden stand, cream drumheads, rope hangers, iron hoops, kentongan, swinging mallet that strikes the west head",
    colorHex: "#6b4c32",
    heightM: 2.06,
    widthM: 1.1,
  });
  defineHeroProp("sarung_bedug", {
    kind: "prop",
    shape: "sarong draped over the bedug stand rail, dark blue with gold stripes, same cloth as Pak Slamet's sarong",
    colorHex: "#2e4a6b",
    heightM: 0.42,
    widthM: 0.5,
  });
  defineHeroProp("jejak_sandal_basah", {
    kind: "prop",
    shape: "wet sandal footprints in a walking line up the musala steps, dark glossy ovals",
    colorHex: "#20291f",
    heightM: 0.02,
    widthM: 0.27,
  });
  defineHeroProp("hp_cctv", {
    kind: "phone",
    shape: "old phone on a small bamboo tripod as CCTV, glowing REC screen facing west",
    colorHex: "#1a2233",
    heightM: 0.15,
    widthM: 0.075,
  });
  defineHeroProp("garam_hantu", {
    kind: "prop",
    shape: "small tied cloth salt pouch hanging from the bedug stand by a string, pale cloth with a drawstring knot",
    colorHex: "#d9cdb5",
    heightM: 0.14,
    widthM: 0.09,
  });
  defineHeroProp("kotak_loteng_musala", {
    kind: "prop",
    shape: "locked dusty wooden chest, rusty padlock, faded unreadable label, fresh bright scratches beside the padlock",
    colorHex: "#674d31",
    heightM: 0.4,
    widthM: 0.55,
  });
}

// ---------------------------------------------------------------------------
// Mallet swing — the visual "bunyi". Pure function of (frame, shotId):
// strikes in S1 (f4, f11 — "DUNG... DUNG..." under the gasp) and in
// S11 (every 14f from f843 — the bedug sounds AGAIN, no one there).
// Every other shot: the mallet hangs with a faint sway. The S1 second
// strike's fall runs past f15 into the S1->S2 dissolve, which hides it.
// world.ts calls updateBedugProps(f, shotId) from updateScene.
// ---------------------------------------------------------------------------
const MALLET_REST = -0.1; // hanging slightly west of the drumhead
const MALLET_HIT = 0.12; // mallet head touches the west drumhead

function smooth01(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

export function bedugMalletSwingAt(f: number, shotId: number): number {
  const sway = 0.015 * Math.sin(f * 0.06);
  const strikes: number[] = [];
  if (shotId === 1) strikes.push(4, 11);
  else if (shotId === 11) {
    for (let s = 843; s <= 897; s += 14) strikes.push(s);
  } else {
    return MALLET_REST + sway;
  }
  let env = 0;
  for (const s of strikes) {
    const dt = f - s;
    if (dt < 0 || dt > 10) continue;
    // Rise 0-3f, hold 3-4f, fall 4-10f.
    const e = dt < 3 ? smooth01(dt / 3) : dt < 4 ? 1 : 1 - smooth01((dt - 4) / 6);
    env = Math.max(env, e);
  }
  return MALLET_REST + (MALLET_HIT - MALLET_REST) * env + sway * (1 - env);
}

let malletPivot: THREE.Group | null = null;

/** Apply the mallet swing for this frame. No-op before the bedug is built. */
export function updateBedugProps(f: number, shotId: number): void {
  if (malletPivot) malletPivot.rotation.z = bedugMalletSwingAt(f, shotId);
}

// ===========================================================================
// STREET LOCATION — buildBedugProps(root)
// Positions are story.ts Fase 1 lock: bedug centre [4.0, 1.2, -21.0]
// (BEDUG_POS), drum axis along X so the WEST drumhead faces the S1/S11
// macro cameras (west of the bedug, looking east).
// ===========================================================================
export function buildBedugProps(root: THREE.Group): { malletPivot: THREE.Group } {
  registerHeroProps();
  const woodDark = makeToonMat("#4a3524");
  const woodPost = makeToonMat("#7c5438");
  const bambooMat = makeToonMat("#8f7848");
  const ironDark = makeToonMat("#2b2b2b");
  const ropeMat = makeToonMat("#3a3230");

  // =========================================================================
  // 1. BEDUG MUSALA (hero prop + SitePlan signature sig_bedug_dan_kentongan)
  //    Group at [4.0, 0, -21.0]; drum centre local (0, 1.2, 0), axis X,
  //    length 1.1 (west head x -0.55), radius 0.55. Stand: 4 posts +
  //    X-crossbars + Z-beam; drum hangs from the beam by 2 ropes.
  //    Kentongan hangs from the beam at the south end. The mallet hangs
  //    from a peg on the drum's top-west rim and swings in the X-Y plane
  //    so the S1/S11 macros (looking east) see the strike face-on.
  // =========================================================================
  const bedug = new THREE.Group();
  bedug.name = "bedug_musala";
  bedug.position.set(4.0, 0, -21.0);
  const bedugSig = new THREE.Group();
  bedugSig.name = "sig_bedug_dan_kentongan";
  bedug.add(bedugSig);

  // Stand posts (4x, vertical) + X-crossbars + Z-beam.
  for (const px of [-0.42, 0.42] as const) {
    for (const pz of [-0.55, 0.55] as const) {
      bedugSig.add(box(0.09, 1.95, 0.09, woodPost, px, 0.975, pz));
    }
  }
  for (const pz of [-0.55, 0.55] as const) {
    bedugSig.add(box(0.95, 0.08, 0.08, woodPost, 0, 1.95, pz));
  }
  bedugSig.add(box(0.08, 0.08, 1.25, woodDark, 0, 2.02, 0));

  // Drum body (axis X) + iron hoops + cream drumheads.
  const bodyTex = bedugBodyTex("ep3_bedug_body");
  const drumBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 1.1, 18),
    new THREE.MeshLambertMaterial({ map: bodyTex }),
  );
  drumBody.rotation.z = Math.PI / 2;
  drumBody.position.set(0, 1.2, 0);
  drumBody.castShadow = true;
  drumBody.receiveShadow = true;
  bedugSig.add(drumBody);
  for (const hx of [-0.42, 0.42] as const) {
    const hoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.022, 8, 24),
      makeToonMat("#3a3230"),
    );
    hoop.rotation.y = Math.PI / 2;
    hoop.position.set(hx, 1.2, 0);
    hoop.castShadow = true;
    bedugSig.add(hoop);
  }
  // Rim rings at both ends (lashed head rims): they cover the seam
  // between the drum body and the head discs — and, like ep2's paper
  // pins, they are what the zero-thickness head discs intersect, so
  // qa_prop_readability [PROP_FLOATING] can see the heads as attached.
  for (const rx of [-0.545, 0.545] as const) {
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.025, 8, 24),
      makeToonMat("#4a3524"),
    );
    rim.rotation.y = Math.PI / 2;
    rim.position.set(rx, 1.2, 0);
    rim.castShadow = true;
    bedugSig.add(rim);
  }
  const headTex = bedugHeadTex("ep3_bedug_head");
  const headWest = unlitDisc(headTex, 0.54);
  headWest.position.set(-0.551, 1.2, 0);
  headWest.rotation.y = -Math.PI / 2; // faces west (S1/S11 cameras)
  bedugSig.add(headWest);
  const headEastTex = bedugHeadTex("ep3_bedug_head_east");
  const headEast = unlitDisc(headEastTex, 0.54);
  headEast.position.set(0.551, 1.2, 0);
  headEast.rotation.y = Math.PI / 2; // faces east
  bedugSig.add(headEast);
  // Ropes: beam -> drum top (touch the drum surface at z +/-0.30).
  bedugSig.add(strut([0, 2.0, -0.3], [0, 1.66, -0.3], 0.012, ropeMat));
  bedugSig.add(strut([0, 2.0, 0.3], [0, 1.66, 0.3], 0.012, ropeMat));

  // Kentongan: bamboo slit-drum hanging from the Z-beam at the south
  // end, above the drum's south edge (reads in the S3 wide).
  const kentongan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.4, 10),
    makeToonMat("#8a6a45"),
  );
  kentongan.rotation.x = Math.PI / 2;
  kentongan.position.set(0, 1.8, 0.55);
  kentongan.castShadow = true;
  bedugSig.add(kentongan);
  bedugSig.add(box(0.012, 0.03, 0.3, ironDark, -0.088, 1.8, 0.55)); // slit
  bedugSig.add(strut([0, 2.0, 0.35], [0, 1.88, 0.35], 0.004, ropeMat));
  bedugSig.add(strut([0, 2.0, 0.55], [0, 1.88, 0.55], 0.004, ropeMat));

  // Pemukul (mallet): peg on the drum's top-west rim, pivot at the peg's
  // west end; handle + padded cloth head hang 0.68 m below the pivot.
  // At rest the head sits ~0.13 m west of the drumhead; a strike swings
  // it east into the head (rotation.z MALLET_REST -> MALLET_HIT).
  const peg = cyl(0.015, 0.015, 0.14, woodDark, -0.62, 1.72, 0, 6);
  peg.rotation.z = Math.PI / 2; // horizontal, along X
  bedugSig.add(peg);
  const pivot = new THREE.Group();
  pivot.name = "bedug_mallet_pivot";
  pivot.position.set(-0.68, 1.72, 0);
  pivot.rotation.z = MALLET_REST;
  const handle = cyl(0.018, 0.014, 0.68, makeToonMat("#8a5a34"), 0, -0.34, 0, 8);
  pivot.add(handle);
  const malletHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 10, 8),
    makeToonMat("#d9cdb5"),
  );
  malletHead.scale.set(1, 1.25, 1);
  malletHead.position.set(0, -0.68, 0);
  malletHead.castShadow = true;
  pivot.add(malletHead);
  bedugSig.add(pivot);
  malletPivot = pivot;
  root.add(bedug);

  // Low bamboo rail between the south legs (the sarong drapes over it).
  // NOTE: the rail is stand furniture (part of the bedug group); the
  // cloth itself is the separate sarung_bedug group below.
  bedugSig.add(
    (() => {
      const rail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.84, 8),
        bambooMat,
      );
      rail.rotation.z = Math.PI / 2;
      rail.position.set(0, 0.42, 0.55);
      rail.castShadow = true;
      return rail;
    })(),
  );

  // =========================================================================
  // 2. SARUNG BEDUG (S8 macro)
  //    Draped over the low rail at world [3.9, 0, -20.45]: two cloth
  //    panels (south face toward the S8 camera) + a fold roll on the
  //    rail. SAME cloth as Pak Slamet (SARUNG_SLAMET_* constants).
  // =========================================================================
  const sarung = new THREE.Group();
  sarung.name = "sarung_bedug";
  sarung.position.set(3.9, 0, -20.45);
  const clothTex = sarungTex("ep3_sarung_bedug", SARUNG_SLAMET_BASE, SARUNG_SLAMET_ACCENT);
  const clothMat = new THREE.MeshLambertMaterial({ map: clothTex, side: THREE.DoubleSide });
  const panelSouth = new THREE.Mesh(sarongGeo(0.5, 0.4), clothMat);
  panelSouth.position.set(0, 0.42, -0.02);
  panelSouth.castShadow = true;
  sarung.add(panelSouth);
  const panelNorth = new THREE.Mesh(sarongGeo(0.5, 0.4), clothMat);
  panelNorth.position.set(0, 0.42, 0.02);
  panelNorth.castShadow = true;
  sarung.add(panelNorth);
  const foldRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8),
    clothMat,
  );
  foldRoll.rotation.z = Math.PI / 2;
  foldRoll.position.set(0, 0.44, 0);
  foldRoll.castShadow = true;
  sarung.add(foldRoll);
  root.add(sarung);

  // =========================================================================
  // 3. JEJAK SANDAL BASAH (S9 macro)
  //    Five wet footprints walking north up the musala steps (see the
  //    stair dependency in the header): one per tread, alternating
  //    feet, 0.30 m stride. P3 sits exactly on the S9 macro target
  //    [2.5, 0.3, -19.0]. Prints are 0.006 m above their surface; the
  //    wet look is a dark low-roughness standard material (sheen under
  //    the sodium lamp + flashlight).
  // =========================================================================
  const jejak = new THREE.Group();
  jejak.name = "jejak_sandal_basah";
  const wetMat = new THREE.MeshStandardMaterial({
    color: "#20291f",
    roughness: 0.25,
    metalness: 0.05,
  });
  const printGeo = footprintGeo();
  const prints: Array<{ p: V3; yaw: number }> = [
    { p: [2.43, 0.006, -18.4], yaw: 0.1 }, // ground, left (stair foot)
    { p: [2.57, 0.156, -18.7], yaw: -0.1 }, // step 1 (top 0.15)
    { p: [2.43, 0.306, -19.0], yaw: 0.1 }, // step 2 (top 0.30) — S9 target
    { p: [2.57, 0.456, -19.3], yaw: -0.1 }, // step 3 (top 0.45)
    { p: [2.43, 0.456, -19.6], yaw: 0.1 }, // serambi floor (y 0.45)
  ];
  for (const { p, yaw } of prints) {
    const holder = new THREE.Group();
    holder.position.set(p[0], 0, p[2]);
    holder.rotation.y = yaw;
    const print = new THREE.Mesh(printGeo, wetMat);
    print.rotation.x = -Math.PI / 2;
    print.position.y = p[1];
    print.receiveShadow = true;
    holder.add(print);
    jejak.add(holder);
  }
  root.add(jejak);

  // =========================================================================
  // 4. HP CCTV (S6 setup, S7-S9 mounted, S10 held again — 2D)
  //    Resting state: old phone on a small bamboo tripod at
  //    [3.3, 0, -20.35], screen facing WEST (toward the street cameras)
  //    with the glowing REC texture. The phone itself is real-size
  //    (0.075 x 0.15 m); the tripod lifts it to ~0.5 m so it reads in
  //    the S3/S7 wides. In hand (S6/S10) it is the stock 2D HeldProp
  //    { kind: "phone" } in toon.ts — never a 3D socket attach.
  // =========================================================================
  const hp = new THREE.Group();
  hp.name = "hp_cctv";
  hp.position.set(3.3, 0, -20.35);
  // Tripod: three splayed bamboo legs + head block.
  for (const ang of [Math.PI / 2, (7 * Math.PI) / 6, (11 * Math.PI) / 6] as const) {
    const fx = Math.cos(ang) * 0.16;
    const fz = Math.sin(ang) * 0.16;
    hp.add(strut([0, 0.42, 0], [fx, 0, fz], 0.015, bambooMat));
  }
  hp.add(box(0.06, 0.05, 0.06, woodDark, 0, 0.44, 0));
  // Phone: dark body, tilted back slightly (screen normal tips up
  // toward the elevated street cameras), screen west.
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(0, 0.52, 0);
  phoneGroup.rotation.z = -0.15;
  phoneGroup.add(box(0.012, 0.15, 0.075, makeToonMat("#1a2233"), 0, 0, 0));
  const screenTex = cctvScreenTex("ep3_hp_cctv_screen");
  const screen = textPlane(screenTex, 0.065, 0.13);
  screen.position.set(-0.008, 0, 0);
  screen.rotation.y = -Math.PI / 2; // faces west
  phoneGroup.add(screen);
  // Two tiny screen screws (ep2 paper-pin pattern): a zero-thickness
  // plane proud of the body intersects nothing on its own, so the
  // screws bridge screen <-> body for [PROP_FLOATING].
  for (const sz of [-0.028, 0.028] as const) {
    const screw = new THREE.Mesh(
      new THREE.SphereGeometry(0.007, 8, 6),
      ironDark,
    );
    screw.position.set(-0.007, 0.058, sz);
    phoneGroup.add(screw);
  }
  hp.add(phoneGroup);
  root.add(hp);

  // =========================================================================
  // 5. GARAM HANTU (S6, held by Pak RT — 2D)
  //    Resting state: the salt pouch hangs by its string from the
  //    bedug stand's south X-crossbar at world [4.15, ~1.55, -20.45]
  //    (string top inside the crossbar, pouch below; east of the
  //    kentongan so the string never crosses it, and directly behind
  //    the drum from the S1/S11 macro cameras so the hook stays clean).
  //    Pale cloth, tied neck, knot — the same pouch Pak RT grabs in S6
  //    (in hand it is a 2D custom HeldProp in toon.ts).
  // =========================================================================
  const garam = new THREE.Group();
  garam.name = "garam_hantu";
  garam.position.set(4.15, 0, -20.45);
  garam.add(strut([0, 1.96, 0], [0, 1.58, 0], 0.004, ropeMat));
  const pouch = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 10, 8),
    makeToonMat("#d9cdb5"),
  );
  pouch.scale.set(1, 1.4, 1);
  pouch.position.set(0, 1.55, 0);
  pouch.castShadow = true;
  garam.add(pouch);
  garam.add(cyl(0.02, 0.024, 0.03, makeToonMat("#8a6a45"), 0, 1.62, 0, 8)); // tied neck
  root.add(garam);

  return { malletPivot: pivot };
}

// ===========================================================================
// MUSALA INTERIOR — buildBedugMusalaProps(interiorRoot)
// LOCAL coordinates (a different group from the street root — world.ts
// adds this to the per-shot .visible interior group, never co-visible
// with the street, L090). Loft floor y 2.4; the box sits on it.
// The rak sandal santri (SitePlan signature) is the WORLD worker's —
// it is NOT built here.
// ===========================================================================
export function buildBedugMusalaProps(interiorRoot: THREE.Group): void {
  registerHeroProps();
  const woodDark = makeToonMat("#4a3524");
  const ironRust = makeToonMat("#4a3a30");
  const rustMat = makeToonMat("#7a5230");
  const rustDark = makeToonMat("#5d3d26");
  const chestWood = makeToonMat("#674d31");
  const lidWood = makeToonMat("#5d4128");

  // =========================================================================
  // 6. KOTAK LOTENG MUSALA (season mystery — S17/S18/S19)
  //    SAME box as episode 2 (body 0.55 x 0.34 x 0.4, lid, iron bands,
  //    hasp + rusty padlock, faded UNREADABLE label, dust on the lid),
  //    local [0, 2.6, -3.0] — body bottom on the loft floor y 2.4.
  //    EP 3 ADDITION: FRESH SCRATCHES beside the padlock — three bright
  //    unlit gouges + one nick, embedded in the front face just right
  //    of the hasp (clear of the iron band at x 0.155 and of the label
  //    below). Fresh pale wood #e8d9b0 vs dark chest #674d31: RGB
  //    distance ~229 — they MUST read in S18/S19 (verified by
  //    projection, not by a small still — L060).
  // =========================================================================
  const kotak = new THREE.Group();
  kotak.name = "kotak_loteng_musala";
  kotak.position.set(0, 2.6, -3.0);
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
  const labelTex = fadedLabelTex("ep3_kotak_label_pudar");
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
  // FRESH SCRATCHES (ep 3) — bright unlit fresh-wood gouges, embedded
  // in the front face just right of the hasp. Depth 0.01 centred at
  // z 0.203: back inside the chest wood (face 0.20), front 0.008 proud.
  const scratchMat = new THREE.MeshBasicMaterial({ color: "#e8d9b0" });
  const gouges: Array<{ x: number; y: number; len: number; rot: number }> = [
    { x: 0.095, y: 0.04, len: 0.085, rot: 0.3 },
    { x: 0.12, y: 0.02, len: 0.065, rot: 0.22 },
    { x: 0.14, y: 0.055, len: 0.05, rot: 0.38 },
  ];
  for (const gd of gouges) {
    const gouge = box(0.01, gd.len, 0.01, scratchMat, gd.x, gd.y, 0.203);
    gouge.rotation.z = gd.rot;
    kotak.add(gouge);
  }
  const nick = box(0.03, 0.008, 0.01, scratchMat, 0.12, -0.045, 0.203);
  nick.rotation.z = -0.15;
  kotak.add(nick);
  interiorRoot.add(kotak);
}
