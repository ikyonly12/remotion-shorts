// Kurma di Pintu Pak RT — props.ts (Worker PROPS).
// Builds ONLY the placed 3D hero props for this episode. World / house /
// musala shell / cutaway rig / characters live with the sibling workers
// (world.ts, cutaway.ts, toon.ts HeldProps). Called by world.ts as
// buildKurmaProps(root) for the street location; world.ts MUST call
// updateKurmaProps(f, shotId) from updateScene every frame (the sobekan
// tracks Pak RT's walk in S15 and flips between shots).
//
// Fase 1 is LOCKED: every position below is copied from story.ts
// (BUNGKUS_POS / PAK_RT_DOOR / PAK_SLAMET_BASE / DOOR_POS — imported,
// never redeclared; breakdown.ts Fase 2 WAJIB memakai nilai yang sama).
// The sobekan IS the bungkus wrapper: the same torn old notebook page,
// "BUAT PAK RT" on one face, the partial checklist on the other. In
// S4-S11 it is the folded packet on the step (bungkus_kurma group);
// in S14-S17 it is the unfolded sheet in Pak RT's hand
// (sobekan_checklist group). The bungkus group hides when the sobekan
// appears (visibility windows below) — one physical page, two states,
// never both on screen.
//
// Group naming (L-MUS-012 / qa_prop_readability): every hero prop is
// built in a group named exactly after its defineHeroProp id, so the
// gate can locate it. kotak_loteng_musala is NOT built here and NOT
// registered: the box does NOT appear in this episode (only named in
// the CTA); the ep 4 clue is the torn paper, not the box.
//
// NOTES FOR THE WORLD WORKER (world.ts):
// - Import ./props.ts; call buildKurmaProps(wStreet); call
//   updateKurmaProps(f, shotId) from updateScene every frame.
// - VISIBILITY WINDOWS (per-shot .visible toggles; the gate parses
//   them from world.ts source, so write them as `<group>.visible =`
//   assignments keyed on shotId):
//     bungkus_kurma: visible S4, S5, S6, S7, S8, S9, S10, S11.
//       HIDDEN S14-S17 (the wrapper is in RT's hand as the sobekan).
//     tepung_jejak: visible S9, S10, S11 ONLY. HIDDEN in S5 (the
//       flour trap is scattered the night AFTER the first kurma
//       morning — flour in S5 would be a continuity error).
//     sobekan_checklist: visible S14, S15, S16, S17 ONLY.
//     pemukul_bedug: visible S1, S2, S3 ONLY (held by Pak Slamet).
//     garam_hantu: visible S7, S8, S9, S10, S11. HIDDEN S4-S6: in S4
//       Pak RT holds the pouch in 2D (toon.ts HeldProp) — a 3D pouch
//       on the peg in the same shot would be a DUPLICATE. Staging:
//       after the S6 gasp he hangs the salt by the front door as a
//       ghost-ward (ep 3 callback) before walking out in S7.
// - DEPENDENCY — TANGGA PINTU (bungkus_kurma + tepung_jejak): the
//   doorstep top MUST be y = 0.15 over x -0.2..1.2, z -8.6..-8.0
//   (BUNGKUS_POS y). The tray bottom sits 0.002 m above it; the flour
//   disc bottom sits exactly on it. If the real step lands at another
//   height, move both groups with it (qa_prop_readability
//   [PROP_FLOATING] will fail otherwise).
// - DEPENDENCY — PINTU (sobekan_checklist, S14 only): the closed door
//   panel's front face MUST be z = -7.95 (slab z -8.05..-7.95,
//   x 0.05..0.95, y 0..2.1) and the door MUST be CLOSED from S7 on.
//   The S14 sheet back is embedded 0.001 m into that face (the paper
//   is held flat against the door to read it — the S14 macro has NO
//   actor, the paper carries the shot). If the real door face lands
//   elsewhere, shift the sobekan group's z so the back stays embedded
//   0.001-0.003 m. An OPEN door in S14 leaves the paper floating.
//   The door is OPEN in S4-S6 (he opens it, sees the kurma): park
//   the open panel clear of the S5/S10/S11 sightlines (against the
//   inside wall, north of the doorway) — the S5 macro looks through
//   the doorway at the step, and the S11 macro looks steeply down
//   through it.
// - DEPENDENCY — DINDING (garam_hantu): the house front wall face
//   MUST be z = -8.0 at the east doorpost (x ~1.02). The peg spans
//   z -8.06..-7.94, embedded 0.06 m into the wall.
// - HELD PROPS (2D-welded HeldProp in toon.ts, [V3.3_HANDHELD_2D_ONLY]):
//   garam in hand (S4) = { kind: "custom", draw } (pale cloth pouch
//   #d9cdb5 + tie #8a6a45, ~16u wide x 22u tall — the SAME pouch as
//   ep 3's SALT_PHONE_PROP draw; there is no stock "salt" kind).
//   The 3D garam_hantu group below is the RESTING state only (hanging
//   on the peg by the door). world.ts passes the 2D HeldProp to
//   makeHero("pak_rt", ...) in S4 ONLY.
// - PEMUKUL (3D, NOT 2D): the mallet in Pak Slamet's hand IS the 3D
//   pemukul_bedug group below, staged at the documented hand point
//   SLAMET_HAND ([2.32, 1.02, -18.88]). toon.ts must NOT draw a second
//   2D mallet for Slamet in S1-S3; the hand grip is drawn around that
//   point. Slamet stands still through S1-S3 (caught, confessing),
//   so the static mallet tracks the hand; any hand-bob mismatch is a
//   stills-check item, not a second mallet.
// - SOBEKAN (3D, NOT 2D): the paper in S14-S17 is the 3D
//   sobekan_checklist group, tracked by updateKurmaProps. toon.ts
//   must NOT draw a 2D paper in Pak RT's hand in S14-S17 (would
//   double the paper). The S14 macro has NO actor.
// - The S9 flour visibility is MARGINAL by the story.ts camera
//   (speakerCloseShot looks at head height; the flour sits at the
//   bottom frame edge at u=0 and drifts out by u=1 — measured in the
//   harness, see comms/muse.md). The gate still passes via the S11
//   macro, but the S9 re-hook beat wants the flour + prints IN frame:
//   coordinator/story decision, story.ts is locked (not this file).
//
// Legibility (L060): every text face is a FrontSide plane whose
// texture has repeat.x = 1 — never a flipped canvas, never a mirrored
// plane. The "BUAT PAK RT" back plane is rotated y = PI (it faces
// north) — a 180-degree yaw shows the texture correctly from behind,
// it does NOT mirror it (verified by high-magnification glyph
// inspection, never judged from a small still). Text planes sit
// 0.0005 m proud of their backing and are bridged to it by tiny pin
// spheres (ep2 paper-pin / ep3 hp-screw pattern) so
// qa_prop_readability [PROP_FLOATING] can see them as attached.
// The checklist numbers "1." / "2." / "3." are crisp glyphs; the
// words after them are DELIBERATELY faded wavy strokes (the writing
// is too old to read — the story says "kayak potongan checklist",
// and the CTA asks viewers to guess the contents).
//
// NIGHT (sodium_vapor_night, S1-S6) + DAY (god rays, S7-S17): unlit
// faces (note text, checklist) read in any light; bodies are Lambert
// toon mats in light warm colours (cream paper, pale pouch, bright
// raffia) so the sodium wash never turns a hero prop into a dark
// blob. The flour is near-white #f5f0e0; the footprints pressed into
// it are darker (#cbb98f child, #b3a284 adult) so they read as marks,
// not as clean floor.
import * as THREE from "three";
import { defineHeroProp } from "../../core/heroProps";
import { NOINK } from "../../core/ink";
import { ctex } from "../../core/paint";
import { makeToonMat } from "../../core/props";
import {
  BUNGKUS_POS,
  DOOR_POS,
  PAK_RT_DOOR,
  PAK_SLAMET_BASE,
  SHOTS,
} from "./story";

// ---------------------------------------------------------------------------
// Local helpers (episode-local, same shape as the shipped precedents).
// ---------------------------------------------------------------------------

type V3 = [number, number, number];

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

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

/** Thin cylinder between two points (strings, ropes, mallet handle). */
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

/** Tiny pin sphere bridging a proud text plane to its backing
 *  (ep2 paper-pin / ep3 hp-screw pattern): a zero-thickness plane
 *  proud of its body intersects nothing on its own, so the pins
 *  bridge plane <-> backing for [PROP_FLOATING]. */
function pin(
  x: number,
  y: number,
  z: number,
  material: THREE.Material,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

// ---------------------------------------------------------------------------
// Staging constants (single source of truth for the world/toon workers).
// ---------------------------------------------------------------------------

/** Pak Slamet's right hand in S1-S3 (held mallet grip point). Base
 *  PAK_SLAMET_BASE [2.0, 0, -19.0] + hand NORTH-EAST of the body
 *  (he faces north-east, toward the bedug he was playing), at chest
 *  height — he is caught HOLDING THE MALLET UP, frozen mid-gesture.
 *  The hand MUST sit north of his base: the S1 camera is 0.9 m from
 *  his face with a tight 44 deg fov, so anything south (toward the
 *  camera) or east of his chest projects off-frame right — the
 *  north-east hand lands at NDC x ~0.29 in S1, left of his face,
 *  fully in frame (measured in the harness). A hand at hip height
 *  falls below the S1 frame (look y 1.45, half-vfov 22 deg). */
export const SLAMET_HAND: V3 = [
  PAK_SLAMET_BASE[0] + 0.2,
  1.35,
  PAK_SLAMET_BASE[2] - 0.2,
];

/** Garam peg on the east doorpost (wall face z = -8.0; peg embeds
 *  0.06 m into the wall). The pouch hangs below it on a string. */
export const GARAM_HOOK: V3 = [1.02, 1.5, -7.94];

/** Sobekan S14 position: sheet centre, back embedded 0.001 m into
 *  the closed door panel (front face z = -7.95). */
export const SOBEKAN_S14_POS: V3 = [PAK_RT_DOOR[0], 1.2, DOOR_POS[2] + 0.051];

/** Per-shot visibility windows (world.ts toggles .visible on these). */
export const KURMA_PROP_SHOTS: Record<string, number[]> = {
  bungkus_kurma: [4, 5, 6, 7, 8, 9, 10, 11],
  tepung_jejak: [9, 10, 11],
  sobekan_checklist: [14, 15, 16, 17],
  pemukul_bedug: [1, 2, 3],
  garam_hantu: [7, 8, 9, 10, 11],
};

/** 2D HeldProp spec for the salt pouch in Pak RT's hand (S4 only).
 *  The world worker builds the HeldProp in world.ts (ep3
 *  SALT_PHONE_PROP precedent): pale cloth pouch #d9cdb5 + tie
 *  #8a6a45, ~16u wide x 22u tall, dangling from the wrist on a
 *  string. There is no stock "salt" kind. */
export const GARAM_HANTU_2D = {
  pouchCol: "#d9cdb5",
  tieCol: "#8a6a45",
  widthU: 16,
  heightU: 22,
} as const;

// ---------------------------------------------------------------------------
// Textures (draw callbacks exported pure so the glyph harness can run
// them on a REAL canvas at high magnification — L060: never judge
// text from a small still).
// ---------------------------------------------------------------------------

/** "BUAT PAK RT" as a handwritten note: two stacked lines, fitted to
 *  the canvas. Dark old ink on cream paper + a hand-drawn underline.
 *  Same layout on the bungkus flap and on the sobekan back (one note,
 *  one hand). */
export function drawBuatPakRt(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  g.fillStyle = "#efe3c2";
  g.fillRect(0, 0, w, h);
  // Age stains.
  g.fillStyle = "rgba(120,95,60,0.10)";
  g.beginPath();
  g.ellipse(w * 0.18, h * 0.16, w * 0.12, h * 0.1, 0.4, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(w * 0.85, h * 0.85, w * 0.14, h * 0.11, -0.3, 0, Math.PI * 2);
  g.fill();
  // Two lines, each fitted to 88% of the width.
  const lines = ["BUAT", "PAK RT"];
  g.fillStyle = "#2e2118";
  g.textAlign = "center";
  g.textBaseline = "middle";
  lines.forEach((line, i) => {
    let size = Math.floor(h * 0.34);
    g.font = `900 ${size}px Arial, Helvetica, sans-serif`;
    const tw = g.measureText(line).width;
    if (tw > w * 0.88) {
      size = Math.floor((size * w * 0.88) / tw);
      g.font = `900 ${size}px Arial, Helvetica, sans-serif`;
    }
    g.fillText(line, w / 2, h * (0.28 + i * 0.44));
  });
  // Hand-drawn underline under the second line.
  g.strokeStyle = "#2e2118";
  g.lineWidth = Math.max(3, Math.round(h * 0.018));
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(w * 0.18, h * 0.92);
  g.bezierCurveTo(w * 0.4, h * 0.89, w * 0.62, h * 0.94, w * 0.84, h * 0.9);
  g.stroke();
}

function buatPakRtTex(key: string, w: number, h: number): THREE.CanvasTexture {
  return ctex(key, w, h, (g) => drawBuatPakRt(g, w, h));
}

/** The torn checklist: crisp "1." / "2." (+ a faint "3." cut by the
 *  tear) in old serif ink, each followed by a FADED wavy stroke — the
 *  words are too old to read, only the numbers survive. Faint ruled
 *  notebook lines + stains + a fold crease. */
export function drawChecklist(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  g.fillStyle = "#d9c9a3";
  g.fillRect(0, 0, w, h);
  // Age stains.
  g.fillStyle = "rgba(90,70,45,0.14)";
  g.beginPath();
  g.ellipse(w * 0.22, h * 0.12, w * 0.16, h * 0.08, 0.4, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.ellipse(w * 0.8, h * 0.68, w * 0.18, h * 0.1, -0.3, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "rgba(70,55,35,0.10)";
  g.fillRect(0, 0, w, Math.round(h * 0.02));
  // Torn top edge: darker fibres along the binding tear.
  g.fillStyle = "rgba(90,70,45,0.25)";
  for (let x = 0; x < w; x += 14) {
    g.fillRect(x, 0, 5, 4 + ((x * 7) % 9));
  }
  // Faint ruled notebook lines.
  g.strokeStyle = "rgba(90,110,140,0.22)";
  g.lineWidth = 2;
  for (const fy of [0.27, 0.47, 0.67]) {
    g.beginPath();
    g.moveTo(w * 0.06, h * fy + 18);
    g.lineTo(w * 0.94, h * fy + 18);
    g.stroke();
  }
  // Fold crease, diagonal.
  g.strokeStyle = "rgba(0,0,0,0.07)";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(w * 0.08, h * 0.98);
  g.lineTo(w * 0.5, h * 0.55);
  g.stroke();
  // Numbered lines: crisp number, faded wavy "writing" after it.
  const rows: Array<{ num: string; y: number; alpha: number }> = [
    { num: "1.", y: 0.27, alpha: 1 },
    { num: "2.", y: 0.47, alpha: 1 },
    { num: "3.", y: 0.67, alpha: 0.35 },
  ];
  for (const row of rows) {
    const y = h * row.y;
    g.globalAlpha = row.alpha;
    g.fillStyle = "#3a2c1e";
    g.font = `700 ${Math.round(h * 0.075)}px Georgia, 'Times New Roman', serif`;
    g.textAlign = "left";
    g.textBaseline = "middle";
    g.fillText(row.num, w * 0.08, y);
    // Faded wavy stroke where the old words were.
    g.strokeStyle = "rgba(58,44,30,0.45)";
    g.lineWidth = 5;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(w * 0.24, y);
    g.bezierCurveTo(w * 0.38, y - 9, w * 0.5, y + 9, w * 0.64, y - 3);
    g.bezierCurveTo(w * 0.74, y - 7, w * 0.82, y + 4, w * 0.9, y);
    g.stroke();
    g.globalAlpha = 1;
  }
}

function checklistTex(key: string): THREE.CanvasTexture {
  return ctex(key, 512, 566, (g) => drawChecklist(g, 512, 566));
}

/** One child footprint: sole outline (narrow heel, wide ball),
 *  0.27 m long along local +y (north after the flat rotation).
 *  Child prints use scale 0.6 (0.16 m); the adult print full size. */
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

/** Torn old notebook page outline: 0.20 x 0.22 m, wavy edges, three
 *  binding-tear notches on the top edge, one V-notch tear on the
 *  left edge, jagged torn bottom edge. */
function sobekanShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-0.1, 0.108);
  s.lineTo(-0.08, 0.111);
  s.lineTo(-0.06, 0.107);
  s.lineTo(-0.05, 0.102);
  s.lineTo(-0.04, 0.109);
  s.lineTo(-0.02, 0.11);
  s.lineTo(0, 0.106);
  s.lineTo(0.01, 0.101);
  s.lineTo(0.02, 0.109);
  s.lineTo(0.04, 0.111);
  s.lineTo(0.06, 0.107);
  s.lineTo(0.07, 0.102);
  s.lineTo(0.08, 0.11);
  s.lineTo(0.1, 0.108);
  s.lineTo(0.101, 0.08);
  s.lineTo(0.098, 0.05);
  s.lineTo(0.102, 0.02);
  s.lineTo(0.099, -0.02);
  s.lineTo(0.101, -0.06);
  s.lineTo(0.098, -0.09);
  s.lineTo(0.1, -0.108);
  s.lineTo(0.07, -0.109);
  s.lineTo(0.05, -0.113);
  s.lineTo(0.03, -0.107);
  s.lineTo(0.01, -0.112);
  s.lineTo(-0.01, -0.108);
  s.lineTo(-0.03, -0.113);
  s.lineTo(-0.05, -0.107);
  s.lineTo(-0.07, -0.111);
  s.lineTo(-0.09, -0.108);
  s.lineTo(-0.1, -0.11);
  s.lineTo(-0.101, -0.08);
  s.lineTo(-0.099, -0.05);
  s.lineTo(-0.1, -0.02);
  s.lineTo(-0.088, 0);
  s.lineTo(-0.085, 0.02);
  s.lineTo(-0.098, 0.04);
  s.lineTo(-0.101, 0.07);
  s.lineTo(-0.099, 0.09);
  s.closePath();
  return s;
}

// ---------------------------------------------------------------------------
// HERO PROP REGISTRY — one definition per prop (L102 / [PROP_CONFLICT]).
// heightM/widthM are the REAL sizes. garam_hantu keeps ep 3's exact
// spec (same physical pouch, same state — the registry is per-process
// so this cannot conflict with ep 3's definition at runtime).
// kotak_loteng_musala is DELIBERATELY NOT registered: it does not
// appear in this episode.
// ---------------------------------------------------------------------------
function registerHeroProps(): void {
  defineHeroProp("bungkus_kurma", {
    kind: "prop",
    shape:
      "small folded paper packet of 3 dates on the doorstep, standing note flap 'BUAT PAK RT', colourful raffia strings + bow",
    colorHex: "#e3d3ae",
    heightM: 0.09,
    widthM: 0.2,
  });
  defineHeroProp("tepung_jejak", {
    kind: "prop",
    shape:
      "flour scattered on the doorstep with a small poured heap, small child footprints and one big adult footprint pressed in",
    colorHex: "#f5f0e0",
    heightM: 0.05,
    widthM: 0.84,
  });
  defineHeroProp("sobekan_checklist", {
    kind: "prop",
    shape:
      "torn old notebook page, checklist '1. ... 2. ...' in faded old handwriting on one side, 'BUAT PAK RT' on the other, torn top edge",
    colorHex: "#d9c9a3",
    heightM: 0.22,
    widthM: 0.2,
  });
  defineHeroProp("pemukul_bedug", {
    kind: "prop",
    shape:
      "wooden bedug mallet with padded cloth head, held in Pak Slamet's right hand, grip wrap at the hand",
    colorHex: "#8a5a34",
    heightM: 0.68,
    widthM: 0.13,
  });
  defineHeroProp("garam_hantu", {
    kind: "prop",
    shape:
      "small tied cloth salt pouch hanging from the bedug stand by a string, pale cloth with a drawstring knot",
    colorHex: "#d9cdb5",
    heightM: 0.14,
    widthM: 0.09,
  });
}

// ---------------------------------------------------------------------------
// Per-frame update — the sobekan tracks Pak RT (world.ts calls this
// from updateScene every frame). The mallet is static (Slamet stands
// still through S1-S3). Other shots: the group stays at its S14
// position; world.ts hides it outside S14-S17 via .visible.
// ---------------------------------------------------------------------------
let sobekanGroup: THREE.Group | null = null;

export function updateKurmaProps(f: number, shotId: number): void {
  if (!sobekanGroup) return;
  if (shotId === 14) {
    sobekanGroup.position.set(...SOBEKAN_S14_POS);
    sobekanGroup.rotation.set(0, 0, 0);
  } else if (shotId === 15) {
    const s = SHOTS.find((x) => x.id === 15) ?? SHOTS[0];
    const walkU = Math.max(0, Math.min(1, (f - s.a) / Math.max(1, s.b - s.a)));
    // Same walk as story.ts S15 (actor z -8.0 -> -10.0); the paper
    // rides 0.12 m in front of his chest (north, toward the camera).
    sobekanGroup.position.set(PAK_RT_DOOR[0], 1.2, lerp(-8.0, -10.0, walkU) - 0.12);
    sobekanGroup.rotation.set(0, Math.PI, 0); // checklist faces north
  } else if (shotId === 16) {
    // End of the walk, paper lowered in his hand, still facing north.
    sobekanGroup.position.set(PAK_RT_DOOR[0], 1.0, -10.12);
    sobekanGroup.rotation.set(0, Math.PI, 0);
  } else if (shotId === 17) {
    // Back at the door for the CTA; checklist faces south (camera).
    sobekanGroup.position.set(PAK_RT_DOOR[0], 1.2, DOOR_POS[2] + 0.1);
    sobekanGroup.rotation.set(0, 0, 0);
  }
}

// ===========================================================================
// STREET LOCATION — buildKurmaProps(root)
// Positions are story.ts Fase 1 lock (imported above): the doorstep is
// y = 0.15 at [0.5, -8.3]; the door is at z = -8.0; Pak Slamet stands
// at [2.0, 0, -19.0] by the musala. All groups below are LOCAL to
// those anchors.
// ===========================================================================
export function buildKurmaProps(root: THREE.Group): {
  sobekan: THREE.Group;
  mallet: THREE.Group;
} {
  registerHeroProps();
  const paperMat = makeToonMat("#e3d3ae");
  const paperOldMat = makeToonMat("#d9c9a3");
  const dateMat = makeToonMat("#5a3018");
  const dateDarkMat = makeToonMat("#3a1e0e");
  const woodMat = makeToonMat("#8a5a34");
  const gripMat = makeToonMat("#6b4a2a");
  const clothMat = makeToonMat("#d9cdb5");
  const clothDarkMat = makeToonMat("#b8a888");
  const tieMat = makeToonMat("#8a6a45");
  const raffiaRed = makeToonMat("#d94f3d");
  const raffiaYellow = makeToonMat("#e8c95a");
  const raffiaGreen = makeToonMat("#3f7a4e");
  const flourMat = new THREE.MeshLambertMaterial({ color: "#f5f0e0" });
  const printChildMat = new THREE.MeshLambertMaterial({ color: "#cbb98f" });
  const printAdultMat = new THREE.MeshLambertMaterial({ color: "#b3a284" });
  const pinMat = makeToonMat("#6b5a34");

  // =========================================================================
  // 1. BUNGKUS KURMA (S4 wide, S5 macro hero, S6 gasp CU edge, S10
  //    macro rafia, S11 macro jejak+kurma)
  //    Group at BUNGKUS_POS [0.5, 0.15, -8.3] (step top). A shallow
  //    folded paper tray (sides only 0.012 high so the dates poke
  //    above them at the S5 grazing angle) holding 3 dates, crossed
  //    by 3 colourful raffia strings + a bow, with the note flap
  //    standing at the north edge, tilted back 20 degrees so the
  //    "BUAT PAK RT" text faces the south cameras nearly head-on.
  //    The tray bottom sits 0.002 m above the step (0.002 m INTO the
  //    flour when the trap is out — S10/S11).
  // =========================================================================
  const bungkus = new THREE.Group();
  bungkus.name = "bungkus_kurma";
  bungkus.position.set(...BUNGKUS_POS);
  // Tray: bottom sheet + 3 low side flaps (north side is the note flap).
  bungkus.add(box(0.2, 0.004, 0.16, paperMat, 0, 0.002, 0));
  bungkus.add(box(0.2, 0.012, 0.004, paperMat, 0, 0.01, 0.078)); // south
  bungkus.add(box(0.004, 0.012, 0.152, paperMat, -0.098, 0.01, 0)); // west
  bungkus.add(box(0.004, 0.012, 0.152, paperMat, 0.098, 0.01, 0)); // east
  // 3 dates in a row, slight fan (the "always 3" clue).
  const dateGeo = new THREE.SphereGeometry(0.022, 12, 10);
  const dates: Array<{ p: V3; yaw: number }> = [
    { p: [-0.055, 0.014, -0.012], yaw: 0.2 },
    { p: [0, 0.014, 0.005], yaw: -0.1 },
    { p: [0.055, 0.014, -0.008], yaw: 0.15 },
  ];
  for (const { p, yaw } of dates) {
    const d = new THREE.Mesh(dateGeo, dateMat);
    d.scale.set(1, 0.45, 0.4);
    d.position.set(p[0], p[1], p[2]);
    d.rotation.y = yaw;
    d.castShadow = true;
    bungkus.add(d);
    // Centre crease on each date.
    const crease = box(0.036, 0.002, 0.003, dateDarkMat, p[0], 0.0235, p[2]);
    crease.rotation.y = yaw;
    bungkus.add(crease);
  }
  // Raffia strings across the tray (red / yellow / green — the
  // "tali mainan anak" re-watch clue), lying on the dates.
  const stringCols = [raffiaRed, raffiaYellow, raffiaGreen];
  for (let i = 0; i < 3; i++) {
    const z = -0.04 + i * 0.04;
    bungkus.add(strut([-0.098, 0.0275, z], [0.098, 0.0275, z], 0.0035, stringCols[i]));
  }
  // Bow: two standing loops at the tray centre.
  const bowGeo = new THREE.TorusGeometry(0.016, 0.0035, 6, 12, Math.PI);
  const loop1 = new THREE.Mesh(bowGeo, raffiaRed);
  loop1.position.set(-0.012, 0.03, 0);
  loop1.rotation.z = 0.5;
  loop1.castShadow = true;
  bungkus.add(loop1);
  const loop2 = new THREE.Mesh(bowGeo, raffiaYellow);
  loop2.position.set(0.012, 0.03, 0);
  loop2.rotation.set(0.5, 0.6, -0.5);
  loop2.castShadow = true;
  bungkus.add(loop2);
  // Note flap: north edge, tilted back 20 degrees (top toward north).
  const flap = new THREE.Group();
  flap.position.set(0, 0.004, -0.078);
  flap.rotation.x = (-20 * Math.PI) / 180;
  flap.add(box(0.11, 0.085, 0.004, paperMat, 0, 0.0425, 0));
  const flapTex = buatPakRtTex("ep4_buat_pak_rt_flap", 512, 396);
  const flapText = textPlane(flapTex, 0.11, 0.085);
  flapText.position.set(0, 0.0425, 0.0025);
  flap.add(flapText);
  flap.add(pin(-0.048, 0.078, 0.001, pinMat));
  flap.add(pin(0.048, 0.078, 0.001, pinMat));
  bungkus.add(flap);
  root.add(bungkus);

  // =========================================================================
  // 2. TEPUNG JEJAK (S9 re-hook, S11 macro jejak+kurma)
  //    Group at the same step anchor [0.5, 0.15, -8.3]. A flour disc
  //    (0.84 x 0.52 m) + scatter dots + 5 small child footprints
  //    walking along the south edge of the patch (clear of the tray,
  //    which sits in the middle) + ONE big adult print (Pak RT's own
  //    foot, smack over the small ones — the joke). Prints are flat
  //    ShapeGeometry 0.0005 m above the flour top: pressed marks,
  //    darker than the flour so they read.
  // =========================================================================
  const tepung = new THREE.Group();
  tepung.name = "tepung_jejak";
  tepung.position.set(...BUNGKUS_POS);
  const flour = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.004, 24),
    flourMat,
  );
  flour.scale.set(1, 1, 0.62);
  flour.position.set(0, 0.002, -0.02);
  flour.receiveShadow = true;
  tepung.add(flour);
  // Poured heap (where he emptied the bag): a low mound, 0.045 m
  // tall, at the south-west of the patch. It is real set dressing
  // (a flat disc alone reads as a white stain) AND it gives the
  // group a vertical extent, so the prop reads in the S11 steep-down
  // macro (a 0.004 m tall box projects ~4 px tall to the gate's
  // centre-column measure).
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), flourMat);
  heap.scale.set(1, 0.25, 1);
  heap.position.set(-0.28, 0.0265, -0.18);
  heap.castShadow = true;
  heap.receiveShadow = true;
  tepung.add(heap);
  // Scatter dots just outside the patch edge.
  const scatter: Array<{ x: number; z: number; r: number }> = [
    { x: -0.44, z: -0.1, r: 0.014 },
    { x: 0.44, z: 0.06, r: 0.011 },
    { x: -0.36, z: 0.22, r: 0.016 },
    { x: 0.38, z: -0.24, r: 0.012 },
    { x: 0.1, z: -0.3, r: 0.009 },
    { x: -0.12, z: 0.28, r: 0.013 },
    { x: 0.46, z: -0.14, r: 0.008 },
    { x: -0.46, z: 0.12, r: 0.01 },
  ];
  for (const s of scatter) {
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, 0.002, 8), flourMat);
    dot.position.set(s.x, 0.001, s.z);
    dot.receiveShadow = true;
    tepung.add(dot);
  }
  // Child footprints (0.16 m): 5 prints along the south edge.
  const printGeo = footprintGeo();
  const childPrints: Array<{ p: V3; yaw: number }> = [
    { p: [-0.3, 0.0045, -0.16], yaw: 0.15 },
    { p: [-0.16, 0.0045, -0.13], yaw: -0.15 },
    { p: [-0.02, 0.0045, -0.1], yaw: 0.15 },
    { p: [0.12, 0.0045, -0.13], yaw: -0.15 },
    { p: [0.26, 0.0045, -0.16], yaw: 0.15 },
  ];
  for (const { p, yaw } of childPrints) {
    const holder = new THREE.Group();
    holder.position.set(p[0], 0, p[2]);
    holder.rotation.y = yaw;
    const print = new THREE.Mesh(printGeo, printChildMat);
    print.rotation.x = -Math.PI / 2;
    print.scale.setScalar(0.6);
    print.position.y = p[1];
    print.receiveShadow = true;
    holder.add(print);
    tepung.add(holder);
  }
  // Adult print (Pak RT's own, 0.27 m): stepped in the middle, over
  // the small ones, toe north toward the door.
  const adultHolder = new THREE.Group();
  adultHolder.position.set(0.05, 0, -0.06);
  adultHolder.rotation.y = 0.25;
  const adultPrint = new THREE.Mesh(printGeo, printAdultMat);
  adultPrint.rotation.x = -Math.PI / 2;
  adultPrint.position.y = 0.0045;
  adultPrint.receiveShadow = true;
  adultHolder.add(adultPrint);
  tepung.add(adultHolder);
  root.add(tepung);

  // =========================================================================
  // 3. SOBEKAN CHECKLIST (S14 macro hero, S15 walk, S16 menengok, S17
  //    CTA) — the season clue, MUST BE READABLE.
  //    Group default position is the S14 staging (see SOBEKAN_S14_POS):
  //    sheet centre at [0.5, 1.2, -7.949], back embedded 0.001 m into
  //    the closed door panel (front face z = -7.95). The sheet is a
  //    torn-edge extrusion (0.20 x 0.22 x 0.004); the checklist face
  //    (+z, south) carries the "1. ... 2. ..." texture, the back face
  //    (-z, north) the "BUAT PAK RT" texture (rotated y = PI so it
  //    reads correctly from behind — NOT mirrored, L060). Both text
  //    planes sit 0.0005 m proud and are pinned at the top corners.
  //    updateKurmaProps moves + flips the group for S15-S17.
  // =========================================================================
  const sobekan = new THREE.Group();
  sobekan.name = "sobekan_checklist";
  sobekan.position.set(...SOBEKAN_S14_POS);
  const sheetGeo = new THREE.ExtrudeGeometry(sobekanShape(), {
    depth: 0.004,
    bevelEnabled: false,
  });
  sheetGeo.translate(0, 0, -0.002);
  const sheet = new THREE.Mesh(sheetGeo, paperOldMat);
  sheet.castShadow = true;
  sheet.receiveShadow = true;
  sobekan.add(sheet);
  const checkTex = checklistTex("ep4_sobekan_checklist");
  const checkFace = textPlane(checkTex, 0.19, 0.21);
  checkFace.position.set(0, 0, 0.0025);
  sobekan.add(checkFace);
  const backTex = buatPakRtTex("ep4_buat_pak_rt_sobekan", 512, 270);
  const backFace = textPlane(backTex, 0.19, 0.1);
  backFace.position.set(0, 0.01, -0.0025);
  backFace.rotation.y = Math.PI; // faces north; reads correctly (L060)
  sobekan.add(backFace);
  sobekan.add(pin(-0.088, 0.098, 0.001, pinMat));
  sobekan.add(pin(0.088, 0.098, 0.001, pinMat));
  sobekan.add(pin(-0.088, 0.098, -0.001, pinMat));
  sobekan.add(pin(0.088, 0.098, -0.001, pinMat));
  root.add(sobekan);
  sobekanGroup = sobekan;

  // =========================================================================
  // 4. PEMUKUL BEDUG (S1 two-shot reveal, S2 CU, S3 two-shot)
  //    Group at SLAMET_HAND [2.2, 1.35, -19.2] (Pak Slamet's right
  //    hand, chest height, north-east of his body — he faces the
  //    bedug). He is caught HOLDING THE MALLET UP, frozen
  //    mid-gesture: handle below the hand, padded cloth head above
  //    it (head centre ~1.78 m, left of his face, clear of it),
  //    tilted slightly north-east toward the bedug. The hand MUST be
  //    north of his base (see SLAMET_HAND): the tight S1 two-shot
  //    puts a south/east hand off-frame right. The grip wrap at the
  //    hand point intersects the handle, the head intersects the
  //    handle — the assembly is attached to itself (held-prop proxy,
  //    same pattern as ep 3's hanging mallet). toon.ts draws NO
  //    second mallet for Slamet in S1-S3.
  // =========================================================================
  const mallet = new THREE.Group();
  mallet.name = "pemukul_bedug";
  mallet.position.set(...SLAMET_HAND);
  mallet.rotation.x = (-0.12 * Math.PI) / 180;
  mallet.rotation.z = (-0.08 * Math.PI) / 180;
  mallet.add(strut([0, -0.22, 0], [0, 0.4, 0], 0.016, woodMat));
  mallet.add(cyl(0.021, 0.021, 0.1, gripMat, 0, 0, 0, 8)); // grip at hand
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), clothMat);
  head.scale.set(1, 1.25, 1);
  head.position.set(0, 0.44, 0);
  head.castShadow = true;
  mallet.add(head);
  mallet.add(cyl(0.066, 0.066, 0.025, clothDarkMat, 0, 0.36, 0, 10)); // head wrap
  root.add(mallet);

  // =========================================================================
  // 5. GARAM HANTU (S7-S11 resting state; S4 held = 2D HeldProp)
  //    Group at GARAM_HOOK [1.02, 1.5, -7.94]: a peg embedded 0.06 m
  //    into the front wall (face z = -8.0) at the east doorpost, a
  //    string, and the pale tied pouch hanging below it. Same pouch
  //    as ep 3 (same colours, same size). Visible S7-S11 only — in
  //    S4-S6 Pak RT holds it in 2D, so the 3D group hides (no
  //    duplicate pouch).
  // =========================================================================
  const garam = new THREE.Group();
  garam.name = "garam_hantu";
  garam.position.set(GARAM_HOOK[0], 0, GARAM_HOOK[2]);
  garam.add(box(0.03, 0.03, 0.12, gripMat, 0, 1.5, -0.06)); // peg into wall
  garam.add(strut([0, 1.485, 0], [0, 1.375, 0], 0.004, tieMat));
  garam.add(cyl(0.02, 0.024, 0.03, tieMat, 0, 1.375, 0, 8)); // tied neck
  const pouch = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), clothMat);
  pouch.scale.set(1, 1.4, 1);
  pouch.position.set(0, 1.305, 0);
  pouch.castShadow = true;
  garam.add(pouch);
  root.add(garam);

  return { sobekan, mallet };
}
