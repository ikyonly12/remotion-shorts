#!/usr/bin/env node
/**
 * Prop readability gate (L-MUS-012).
 *
 * WHY: every recent episode shipped a fix round whose defects were
 * hero props that READ as something else — and every one of them was
 * only caught at stills (rendered pixels), never statically. The
 * revision loop is the cost: gosip 1, jamu 3 (+1 belt re-render),
 * gorengan 3, hampir-menang 2, harbolnas 1, mau-uduk-gak 1,
 * adu-sawer 1 (in progress) = 12 fix rounds over 7 episodes, each
 * one a full agent loop (review stills -> diagnose -> edit code ->
 * preflight -> cloud stills ~23 min -> review again). The root cause
 * is that NOTHING verified a prop before stills: `defineHeroProp`
 * (src/core/heroProps.ts) records a shape string ("three spiky
 * durians") but no check ever compared that declaration against the
 * built geometry, the support under it, or its label. So:
 *
 *   - adu-sawer S10/S11: the pile's "spiky durians" are smooth
 *     icosahedrons (no spikes at all) floating 0.11 m above the
 *     sacks, and Joko's chicken perches 1.11 m above its support.
 *   - adu-sawer S12: Pak Slamet's rooster HAS a comb/beak/tail in
 *     code, but the comb is red-on-red (RGB distance 24) so the
 *     bird reads as a red ball.
 *   - adu-sawer S9: the lion-costume cat has a mane and ears but NO
 *     face (no eyes at all) — an orange blob.
 *   - adu-sawer S8: the "lele" is a torus arc + a thin box — no head,
 *     no eyes, no fins, no whiskers — a bent blue pipe.
 *   - adu-sawer S10/S11: the gift pile is plain beige boxes with no
 *     label — cardboard, not rice sacks.
 *   - adu-sawer S4/S5: Bu RT delivers dialogue in side profile
 *     (facing "side"), so the second eye is never visible.
 *   - adu-sawer S1/S5: text boards are cut mid-word at the frame
 *     edge ("PE…"/"MA…").
 *   - adu-sawer S17: the goat is in the code but occluded in every
 *     still frame — it never appears on screen.
 *
 * HOW (real-builder replay + projection, like qa_rider_grip /
 * qa_wide_readability): build the episode's REAL world headlessly
 * (createXWorld, empty assets), read its hero-prop registry, and
 * assert per prop:
 *   [PROP_UNREGISTERED] every named prop group must be declared via
 *     defineHeroProp (the declaration is where features are claimed;
 *     an undeclared prop cannot be checked).
 *   [PROP_FEATURE] every distinguishing feature the prop's kind or
 *     shape text claims (durian = spike + stem; rooster = comb +
 *     beak + tail; lele = head + eye + fin + whisker + tail;
 *     lion-cat = face + mane) must exist in the built geometry.
 *   [PROP_FEATURE_LOW_CONTRAST] a located comb must differ from its body
 *     by RGB distance >= 60 (the rooster comb is 24). Other features are
 *     distinguished by shape (they protrude), so no contrast is required.
 *   [PROP_FLOATING] every part of a hero prop must rest on a support
 *     (ground or another mesh) within 3 cm, or intersect/attach to one, or
 *     hang from a support directly above within 5 cm (banners, lamps); a
 *     stationary per-shot position (exported *PosAt, constant across
 *     the shot, not held) must rest the same way. Flat discs
 *     (water/spilled rice) and thin cylinders (ropes/whiskers) are
 *     exempt — they are surfaces/attachments, not resting objects.
 *   [PROP_LABEL] a pile/box/shop/sign/board (and an upright sack)
 *     must carry a label mesh (a thin textured plane/box); a
 *     signBoardTex label with explicit bg/textCol must have WCAG
 *     contrast >= 3. A tipped sack is exempt — its spilled contents
 *     identify it.
 *   [FACE_PROFILE_DIALOGUE] a speaking hero who IS the shot's
 *     subject must not be staged in side/back profile while
 *     stationary (mode run/walk is a chase shot, exempt).
 *   [BOARD_CLIPPED] a text board's face must not be cut mid-word at
 *     the frame edge (visible area fraction 0.05-0.95) in a shot
 *     whose subject is not that board.
 *   [PROP_NEVER_VISIBLE] every hero prop must be in-frame AND
 *     unoccluded (box-raycast) AND >= 40 px tall in at least one
 *     still frame (mid + u 0.05/0.95 per shot). Occluders are solid opaque
 *     meshes only: InstancedMesh (its Box3 collapses to the origin),
 *     transparent atmosphere (god rays, glows), and far-field/sun groups
 *     are not occluders — mau-uduk-gak's far-field windows otherwise
 *     "block" every ray to the nasi uduk from 0.14 m.
 *   [PROP_HERO_UNTEXTURED] (L-MUS-044) a mesh of a hero prop that IS an
 *     organic thing (a date/fruit, a footprint, a fiber strand, a leaf —
 *     see ORGANIC_* below) must not be a smooth flat-coloured ball/capsule
 *     or a box the [PROP_ORGANIC_BOX] check already flagged: a
 *     MeshStandardMaterial (or equivalent) with no map/bumpMap/normalMap.
 *     A canvas texture from paint.ts (ctex), textures.ts (signBoardTex)
 *     or pbr.ts (canvasToPBRMaps / makePBRMat triplet) counts — no new
 *     texture system was invented for this.
 *   [PROP_ORGANIC_BOX] (L-MUS-044) an organic hero-prop form must not be
 *     built from a plain BoxGeometry: a fiber/strand (raffia, string, tali)
 *     as a long flat ribbon, a footprint (jejak/tapak) as a thin slab, a
 *     named fruit (kurma/date/buah) as a fruit-sized box.
 *
 * HERO-PROP IDENTIFICATION (L-MUS-044, explicit rule): the two texture
 * tokens reuse the discovery mechanism above — the defineHeroProp registry
 * (src/core/heroProps.ts) via collectCandidates (registered /
 * registered-unlocated / unregistered / structural) — and run on every
 * LOCATED candidate group, exactly like [PROP_FEATURE]/[PROP_FLOATING].
 * What "organic" means is defined ONLY by the ORGANIC_* regexes below,
 * matched against the prop's declared kind + shape text — never guessed
 * from the mesh alone. SCOPE LIMIT (deliberate, measured): a broad "every
 * hero-prop mesh must be textured" rule is NOT implemented, because it
 * fails mau-uduk-gak — shipped clean, self-test (d) — whose nasi_uduk_daun
 * is flat leaf-packet boxes and whose hp_pak_rt body is a flat slab-phone
 * box. So: animals (chicken/cat/goat — toon-style smooth bodies) and
 * manufactured props (phone/shop/packet/box) are OUT of scope for
 * [PROP_HERO_UNTEXTURED]; the token targets props that ARE an organic
 * thing, where a smooth flat surface reads as plastic food/skin
 * (ep4 kurma = smooth sphere, rafia = flat ribbon, jejak = flat slab).
 * The stills checklist remains the backstop for texture on everything else.
 *
 * LIMITS (honest): the feature locators work on geometry signatures,
 * not pixels — a feature can pass here and still read poorly in a
 * specific shot (foreshortening); the stills checklist remains the
 * backstop for that. The face check only covers the makeHero-per-shot
 * staging pattern; other staging patterns fall back to the stills
 * checklist hero_visible check. Label CONTRAST is checked only when
 * the label's colours are literal in the source (signBoardTex
 * bg/textCol); styled labels without literal colours are checked for
 * existence only. Live animals (chickens repositioned per shot by
 * update()) are skipped for [PROP_NEVER_VISIBLE] — their static position
 * at the origin is meaningless; the stills checklist covers them.
 * The visibility body box excludes rope-thin cylinders and flat discs,
 * so a misplaced rope cannot drag a prop's bbox off the prop itself.
 *
 * WAIVERS (per-episode, SHOT_CONTRAST_WAIVERS precedent, L-MUS-017) — an
 * episode may declare `export const PROP_READABILITY_WAIVERS = [{ prop,
 * check, reason }]` in its own story.ts. Only checks "BOARD_CLIPPED"
 * (a location-backdrop board legitimately half-in-frame in shots whose
 * subject is not the board) and "PROP_NEVER_VISIBLE" (set-dressing
 * props that are never a shot's subject) are waivable — every other
 * check stays a hard fail. A waived violation is reported
 * `[<CHECK> WAIVED]` with the reason — never a silent PASS. Entries
 * with a non-string/empty prop, a wrong check, or a missing/empty
 * reason are warned and ignored; an unused waiver warns. The
 * declaration lives in the episode's file, never in scripts/.
 *
 * Usage:
 *   node scripts/qa_prop_readability.mjs --slug <slug>
 *   node scripts/qa_prop_readability.mjs --self-test
 */
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { loadTsModule } from "./qa_geometry.mjs";
import { installHeadlessCC0Stub } from "./lib/headless_cc0_stub.mjs";

const FLOAT_EPS = 0.03; // m — a resting part may sit <= 3 cm above its support (mesh rounding)
const CONTRAST_MIN = 60; // RGB distance — a feature must differ from its body by >= 60
const MIN_VISIBLE_PX = 40; // px — a hero prop must be >= 40 px tall in at least one still frame
const BOARD_MIN_FRAC = 0.05; // a text face < 5% visible is out of frame (not clipped)
const BOARD_MAX_FRAC = 0.95; // > 95% visible is whole (not clipped)
const LABEL_CONTRAST_MIN = 3.0; // WCAG ratio for a signBoardTex label with literal colours

// ---- L-MUS-044: organic hero-prop vocabulary (matched against a prop's
// declared kind + shape text from defineHeroProp — never guessed from mesh).
const ORGANIC_FIBER_RE = /rafia|raffia|string|tali|serat|fiber|fibre|strand|benang|rope/i;
const ORGANIC_FOOTPRINT_RE = /footprint|jejak|tapak|telapak|footstep/i;
const ORGANIC_FRUIT_RE = /kurma|date|durian|mangga|jeruk|apel|anggur|buah|fruit|pisang|banana/i;
const ORGANIC_LEAF_RE = /daun|leaf/i;
const ORGANIC_CONTAINER_RE = /packet|wrapped|bungkus|kotak|box|bundle|parcel|kantong|sack|karung/i;
const TEXTURE_MIN_DIM = 0.05; // m — meshes smaller than this (eyes, beads, rivets) are exempt
const RIBBON_MAX_THICK = 0.012; // m — a fiber ribbon <= 12 mm thick (ep4 raffia: 8 mm; mau-uduk-gak tie: 20 mm, exempt)
const RIBBON_MIN_ASPECT = 20; // a fiber strand is long AND thin: maxDim/minDim >= 20 (ep4 raffia: 45; mau-uduk-gak tie: 9.5, exempt)
const PRINT_MAX_THICK = 0.02; // m — a footprint slab <= 20 mm thick (ep4 prints: 10 mm)
const PRINT_MAX_DIM = 0.3; // m — a footprint is small; a bigger thin box is a plate/tray, not a print
const FRUIT_BOX_MAX_DIM = 0.15; // m — a fruit-sized box (a bigger box is a container)
const FRUIT_BOX_MIN_DIM = 0.03; // m — smaller than this is a bead/rivet, not a fruit

const LABEL_KINDS = new Set(["pile", "box", "shop", "sign", "board"]);

/** kind -> distinguishing features that MUST exist in the built geometry. */
const KIND_FEATURES = {
  durian: ["spike", "stem"],
  chicken: ["comb", "beak", "tail", "leg"],
  rooster: ["comb", "beak", "tail", "leg"],
  catfish: ["head", "eye", "fin", "whisker", "tail"],
  lele: ["head", "eye", "fin", "whisker", "tail"],
  cat: ["face", "mane", "tail", "ear"],
  goat: ["horn", "beard", "leg"],
  sack: ["label"],
  pile: ["label"],
  shop: ["label"],
  sign: ["label"],
  board: ["label"],
  sandal: ["sole", "strap"], // [L-MUS-018] tiba-tiba-desember S20: the sandal shipped as two pale plates (qa_prop_readability PASSED on probe size 159-193 px) — size is not shape; a sandal must have a flat sole AND straps.
};

/** shape-text keywords -> extra required features (the declaration is the shape string).
 * Animal keywords are restricted to container/generic kinds: a pile's shape
 * text mentions the birds that perch ON it ("chicken + rooster perched on
 * the durians") — those are not parts OF the pile, so the rooster keyword
 * must not fire there. Durian/spike keywords have no restriction: durians
 * ARE the pile's contents. */
const SHAPE_KEYWORDS = [
  [/durian/i, ["spike", "stem"], null],
  [/spiky|spike/i, ["spike"], null],
  [/lele|catfish/i, ["head", "eye", "fin", "whisker", "tail"], ["bucket", "food", "prop"]],
  [/singa|lion/i, ["face", "mane"], ["prop", "food"]],
  [/jago|rooster/i, ["comb", "beak", "tail"], ["prop", "food"]],
  [/kambing|goat/i, ["horn", "beard"], ["prop", "food"]],
];

/**
 * Features whose colour must contrast with the body. The comb sits ON the
 * head with no silhouette of its own, so same-colour = invisible
 * (adu-sawer rooster: comb #c0392b on body #a83a2a, RGB distance 24 — the
 * bird reads as a red ball). A sandal strap is the same: it lies FLAT on
 * the sole, so a same-colour strap is invisible against it (tiba-tiba-
 * desember S20: dark straps on a dark-brown sole read as two separate
 * dark lozenges, not straps). Spikes/stems/beaks/tails/fins/manes/horns/
 * beards are distinguished by SHAPE (they protrude), so colour contrast is
 * not required for them.
 */
const CONTRAST_FEATURES = new Set(["comb", "strap"]);

function rgbDist(a, b) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]);
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const f = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrastRatio(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Mesh records for a group: geometry, local position/rotation, world bbox, colour. */
function meshRecords(group) {
  group.updateMatrixWorld(true);
  const recs = [];
  group.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const box = new THREE.Box3().setFromObject(o);
    if (box.isEmpty()) return;
    const size = new THREE.Vector3(); box.getSize(size);
    const center = new THREE.Vector3(); box.getCenter(center);
    const color = o.material && o.material.color ? `#${o.material.color.getHexString()}` : null;
    // L-MUS-044: material texture slots + kind, for [PROP_HERO_UNTEXTURED].
    // Multi-material meshes are rare in props; any slot on any material counts.
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    const hasBump = mats.some((m) => !!m.bumpMap);
    const hasNormal = mats.some((m) => !!m.normalMap);
    const matIsStandard = mats.some((m) => m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial);
    const matType = mats[0]?.type ?? null;
    const transparent = mats.some((m) => !!m.transparent);
    const emissive = mats.some((m) => m.emissive && m.emissive.getHex() !== 0 && (m.emissiveIntensity ?? 1) > 0);
    recs.push({
      mesh: o, geo: o.geometry.type, params: o.geometry.parameters || {},
      size, center, local: o.position.clone(), rot: o.rotation.clone(),
      color, box, hasMap: !!(o.material && o.material.map),
      hasBump, hasNormal, matIsStandard, matType, transparent, emissive,
    });
  });
  return recs;
}

function vol(r) { return r.size.x * r.size.y * r.size.z; }
function bodyRec(recs) { return recs.reduce((a, b) => (vol(a) >= vol(b) ? a : b), recs[0]); }
function maxDim(r) { return Math.max(r.size.x, r.size.y, r.size.z); }
function minDim(r) { return Math.min(r.size.x, r.size.y, r.size.z); }

/** Topmost sphere/box that is not the body = the head (animals).
 * A head is COMPACT (max/min dim ratio <= 2): without this, a long thin
 * tail box (0.03x0.22x0.2, ratio 7) counts as the "head" of a featureless
 * lele and the head check false-passes. */
function headRec(recs, body) {
  const cands = recs.filter((r) => r !== body && (r.geo === "SphereGeometry" || r.geo === "BoxGeometry") && vol(r) < vol(body) * 0.6 && maxDim(r) / minDim(r) <= 2);
  if (!cands.length) return null;
  return cands.reduce((a, b) => (a.local.y >= b.local.y ? a : b));
}

/** Feature locators. Each returns the located record(s) or null. All in group-local space. */
const LOCATORS = {
  spike(recs) {
    const cones = recs.filter((r) => r.geo === "ConeGeometry" && maxDim(r) <= 0.09);
    return cones.length >= 6 ? cones : null;
  },
  stem(recs) {
    return recs.find((r) => r.geo === "CylinderGeometry" && minDim(r) / 2 <= 0.035 && r.size.y >= 0.1) || null;
  },
  comb(recs, body) {
    const head = headRec(recs, body);
    if (!head) return null;
    return recs.find((r) => (r.geo === "BoxGeometry" || r.geo === "ConeGeometry") && maxDim(r) <= 0.09 && r.local.y > head.local.y) || null;
  },
  beak(recs) {
    return recs.find((r) => r.geo === "ConeGeometry" && Math.abs(r.rot.x) > 1.2) || null;
  },
  tail(recs, body) {
    // A tail is a thin protrusion at the REAR: a thin box, a curled torus
    // (cat tail), or a thin cylinder. The candidate FARTHEST (horizontally)
    // from the head wins — a mane torus sits ON the head, a tail sits away
    // from it; the old z-only rule missed torus tails entirely.
    const head = headRec(recs, body);
    const cands = recs.filter((r) =>
      (r.geo === "BoxGeometry" && minDim(r) <= 0.04)
      || (r.geo === "TorusGeometry" && (r.params.tube ?? 0) <= 0.035)
      || (r.geo === "CylinderGeometry" && minDim(r) / 2 <= 0.02 && r.size.y >= 0.1));
    if (!cands.length) return null;
    if (!head) return cands[0];
    const dist = (r) => Math.hypot(r.local.x - head.local.x, r.local.z - head.local.z);
    return cands.reduce((a, b) => (dist(a) >= dist(b) ? a : b));
  },
  fin(recs, body) {
    const tail = LOCATORS.tail(recs, body);
    const thins = recs.filter((r) => r.geo === "BoxGeometry" && minDim(r) <= 0.035 && r !== tail);
    return thins[0] || null;
  },
  whisker(recs) {
    return recs.find((r) => r.geo === "CylinderGeometry" && minDim(r) / 2 <= 0.012 && r.size.y >= 0.08) || null;
  },
  head(recs, body) {
    const head = headRec(recs, body);
    return head && head.local.y > body.local.y + 0.08 ? head : null;
  },
  eye(recs, body) {
    const head = headRec(recs, body);
    if (!head) return null;
    const eyes = recs.filter((r) => r.geo === "SphereGeometry" && r.size.x / 2 <= 0.035 && r.color && luminance(r.color) < 0.35
      && Math.abs(r.local.x - head.local.x) <= 0.15 && Math.abs(r.local.z - head.local.z) <= 0.15);
    return eyes.length >= 2 ? eyes : null;
  },
  face(recs, body) { return LOCATORS.eye(recs, body); },
  mane(recs, body) {
    const head = headRec(recs, body);
    if (!head) return null;
    const torus = recs.find((r) => r.geo === "TorusGeometry");
    if (torus) return torus;
    const headR = Math.max(head.size.x, head.size.y, head.size.z) / 2;
    return recs.find((r) => r.geo === "SphereGeometry" && r !== head
      && Math.max(r.size.x, r.size.y, r.size.z) / 2 > headR * 1.2
      && r.local.distanceTo(head.local) <= 0.12) || null;
  },
  horn(recs, body) {
    const head = headRec(recs, body);
    if (!head) return null;
    return recs.find((r) => r.geo === "ConeGeometry" && Math.abs(r.rot.x) < 0.3 && r.local.y > head.local.y) || null;
  },
  beard(recs, body) {
    const head = headRec(recs, body);
    if (!head) return null;
    return recs.find((r) => r.geo === "ConeGeometry" && r.local.y < head.local.y - 0.05) || null;
  },
  leg(recs, body) {
    const legs = recs.filter((r) => r.geo === "CylinderGeometry" && r.local.y < body.local.y);
    return legs.length >= 2 ? legs : null;
  },
  ear(recs, body) {
    const head = headRec(recs, body);
    if (!head) return null;
    const ears = recs.filter((r) => r.geo === "ConeGeometry" && Math.abs(r.rot.x) < 0.3 && r.local.y > head.local.y);
    return ears.length >= 2 ? ears : null;
  },
  sole(recs) {
    // A sole is a FLAT wide box: thinnest LOCAL dim <= 0.06, longest
    // >= 0.20, middle >= 0.08 (a foot-shaped sole, not a stick). LOCAL
    // dims (geometry params), not the world bbox: a leaning sandal
    // (sandal_putus, tipped 72 deg) has a world bbox 0.25 m tall — the
    // flatness only reads in local space.
    const cands = recs.filter((r) => {
      if (r.geo !== "BoxGeometry" || r.params.width == null) return false;
      const d = [r.params.width, r.params.height, r.params.depth].sort((a, b) => a - b);
      return d[0] <= 0.06 && d[1] >= 0.08 && d[2] >= 0.20;
    });
    if (!cands.length) return null;
    return cands.reduce((a, b) => (vol(a) >= vol(b) ? a : b));
  },
  strap(recs, body) {
    // A strap is a THIN part ABOVE the sole (local y) whose centre lies
    // inside the sole's plan: a thin box (V/heel strap) or a thin
    // cylinder (toe post). Local space throughout — a leaning sandal's
    // world bbox is tilted, so neither the thickness nor the "above"
    // reads in world space. The sole itself is excluded.
    const sole = LOCATORS.sole(recs);
    if (!sole) return null;
    return recs.find((r) => {
      if (r === sole || r === body) return false;
      const thinBox = r.geo === "BoxGeometry" && r.params.width != null
        && Math.min(r.params.width, r.params.height, r.params.depth) <= 0.035;
      const thinPost = r.geo === "CylinderGeometry" && (r.params.radiusTop ?? 1) <= 0.02 && (r.params.height ?? 0) >= 0.04;
      if (!thinBox && !thinPost) return false;
      if (r.local.y <= sole.local.y) return false;
      return Math.abs(r.local.x - sole.local.x) <= sole.params.width / 2 + 0.02
        && Math.abs(r.local.z - sole.local.z) <= sole.params.depth / 2 + 0.02;
    }) || null;
  },
};

/** Structural animal detection for unnamed top-level groups (chickens are added without .name). */
function detectAnimalKind(group) {
  const recs = meshRecords(group);
  if (!recs.length) return null;
  const body = bodyRec(recs);
  const hasBeak = !!LOCATORS.beak(recs);
  const spheres = recs.filter((r) => r.geo === "SphereGeometry").length;
  const hasComb = !!LOCATORS.comb(recs, body);
  const legs = LOCATORS.leg(recs, body);
  if (hasBeak && spheres >= 2 && hasComb && legs) return "chicken";
  if (spheres >= 2 && LOCATORS.ear(recs, body) && recs.some((r) => r.geo === "TorusGeometry")) return "cat";
  if (recs.some((r) => r.geo === "BoxGeometry" && r !== body) && LOCATORS.horn(recs, body) && LOCATORS.beard(recs, body)) return "goat";
  if (recs.some((r) => r.geo === "TorusGeometry") && spheres === 0) return "catfish";
  return null;
}

// ---- episode checks (real-builder replay + projection) ----

/** Top-level group-name prefixes that are dressing / lights / signatures, not props. */
const EXEMPT_NAME_PREFIXES = ["gh_", "far_field", "sun_", "light_", "sig_"];

/** Name patterns that mark an unregistered top-level group as a prop. */
const UNREGISTERED_PATTERNS = [
  [/kucing|cat/i, "cat"],
  [/kambing|goat/i, "goat"],
  [/ayam|chicken|jago|rooster/i, "chicken"],
  [/lele|catfish|fish/i, "catfish"],
  [/durian/i, "durian"],
  [/tumpukan|pile|hadiah/i, "pile"],
  [/papan|spanduk/i, "board"],
  [/warung|toko|kios/i, "shop"],
];

/**
 * Kinds normally built by a shared src/core builder (anonymous group, proven
 * by prior episodes' stills): an unlocatable prop of these kinds is skipped
 * for geometry checks (warn only) — the stills checklist is the backstop.
 * Animal/food kinds are sculpted inline per episode, so an unlocatable one
 * FAILS: its geometry cannot be verified at all (adu-sawer lele/durian —
 * the lele/bucket/durians/sack were jumbled into one unregistered tableau
 * group, so the lele shipped as a bent blue pipe).
 */
const SHARED_BUILDER_KINDS = new Set(["shop", "structure", "sign", "board"]);

function kindFromName(name) {
  for (const [re, kind] of UNREGISTERED_PATTERNS) if (re.test(name)) return kind;
  return null;
}

function describeMesh(r) {
  return `${r.geo} ${r.size.x.toFixed(2)}x${r.size.y.toFixed(2)}x${r.size.z.toFixed(2)} m at (${r.center.x.toFixed(2)}, ${r.center.y.toFixed(2)}, ${r.center.z.toFixed(2)})`;
}

/** Find a registered prop's built group: exact name, sig_<id>, or name/id substring. */
function findGroup(root, id) {
  let found = null;
  root.traverse((o) => {
    // A named Mesh is a located prop too (panci_bubur cylinder, daster
    // box): requiring a Group false-failed single-mesh hero props.
    if (found || !(o.isGroup || o.isMesh) || !o.name) return;
    if (o.name === id || o.name === `sig_${id}`) found = o;
  });
  if (found) return found;
  root.traverse((o) => {
    if (found || !o.isGroup || !o.name || o.name.length < 3) return;
    if (o.name.includes(id) || id.includes(o.name)) found = o;
  });
  return found;
}

function collectCandidates(root, registry) {
  const candidates = [];
  const seen = new Set();
  for (const { id, spec } of registry) {
    const group = findGroup(root, id);
    if (group) {
      candidates.push({ id, kind: spec.kind, shape: spec.shape, group, source: "registered", held2d: Boolean(spec.held2d) });
      seen.add(group);
    } else {
      candidates.push({ id, kind: spec.kind, shape: spec.shape, group: null, source: "registered-unlocated", held2d: Boolean(spec.held2d) });
    }
  }
  const registeredIds = new Set(registry.map((r) => r.id));
  for (const child of root.children) {
    if (!child.isGroup || !child.name || seen.has(child)) continue;
    if (EXEMPT_NAME_PREFIXES.some((p) => child.name.startsWith(p))) continue;
    if (child.name.endsWith("_world")) continue;
    if (registeredIds.has(child.name) || registeredIds.has(child.name.replace(/^sig_/, ""))) continue;
    const kind = kindFromName(child.name);
    if (!kind) continue;
    candidates.push({ id: child.name, kind, shape: child.name, group: child, source: "unregistered" });
    seen.add(child);
  }
  for (const child of root.children) {
    if (!child.isGroup || child.name || seen.has(child)) continue;
    // Structural detection only on small groups: a whole street (hundreds of
    // meshes) can randomly match an animal signature; a chicken is ~9 meshes.
    let n = 0;
    child.traverse((o) => { if (o.isMesh) n++; });
    if (n > 40) continue;
    const box = new THREE.Box3().setFromObject(child);
    if (box.isEmpty()) continue;
    const size = new THREE.Vector3(); box.getSize(size);
    if (Math.max(size.x, size.y, size.z) > 2.0) continue;
    const kind = detectAnimalKind(child);
    if (!kind) continue;
    candidates.push({ id: `(unnamed ${kind})`, kind, shape: "", group: child, source: "structural" });
    seen.add(child);
  }
  return candidates;
}

/** Why each distinguishing feature matters (used in failure messages). */
const FEATURE_WHY = {
  spike: "spikes are what make a durian read as a durian, not a smooth green ball",
  stem: "the stem is the durian's second silhouette cue",
  comb: "the comb is what makes a rooster read as a rooster, not a red ball",
  beak: "the beak is the chicken's forward cue — without it the head is a plain ball",
  tail: "the tail is the rear silhouette cue",
  leg: "legs ground the animal — without them it reads as a floating blob",
  head: "the head carries the face — without it the fish is a bent pipe",
  eye: "eyes are what make an animal read as alive, not a toy",
  face: "a face (eyes) is what makes the cat read as an animal, not an orange blob",
  fin: "fins are what make a lele read as a fish, not a pipe",
  whisker: "whiskers are the lele's signature cue",
  mane: "the mane is what makes the cat read as a lion-costume cat",
  horn: "horns are what make a goat read as a goat",
  beard: "the beard is the goat's second cue",
  ear: "ears are what make the cat read as a cat under the mane",
  sole: "the sole is what makes a sandal read as a sandal, not a flat plate — without a wide flat sole there is no foot shape",
  strap: "straps are what make a sandal read as a sandal, not a bare sole — without them it is a flat plate",
};

function requiredFeatures(kind, shape) {
  const feats = new Set(KIND_FEATURES[kind] ?? []);
  for (const [re, extra, onlyKinds] of SHAPE_KEYWORDS) {
    if (onlyKinds && !onlyKinds.includes(kind)) continue;
    if (re.test(shape ?? "")) for (const f of extra) feats.add(f);
  }
  return [...feats];
}

function hasLabelMesh(recs) {
  return recs.some((r) => r.hasMap && (r.geo === "PlaneGeometry" || (r.geo === "BoxGeometry" && minDim(r) <= 0.08)));
}

function isTippedSack(shape) {
  return /tipped|jatuh|spilled|terbalik/i.test(shape ?? "");
}

function checkFeatures(c) {
  const failures = [];
  if (!c.group) return failures;
  const recs = meshRecords(c.group);
  if (!recs.length) {
    // Headless CC0 stub: the GLB template is absent in Node by design
    // (sandal Mint), the stub group is empty — unverifiable headless,
    // not an empty prop in the render. Caller turns this into a WARN.
    let stubbed = false;
    c.group.traverse((o) => { if (o.name === "qa_headless_glb_stub") stubbed = true; });
    if (stubbed) return [`[PROP_CC0_HEADLESS_STUB] ${c.id}: CC0 template absent headless, geometry unverifiable in Node — stills/render is the backstop`];
    return [`[PROP_FEATURE] ${c.id}: group '${c.group.name || "(unnamed)"}' has no meshes — the prop is empty`];
  }
  const body = bodyRec(recs);
  for (const feat of requiredFeatures(c.kind, c.shape)) {
    if (feat === "label") {
      if (c.source === "unregistered") continue; // kind inferred from a name alone — a spilled pile needs no label
      if (c.kind === "sack" && isTippedSack(c.shape)) continue; // spilled contents identify a tipped sack
      if (!hasLabelMesh(recs)) {
        failures.push(`[PROP_LABEL] ${c.id} (${c.kind}): no label mesh — a ${c.kind} with no text reads as plain boxes, not gifts (adu-sawer S10/S11: beige sacks with no label read as cardboard). Add a thin signBoardTex face plane to the group.`);
      }
      continue;
    }
    const loc = LOCATORS[feat] ? LOCATORS[feat](recs, body) : null;
    if (!loc) {
      failures.push(`[PROP_FEATURE] ${c.id} (${c.kind}): missing '${feat}' — ${FEATURE_WHY[feat] ?? "the feature is part of the prop's declared shape"} (adu-sawer: the lele shipped with no head/eye/fin/whisker and read as a bent blue pipe; the lion-cat shipped with no face and read as an orange blob).`);
      continue;
    }
    if (CONTRAST_FEATURES.has(feat) && body.color) {
      const featRecs = Array.isArray(loc) ? loc : [loc];
      for (const fr of featRecs) {
        if (!fr.color) continue;
        const d = rgbDist(fr.color, body.color);
        if (d < CONTRAST_MIN) {
          failures.push(`[PROP_FEATURE_LOW_CONTRAST] ${c.id} (${c.kind}): '${feat}' ${fr.color} vs body ${body.color} — RGB distance ${d.toFixed(1)} < ${CONTRAST_MIN} — the feature is invisible against the body (adu-sawer rooster: comb #c0392b on body #a83a2a, distance 24.0, read as a red ball). Recolour the ${feat} so it stands out from the body.`);
        }
      }
    }
  }
  return failures;
}

function checkUnlocated(c) {
  if (c.group) return [];
  if (SHARED_BUILDER_KINDS.has(c.kind)) return []; // proven shared builder — warned in the run summary, not a failure
  return [`[PROP_FEATURE] ${c.id} (${c.kind}): declared via defineHeroProp but no built group named '${c.id}' (or 'sig_${c.id}') exists in the world — its geometry cannot be verified at all (adu-sawer: the lele/bucket/durians/sack were jumbled into one unregistered tableau group, so the lele shipped as a bent blue pipe). Name the subgroup '${c.id}' (one line: <group>.name = "${c.id}") so the gate can check it.`];
}

// ---- L-MUS-044: hero-prop texture + organic shape (ep4 kurma/rafia/jejak) ----

/** Whether the prop's declared kind/shape names an organic topic item. */
function isOrganicTopic(c) {
  const text = `${c.kind ?? ""} ${c.shape ?? ""}`;
  return ORGANIC_FIBER_RE.test(text) || ORGANIC_FOOTPRINT_RE.test(text)
    || ORGANIC_FRUIT_RE.test(text) || ORGANIC_LEAF_RE.test(text);
}

/**
 * BoxGeometry meshes that stand in for an organic form (ep4: rafia ribbons,
 * footprint slabs). Returns [{ rec, why }]. Measured boundaries (see
 * constants): ep4 raffia 0.36x0.008 m (aspect 45) vs mau-uduk-gak leaf tie
 * 0.19x0.02 m (aspect 9.5, exempt); ep4 prints 0.05x0.01x0.11 m.
 * A fruit-sized box is only flagged when the shape does NOT also name a
 * container (packet/wrapped/bundle) — a wrapped packet IS a box.
 */
function flaggedOrganicBoxes(c, recs) {
  const text = `${c.kind ?? ""} ${c.shape ?? ""}`;
  const isFiber = ORGANIC_FIBER_RE.test(text);
  const isFootprint = ORGANIC_FOOTPRINT_RE.test(text);
  const isFruitBox = ORGANIC_FRUIT_RE.test(text) && !ORGANIC_CONTAINER_RE.test(text);
  if (!isFiber && !isFootprint && !isFruitBox) return [];
  const out = [];
  for (const r of recs) {
    if (r.geo !== "BoxGeometry" || r.params.width == null || r.params.height == null || r.params.depth == null) continue;
    const d = [r.params.width, r.params.height, r.params.depth];
    const mn = Math.min(...d), mx = Math.max(...d);
    if (isFiber && mn <= RIBBON_MAX_THICK && mx / mn >= RIBBON_MIN_ASPECT) {
      out.push({ rec: r, why: `fiber/strand built as a long flat ribbon box (${d.map((v) => v.toFixed(3)).join("x")} m, aspect ${(mx / mn).toFixed(0)}:1) — it reads as a plastic strip, not twisted fiber (ep4: raffia was three 0.36x0.008x0.02 m boxes). Build the strand from twisted cylinders/tubes (src/core/texturedProps.ts createRaffiaStrand).` });
      continue;
    }
    if (isFootprint && mn <= PRINT_MAX_THICK && mx <= PRINT_MAX_DIM) {
      out.push({ rec: r, why: `footprint built as a thin slab box (${d.map((v) => v.toFixed(3)).join("x")} m) — it reads as a cardboard cutout, not a foot (ep4: prints were 0.05x0.01x0.11 m boxes; the R1 fix only changed their colour). Build the print foot-shaped: heel + toes (src/core/texturedProps.ts createFootprint).` });
      continue;
    }
    if (isFruitBox && mx <= FRUIT_BOX_MAX_DIM && mx >= FRUIT_BOX_MIN_DIM) {
      out.push({ rec: r, why: `fruit built as a fruit-sized box (${d.map((v) => v.toFixed(3)).join("x")} m) — a fruit is not a cube. Build it as a textured ellipsoid (src/core/texturedProps.ts createTexturedDate).` });
    }
  }
  return out;
}

function checkOrganicBox(c) {
  const failures = [];
  if (!c.group) return failures;
  const recs = meshRecords(c.group);
  for (const { rec, why } of flaggedOrganicBoxes(c, recs)) {
    failures.push(`[PROP_ORGANIC_BOX] ${c.id}: ${describeMesh(rec)} — ${why}`);
  }
  return failures;
}

/**
 * [PROP_HERO_UNTEXTURED]: an untextured mesh in an organic-topic hero prop.
 * A mesh fails when its material is a standard/physical (or equivalent)
 * material with no map/bumpMap/normalMap AND it is either a smooth curved
 * organic form (Sphere/Capsule — a flat-coloured ball reads as moulded
 * plastic; ep4 kurma: SphereGeometry(0.032,10,8), #6e3a1e, roughness 0.7,
 * no maps) or a box the [PROP_ORGANIC_BOX] check already flagged (ep4
 * raffia ribbons + footprint slabs are flat-colour boxes too, so they fail
 * BOTH tokens). Exempt: tiny meshes (< 0.05 m, eyes/beads), flat discs
 * (CircleGeometry spreads/water), rope-thin cylinders, transparent meshes
 * (glass/glows) and emissive meshes (lamps). Box/cylinder/plane meshes of
 * manufactured props are not flagged here — see the header scope limit.
 */
function checkHeroTexture(c) {
  const failures = [];
  if (!c.group) return failures;
  if (!isOrganicTopic(c)) return failures;
  const recs = meshRecords(c.group);
  const organicBoxSet = new Set(flaggedOrganicBoxes(c, recs).map((b) => b.rec));
  for (const r of recs) {
    if (!r.matIsStandard) continue;
    if (r.hasMap || r.hasBump || r.hasNormal) continue;
    if (r.transparent || r.emissive) continue;
    if (r.geo === "CircleGeometry") continue;
    if (r.geo === "CylinderGeometry" && minDim(r) / 2 <= 0.015) continue;
    if (maxDim(r) < TEXTURE_MIN_DIM) continue;
    const isOrganicForm = r.geo === "SphereGeometry" || r.geo === "CapsuleGeometry";
    if (!isOrganicForm && !organicBoxSet.has(r)) continue;
    failures.push(`[PROP_HERO_UNTEXTURED] ${c.id}: ${describeMesh(r)} (${r.color ?? "?"}) uses ${r.matType ?? "MeshStandardMaterial"} with no map/bumpMap/normalMap — a smooth flat-coloured organic form reads as moulded plastic (ep4: kurma were smooth #6e3a1e spheres with no bump/normal; rafia/jejak were flat-colour boxes). Give it a procedural canvas texture: paint.ts ctex as map + bumpMap, or pbr.ts canvasToPBRMaps + makePBRMat (src/core/texturedProps.ts is the reference pattern).`);
  }
  return failures;
}

// ---- floating ----

function worldMeshRecords(root) {
  root.updateMatrixWorld(true);
  const recs = [];
  root.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    if (!isSolidMesh(o)) return; // atmosphere / far-field / instanced meshes are not physical surfaces
    const box = new THREE.Box3().setFromObject(o);
    if (box.isEmpty()) return;
    recs.push({ mesh: o, box });
  });
  return recs;
}

/**
 * Whether a mesh is a PHYSICAL surface (a support or an occluder).
 * Excluded: InstancedMesh (Box3 collapses to the base geometry at the
 * origin — a phantom box that "supports" and "occludes" everything near
 * the origin; mau-uduk-gak far-field windows blocked every ray to the nasi
 * uduk from 0.14 m) and meshes inside far-field / sun / god-ray groups
 * (backdrop and sky systems, not set pieces).
 */
function isSolidMesh(o) {
  if (o.isInstancedMesh) return false;
  let p = o;
  while (p) {
    if (typeof p.name === "string" && (p.name.startsWith("far_field") || p.name.startsWith("sun_") || p.name.startsWith("gh_"))) return false;
    p = p.parent;
  }
  return true;
}

/** Whether a mesh can OCCLUDE a prop: a solid mesh that is not transparent (god rays, glows, glass do not block vision). */
function isOccluderMesh(o) {
  if (!isSolidMesh(o)) return false;
  if (o.material && o.material.transparent) return false;
  return true;
}

function isExemptFloating(r) {
  if (r.geo === "CircleGeometry") return true; // flat discs: water, spilled rice, sky glow
  if (r.geo === "CylinderGeometry" && minDim(r) / 2 <= 0.015) return true; // ropes, cords, whiskers
  if (r.geo === "BoxGeometry" && minDim(r) <= 0.015) return true; // whisker slats, mouths
  return false;
}

function xzOverlaps(a, b) {
  return !(a.max.x < b.min.x || a.min.x > b.max.x || a.max.z < b.min.z || a.min.z > b.max.z);
}

function checkFloating(c, worldRecs) {
  const failures = [];
  if (!c.group) return failures;
  const recs = meshRecords(c.group);
  for (const r of recs) {
    if (isExemptFloating(r)) continue;
    const bottom = r.box.min.y;
    const top = r.box.max.y;
    let support = 0; // the ground
    for (const m of worldRecs) {
      if (m.mesh === r.mesh) continue;
      if (!xzOverlaps(m.box, r.box)) continue;
      if (m.box.max.y <= bottom + FLOAT_EPS) support = Math.max(support, m.box.max.y);
    }
    if (bottom - support <= FLOAT_EPS) continue; // rests on a support
    // Attached to / embedded in another mesh (touching counts as supported).
    if (worldRecs.some((m) => m.mesh !== r.mesh && r.box.intersectsBox(m.box))) continue;
    // Hanging from a support directly above (banner from a beam, lamp from a cord).
    let hangGap = Infinity;
    for (const m of worldRecs) {
      if (m.mesh === r.mesh) continue;
      if (!xzOverlaps(m.box, r.box)) continue;
      if (m.box.min.y >= top - 0.001) hangGap = Math.min(hangGap, m.box.min.y - top);
    }
    if (hangGap <= 0.05) continue;
    failures.push(`[PROP_FLOATING] ${c.id}: ${describeMesh(r)} bottom y=${bottom.toFixed(2)} floats ${(bottom - support).toFixed(2)} m above its support (top y=${support.toFixed(2)}) and is attached to nothing — it reads as floating (adu-sawer: durians floated 0.11 m above the sacks; the chicken perched 1.11 m above its sack). Seat it on its support.`);
  }
  return failures;
}

// ---- per-shot live positions (exported *PosAt in story.ts) ----

/** Highest support top under (x, z) that the object at height y could rest on. */
function supportHeightAt(boxes, x, z, y) {
  let support = 0;
  for (const b of boxes) {
    if (b.max.y > y + FLOAT_EPS) continue;
    if (x >= b.min.x && x <= b.max.x && z >= b.min.z && z <= b.max.z) support = Math.max(support, b.max.y);
  }
  if (support > 0) return support;
  // Fallback: nearest support within 0.5 m (a perch just off the edge of its
  // support still reads as resting on it — reproduces the adu-sawer probe:
  // chicken at (-4, -11.4) vs sack1 top 0.44, 0.36 m away).
  let bestTop = 0;
  for (const b of boxes) {
    if (b.max.y > y + FLOAT_EPS || b.max.y <= 0) continue;
    const cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2;
    if (Math.hypot(cx - x, cz - z) <= 0.5) bestTop = Math.max(bestTop, b.max.y);
  }
  return bestTop;
}

function checkPosAt(storyMod, shots, supportBoxes) {
  const failures = [];
  const posAtFns = Object.entries(storyMod).filter(([k, v]) => /PosAt$/.test(k) && typeof v === "function");
  for (const [name, fn] of posAtFns) {
    for (const shot of shots) {
      const span = shot.b - shot.a;
      const frames = [
        shot.a + Math.round(span * 0.05),
        Math.round((shot.a + shot.b) / 2),
        shot.b - Math.round(span * 0.05),
      ];
      const poss = [];
      for (const f of frames) {
        try {
          const p = fn(f);
          if (p && typeof p.x === "number" && typeof p.z === "number") poss.push(p);
        } catch { /* a PosAt that throws for a frame cannot be checked — skip */ }
      }
      if (!poss.length) continue;
      if (poss.some((p) => p.held)) continue; // carried — the holder is the support
      const stationary = poss.every((p) => Math.abs(p.x - poss[0].x) < 0.01 && Math.abs(p.z - poss[0].z) < 0.01 && Math.abs((p.y ?? 0) - (poss[0].y ?? 0)) < 0.01);
      if (!stationary) continue; // moving (chase) — not a perch
      const p0 = poss[0];
      const y = p0.y ?? 0;
      const support = supportHeightAt(supportBoxes, p0.x, p0.z, y);
      if (y - support > FLOAT_EPS) {
        failures.push(`[PROP_FLOATING] ${name}() S${shot.id}: stationary at (${p0.x.toFixed(2)}, ${y.toFixed(2)}, ${p0.z.toFixed(2)}) floats ${(y - support).toFixed(2)} m above its support (top y=${support.toFixed(2)}) — it reads as floating (adu-sawer: the chicken perched 1.11 m above its sack at y 1.55). Seat it on its support.`);
      }
    }
  }
  return failures;
}

// ---- projection helpers (same camera model as qa_wide_readability) ----

function makeCamera(cam) {
  const camera = new THREE.PerspectiveCamera(cam.fov, 9 / 16, 0.1, 600);
  camera.position.set(...cam.pos);
  camera.lookAt(new THREE.Vector3(...cam.look));
  camera.updateMatrixWorld();
  return camera;
}

function projectPoint(camera, p) {
  const v = new THREE.Vector3(...p).project(camera);
  if (v.z > 1 || v.z < -1) return null;
  return { nx: v.x, ny: v.y, sx: (v.x + 1) / 2 * 1080, sy: (1 - v.y) / 2 * 1920 };
}

function rayBlocked(camPos, target, boxes) {
  const dir = new THREE.Vector3().subVectors(target, camPos);
  const dist = dir.length();
  if (dist < 1e-6) return false;
  const ray = new THREE.Ray(camPos.clone(), dir.normalize());
  const hit = new THREE.Vector3();
  for (const box of boxes) {
    if (ray.intersectBox(box, hit) && hit.distanceTo(camPos) < dist - 0.05) return true;
  }
  return false;
}

/** Per-shot visibility toggles from update(): `<var>.visible = <expr>` where <var> names a group. */
function parseVisibilityToggles(worldSrc) {
  const varToName = {};
  for (const m of worldSrc.matchAll(/(\w+)\.name\s*=\s*"([^"]+)"/g)) varToName[m[1]] = m[2];
  const toggles = {};
  for (const m of worldSrc.matchAll(/(\w+)\.visible\s*=\s*([^;\n]+)/g)) {
    const groupName = varToName[m[1]];
    if (!groupName) continue; // anonymous group (live chickens) — checked statically
    const expr = m[2].trim();
    let pred = null;
    let mm = expr.match(/^shotId\s*>=\s*(\d+)$/); if (mm) { const n = +mm[1]; pred = (s) => s >= n; }
    if (!pred) { mm = expr.match(/^shotId\s*<=\s*(\d+)$/); if (mm) { const n = +mm[1]; pred = (s) => s <= n; } }
    if (!pred) { mm = expr.match(/^shotId\s*===\s*(\d+)$/); if (mm) { const n = +mm[1]; pred = (s) => s === n; } }
    if (!pred) { mm = expr.match(/^shotId\s*!==\s*(\d+)\s*&&\s*shotId\s*!==\s*(\d+)$/); if (mm) { const a = +mm[1], b = +mm[2]; pred = (s) => s !== a && s !== b; } }
    if (!pred) { mm = expr.match(/^shotId\s*>=\s*(\d+)\s*&&\s*shotId\s*!==\s*(\d+)$/); if (mm) { const n = +mm[1], m = +mm[2]; pred = (s) => s >= n && s !== m; } }
    if (!pred) { mm = expr.match(/^shotId\s*<=\s*(\d+)\s*&&\s*shotId\s*!==\s*(\d+)$/); if (mm) { const n = +mm[1], m = +mm[2]; pred = (s) => s <= n && s !== m; } }
    if (!pred) { mm = expr.match(/^shotId\s*!==\s*(\d+)$/); if (mm) { const n = +mm[1]; pred = (s) => s !== n; } }
    if (!pred && expr === "true") pred = () => true;
    if (!pred && expr === "false") pred = () => false;
    if (pred) toggles[groupName] = pred; // unparsable expression: treat as always visible
  }
  return toggles;
}

// ---- boards: text faces cut at the frame edge ----

/** Text faces: mapped planes >= 0.35 m on a LABEL kind (pile/box/shop/sign/board).
 * A phone screen is a mapped plane too, but it is a hand prop, not a board —
 * a macro phone rig's screen is 0.5 m in the build and its edge leaving the
 * frame in a close-up is normal framing, not a clipped board. */
function boardFaces(candidates) {
  const faces = [];
  for (const c of candidates) {
    if (!c.group) continue;
    if (!LABEL_KINDS.has(c.kind)) continue;
    for (const r of meshRecords(c.group)) {
      if (r.geo !== "PlaneGeometry" || !r.hasMap) continue;
      if (Math.max(r.size.x, r.size.y, r.size.z) < 0.35) continue;
      faces.push({ propId: c.id, mesh: r.mesh, rec: r });
    }
  }
  return faces;
}

/** The 4 corners of a plane face in NDC; null if any corner is behind the camera. */
function faceCornersNdc(mesh, camera) {
  const { width: w, height: h } = mesh.geometry.parameters;
  const corners = [];
  for (const [x, y] of [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]) {
    const world = new THREE.Vector3(x, y, 0).applyMatrix4(mesh.matrixWorld);
    const camSpace = world.clone().applyMatrix4(camera.matrixWorldInverse);
    if (camSpace.z > -0.1) return null;
    const ndc = world.project(camera);
    corners.push({ x: ndc.x, y: ndc.y });
  }
  return corners;
}

function polyArea(poly) {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    a += p.x * q.y - q.x * p.y;
  }
  return Math.abs(a) / 2;
}

function clipPolygon(poly, inside, intersectFn) {
  if (!poly.length) return poly;
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const cur = poly[i], prev = poly[(i + poly.length - 1) % poly.length];
    const curIn = inside(cur), prevIn = inside(prev);
    if (curIn) {
      if (!prevIn) out.push(intersectFn(prev, cur));
      out.push(cur);
    } else if (prevIn) {
      out.push(intersectFn(prev, cur));
    }
  }
  return out;
}

const lerpTo = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** Visible area fraction of a convex quad clipped against NDC [-1, 1]^2. */
function visibleFraction(cornersNdc) {
  const total = polyArea(cornersNdc);
  if (total < 1e-6) return 1; // edge-on to the camera — not a clipping defect
  let poly = cornersNdc;
  const edges = [
    { inside: (p) => p.x >= -1, at: (a, b) => lerpTo(a, b, (-1 - a.x) / (b.x - a.x)) },
    { inside: (p) => p.x <= 1, at: (a, b) => lerpTo(a, b, (1 - a.x) / (b.x - a.x)) },
    { inside: (p) => p.y >= -1, at: (a, b) => lerpTo(a, b, (-1 - a.y) / (b.y - a.y)) },
    { inside: (p) => p.y <= 1, at: (a, b) => lerpTo(a, b, (1 - a.y) / (b.y - a.y)) },
  ];
  for (const e of edges) {
    poly = clipPolygon(poly, e.inside, e.at);
    if (!poly.length) break;
  }
  return polyArea(poly) / total;
}

/** Waiver declarations live in the episode's own story.ts (`PROP_READABILITY_WAIVERS`,
 * SHOT_CONTRAST_WAIVERS precedent, L-MUS-017). A waiver names one hero prop + the
 * check it excuses ("BOARD_CLIPPED" or "PROP_NEVER_VISIBLE") + a short reason.
 * Entries with a non-string/empty prop, a wrong check, or a missing/empty reason
 * are kept with valid: false so checkEpisode can warn and ignore them — a waiver
 * without a reason is not auditable, so it must never silently excuse a violation. */
export function normalizePropWaivers(raw) {
  if (raw == null) return [];
  if (!Array.isArray(raw)) throw new Error("PROP_READABILITY_WAIVERS must be an array of { prop, check, reason }");
  return raw.map((w) => ({
    prop: w?.prop,
    check: w?.check,
    reason: typeof w?.reason === "string" ? w.reason : "",
    valid:
      !!w && typeof w?.prop === "string" && w.prop.trim().length > 0 &&
      (w?.check === "BOARD_CLIPPED" || w?.check === "PROP_NEVER_VISIBLE") &&
      typeof w?.reason === "string" && w.reason.trim().length > 0,
  }));
}

function checkBoards(slug, faces, shots, evalCam, toggles, waivers = new Map(), waivedOut = []) {
  const failures = [];
  for (const face of faces) {
    const visibleIn = toggles[face.propId];
    for (const shot of shots) {
      if (shot.subject === face.propId) continue; // close-up on the board itself is intentional
      if (visibleIn && !visibleIn(shot.id)) continue; // toggled off this shot
      for (const u of [0.05, 0.5, 0.95]) {
        const f = Math.round(shot.a + (shot.b - shot.a) * u);
        let cam;
        try { cam = evalCam(f); } catch { continue; }
        if (!cam || !cam.pos || !cam.look) continue;
        const camera = makeCamera(cam);
        const corners = faceCornersNdc(face.mesh, camera);
        if (!corners) continue;
        // Back of the board — not visible, not clipped.
        const normal = new THREE.Vector3();
        face.mesh.getWorldDirection(normal);
        const toCam = new THREE.Vector3(...cam.pos).sub(face.rec.center).normalize();
        if (normal.dot(toCam) <= 0.05) continue;
        const frac = visibleFraction(corners);
        if (frac > BOARD_MIN_FRAC && frac < BOARD_MAX_FRAC) {
          const w = waivers.get(`${face.propId}|BOARD_CLIPPED`);
          if (w) {
            w.used = true;
            waivedOut.push(`[BOARD_CLIPPED WAIVED] ${slug} S${shot.id} (f${f}): '${face.propId}' text face is ${(frac * 100).toFixed(0)}% in frame — waived: ${w.reason}`);
          } else {
            failures.push(`[BOARD_CLIPPED] ${slug} S${shot.id} (f${f}): '${face.propId}' text face is ${(frac * 100).toFixed(0)}% in frame — cut mid-word at the frame edge (adu-sawer S1/S3: 'PE…'/'MA…'). Frame the board whole or out of frame, never half-in.`);
          }
          break; // one failure per prop per shot
        }
      }
    }
  }
  return failures;
}

// ---- never visible: in-frame AND unoccluded AND >= 40 px in at least one still ----

function isInGroup(obj, group) {
  let p = obj;
  while (p) { if (p === group) return true; p = p.parent; }
  return false;
}

/**
 * Body box of a prop group: the bbox over its meshes, excluding rope-thin
 * cylinders (r <= 0.012) and flat discs. A rope parented to the group must
 * not drag the bbox with it — adu-sawer goat: the rope is positioned in
 * world coords but parented to the rotated goat group, so it renders ~13 m
 * away and the naive group bbox centres on empty air between goat and rope.
 */
function bodyBox(group) {
  const box = new THREE.Box3();
  let found = false;
  group.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    if (o.geometry.type === "CircleGeometry") return;
    if (o.geometry.type === "CylinderGeometry") {
      const p = o.geometry.parameters || {};
      if (Math.min(p.radiusTop ?? 0, p.radiusBottom ?? 0) <= 0.012) return;
    }
    const b = new THREE.Box3().setFromObject(o);
    if (b.isEmpty()) return;
    box.union(b);
    found = true;
  });
  return found ? box : new THREE.Box3();
}

function checkNeverVisible(slug, candidates, shots, evalCam, toggles, root, waivers = new Map(), waivedOut = []) {
  const failures = [];
  for (const c of candidates) {
    if (!c.group) continue;
    // Live animals (structural) are repositioned per shot by update() — their
    // static position at the origin is meaningless, so visibility cannot be
    // checked statically. The stills checklist covers them.
    if (c.source === "structural") continue;
    const box = bodyBox(c.group);
    if (box.isEmpty()) continue;
    const center = new THREE.Vector3(); box.getCenter(center);
    const occluders = [];
    root.traverse((o) => {
      if (!o.isMesh || !o.geometry || isInGroup(o, c.group) || !isOccluderMesh(o)) return;
      const b = new THREE.Box3().setFromObject(o);
      if (!b.isEmpty()) occluders.push(b);
    });
    let seen = false, bestPx = 0, bestDesc = "";
    for (const shot of shots) {
      const visibleIn = toggles[c.id];
      if (visibleIn && !visibleIn(shot.id)) continue;
      for (const u of [0.05, 0.5, 0.95]) {
        const f = Math.round(shot.a + (shot.b - shot.a) * u);
        let cam;
        try { cam = evalCam(f); } catch { continue; }
        if (!cam || !cam.pos || !cam.look) continue;
        const camera = makeCamera(cam);
        const topP = projectPoint(camera, [center.x, box.max.y, center.z]);
        const botP = projectPoint(camera, [center.x, box.min.y, center.z]);
        const cenP = projectPoint(camera, [center.x, center.y, center.z]);
        if (!topP || !botP || !cenP) continue;
        if (Math.abs(cenP.nx) > 1 || Math.abs(cenP.ny) > 1) continue; // out of frame
        const px = Math.abs(botP.sy - topP.sy);
        if (px > bestPx) { bestPx = px; bestDesc = `S${shot.id} f${f}`; }
        if (px < MIN_VISIBLE_PX) continue;
        const camPos = new THREE.Vector3(...cam.pos);
        const pts = [
          center,
          new THREE.Vector3(center.x, box.max.y, center.z),
          new THREE.Vector3(center.x, box.min.y, center.z),
        ];
        if (pts.some((pt) => !rayBlocked(camPos, pt, occluders))) { seen = true; break; }
      }
      if (seen) break;
    }
    if (!seen) {
      const w = waivers.get(`${c.id}|PROP_NEVER_VISIBLE`);
      if (w) {
        w.used = true;
        waivedOut.push(`[PROP_NEVER_VISIBLE WAIVED] ${slug}: '${c.id}' is never readable in any still frame (best: ${bestPx.toFixed(0)} px tall at ${bestDesc || "—"}) — waived: ${w.reason}`);
      } else {
        failures.push(`[PROP_NEVER_VISIBLE] ${slug}: '${c.id}' is never readable in any still frame (best: ${bestPx.toFixed(0)} px tall at ${bestDesc || "—"}, needs >= ${MIN_VISIBLE_PX} px in-frame AND unoccluded) — it exists in the code but never appears on screen (adu-sawer: the goat was in-frame in S8/S17 but occluded in every still). Move it into an open sightline or cut it.`);
      }
    }
  }
  return failures;
}

// ---- source-level checks (world.ts text) ----

/** Text inside the parens starting at src[i] === '('. Respects quotes. Null if unbalanced. */
function parenText(src, i) {
  if (src[i] !== "(") return null;
  let depth = 0, quote = null, esc = false;
  for (let j = i; j < src.length; j++) {
    const ch = src[j];
    if (quote) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") { quote = ch; continue; }
    if (ch === "(") depth++;
    else if (ch === ")") { depth--; if (depth === 0) return src.slice(i + 1, j); }
  }
  return null;
}

/** Split on top-level commas (depth 0 across parens/braces/brackets, respecting quotes). */
function splitTopLevel(text) {
  const parts = [];
  let depth = 0, quote = null, esc = false, start = 0;
  for (let j = 0; j < text.length; j++) {
    const ch = text[j];
    if (quote) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") { quote = ch; continue; }
    if (ch === "(" || ch === "{" || ch === "[") depth++;
    else if (ch === ")" || ch === "}" || ch === "]") depth--;
    else if (ch === "," && depth === 0) { parts.push(text.slice(start, j)); start = j + 1; }
  }
  parts.push(text.slice(start));
  return parts;
}

/**
 * A speaking hero who IS the shot's subject must not be staged in side/back
 * profile while stationary (adu-sawer S4/S5: Bu RT delivers dialogue in side
 * profile, so the second eye is never visible). Mode run/walk is a chase
 * shot (exempt); a profile listener (no lip) is fine.
 */
function checkFaceProfile(worldSrc, shots) {
  const failures = [];
  const shotById = new Map(shots.map((s) => [s.id, s]));
  for (const m of worldSrc.matchAll(/makeHero\s*\(/g)) {
    const openParen = worldSrc.indexOf("(", m.index);
    const argsText = parenText(worldSrc, openParen);
    if (!argsText) continue;
    const args = splitTopLevel(argsText);
    if (args.length < 5) continue;
    const heroId = args[0].match(/"([^"]+)"/)?.[1];
    if (!heroId) continue;
    const opts = args[4];
    const facing = opts.match(/facing:\s*"(\w+)"/)?.[1] ?? "front";
    if (facing !== "side" && facing !== "back") continue;
    const lipM = opts.match(/lip:\s*([^,}\n]+)/)?.[1]?.trim();
    if (!lipM || lipM === "null" || lipM === "undefined") continue;
    const mode = opts.match(/mode:\s*"(\w+)"/)?.[1];
    if (mode === "walk" || mode === "run") continue;
    const before = worldSrc.slice(0, m.index);
    const ifMatches = [...before.matchAll(/if\s*\(([^)]*shotId[^)]*)\)/g)];
    if (!ifMatches.length) continue;
    const cond = ifMatches[ifMatches.length - 1][1];
    const shotIds = new Set();
    for (const n of cond.matchAll(/shotId\s*===\s*(\d+)/g)) shotIds.add(+n[1]);
    const range = cond.match(/shotId\s*>=\s*(\d+)\s*&&\s*shotId\s*<=\s*(\d+)/);
    if (range) for (let s = +range[1]; s <= +range[2]; s++) shotIds.add(s);
    for (const sid of shotIds) {
      const shot = shotById.get(sid);
      if (!shot || shot.subject !== heroId) continue;
      failures.push(`[FACE_PROFILE_DIALOGUE] S${sid}: '${heroId}' delivers dialogue in ${facing} profile while ${mode ?? "stand"}ing — the second eye is never visible and the face reads as turned away (adu-sawer S4/S5: Bu RT in side profile for her whole line). Stage a speaking subject facing the camera (front), or make it a chase (mode run/walk).`);
    }
  }
  return failures;
}

/** signBoardTex / createPBRSignPost calls with literal bg/textCol must have WCAG contrast >= 3. */
function checkLabelContrast(worldSrc) {
  const failures = [];
  for (const m of worldSrc.matchAll(/(signBoardTex|createPBRSignPost)\s*\(/g)) {
    const openParen = worldSrc.indexOf("(", m.index);
    const callText = parenText(worldSrc, openParen);
    if (!callText) continue;
    const key = callText.match(/"([^"]+)"/)?.[1] ?? "?";
    const bg = callText.match(/bg:\s*"(#[0-9a-fA-F]{6})"/)?.[1];
    const textCol = callText.match(/textCol:\s*"(#[0-9a-fA-F]{6})"/)?.[1];
    if (!bg || !textCol) continue; // colours come from a style default — cannot check statically
    const ratio = contrastRatio(bg, textCol);
    if (ratio < LABEL_CONTRAST_MIN) {
      failures.push(`[PROP_LABEL_LOW_CONTRAST] sign '${key}': bg ${bg} vs text ${textCol} — WCAG contrast ${ratio.toFixed(2)} < ${LABEL_CONTRAST_MIN} — the text is unreadable at a glance. Pick a text colour that stands out from the background.`);
    }
  }
  return failures;
}

/** Catch CanvasTextures created with 0 draw calls (transparent) or pure solid-fill artwork/signboards. */
function checkBlankTextures(root, candidates) {
  const failures = [];
  const labelGroups = new Set(
    (candidates || [])
      .filter((c) => c.group && LABEL_KINDS.has(c.kind))
      .map((c) => c.group),
  );
  const artNameRe = /sign|board|papan|spanduk|poster|calendar|clock|screen|tv|monitor|book|menu|label|wallart|painting/i;
  const seenTex = new Set();

  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    let p = o;
    while (p) {
      if (p.name && EXEMPT_NAME_PREFIXES.some((pre) => p.name.startsWith(pre))) return;
      p = p.parent;
    }
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const mat of mats) {
      const tex = mat?.map;
      if (!tex || (!tex.isCanvasTexture && !tex.image?.__drawOps)) continue;
      if (seenTex.has(tex)) continue;
      seenTex.add(tex);
      const ops = tex.image?.__drawOps;
      if (!ops) continue;
      const objLabel = `${o.name || o.parent?.name || "(mesh)"}`;
      const inLabelProp = [...labelGroups].some((g) => isInGroup(o, g));
      const isNamedArt = artNameRe.test(o.name || "") || artNameRe.test(o.parent?.name || "");
      if (ops.totalOps === 0) {
        failures.push(
          `[PROP_BLANK_CANVAS] Texture on '${objLabel}' (${tex.image?.width ?? "?"}x${tex.image?.height ?? "?"}) has 0 Canvas2D draw calls — the prop texture is blank.`,
        );
      } else if ((inLabelProp || isNamedArt) && ops.nonBgOps === 0) {
        failures.push(
          `[PROP_BLANK_CANVAS] Surface texture on '${objLabel}' painted only a solid background (${ops.fills} full-bg fill(s), 0 text/strokes/shapes) — sign/board/art renders blank.`,
        );
      }
    }
  });
  return failures;
}

// ---- episode runner ----

function shotAt(shots, f) {
  return shots.find((s) => f >= s.a && f < s.b) ?? shots[0];
}

function checkEpisode(slug) {
  const failures = [];
  const epDir = path.resolve(`src/series/${slug}`);
  if (!fs.existsSync(path.join(epDir, "story.ts"))) return [`[PROP_WORLD_UNBUILDABLE] episode not found: ${slug}`];
  const storyMod = loadTsModule(path.join(epDir, "story.ts"));
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : [];
  const evalCam = typeof storyMod.evalCam === "function" ? storyMod.evalCam
    : (typeof storyMod.cameraFor === "function" ? (f) => storyMod.cameraFor(shotAt(shots, f).id, f) : null);
  if (!evalCam) return [`[PROP_WORLD_UNBUILDABLE] ${slug}: no evalCam/cameraFor in story.ts — cannot project shots (fail-closed)`];
  let world, worldSrc;
  try {
    const worldMod = loadTsModule(path.join(epDir, "world.ts"));
    worldSrc = fs.readFileSync(path.join(epDir, "world.ts"), "utf8");
    const builderName = Object.keys(worldMod).find((k) => /^create.*World$/.test(k) && typeof worldMod[k] === "function");
    if (!builderName) return [`[PROP_WORLD_UNBUILDABLE] ${slug}: no exported create*World builder in world.ts — cannot build the world to check props (fail-closed)`];
    const builder = worldMod[builderName];
    // Headless: no GLB preload in Node, so CC0 templates (sandal Mint
    // first) are undefined and placeCC0Model throws by design (C5).
    // Stub ONLY for this build, restore strict behaviour after.
    const restoreCC0 = installHeadlessCC0Stub();
    let built;
    try {
      built = builder.length === 0 ? builder() : builder({ assets: { hdris: {}, pbr: {}, glbs: {} } });
    } finally {
      restoreCC0();
    }
    world = built?.root ?? built;
    if (!world || !world.isGroup) return [`[PROP_WORLD_UNBUILDABLE] ${slug}: ${builderName}() did not return a world with .root — cannot check props (fail-closed)`];
  } catch (e) {
    return [`[PROP_WORLD_UNBUILDABLE] ${slug}: world build threw (${e.message}) — cannot check props (fail-closed)`];
  }
  world.updateMatrixWorld(true);
  const heroPropsMod = loadTsModule("src/core/heroProps.ts");
  const registry = heroPropsMod.listHeroProps();
  const candidates = collectCandidates(world, registry);
  const worldRecs = worldMeshRecords(world);
  // Live (structural) groups are repositioned per shot — their static boxes
  // at the origin are not supports for per-shot positions.
  const liveGroups = new Set(candidates.filter((c) => c.source === "structural").map((c) => c.group));
  const supportBoxes = worldRecs.filter((r) => ![...liveGroups].some((g) => isInGroup(r.mesh, g))).map((r) => r.box);
  const warnings = [];
  // ---- per-episode readability waivers (PROP_READABILITY_WAIVERS) ----
  // Declarations live in the episode's own story.ts (SHOT_CONTRAST_WAIVERS
  // precedent): a waiver excuses ONLY [BOARD_CLIPPED] / [PROP_NEVER_VISIBLE]
  // for its prop, and is reported WAIVED with the reason — never a silent
  // PASS. Invalid entries warn and are ignored; unused waivers warn.
  const propWaivers = new Map();
  try {
    for (const w of normalizePropWaivers(storyMod.PROP_READABILITY_WAIVERS)) {
      if (!w.valid) {
        warnings.push(`[PROP_READABILITY_WAIVER_NO_REASON] waiver for prop '${w.prop ?? "?"}' / check '${w.check ?? "?"}' has no usable reason (prop must name a hero prop, check must be BOARD_CLIPPED or PROP_NEVER_VISIBLE, reason non-empty) — ignored, the prop is judged normally.`);
        continue;
      }
      const key = `${w.prop}|${w.check}`;
      if (propWaivers.has(key)) {
        warnings.push(`[PROP_READABILITY_WAIVER_DUPLICATE] waiver for '${w.prop}' / ${w.check} is declared twice — the first entry wins.`);
        continue;
      }
      propWaivers.set(key, { reason: w.reason, used: false });
    }
  } catch (e) {
    failures.push(`[PROP_READABILITY_WAIVER_INVALID] PROP_READABILITY_WAIVERS in story.ts is not an array of { prop, check, reason } (${e.message}) — waivers ignored (fail-closed).`);
  }
  const waivedOut = [];
  for (const c of candidates) {
    if (c.source === "registered-unlocated") {
      if (c.held2d) {
        warnings.push(`[PROP_HELD2D] '${c.id}' (${c.kind}): held prop 2D welded di pergelangan (defineHeroProp held2d) — tidak ada grup 3D by design, dilaporkan bukan PASS diam`);
      } else if (SHARED_BUILDER_KINDS.has(c.kind)) {
        warnings.push(`[PROP_UNLOCATED] (warn) '${c.id}' (${c.kind}): no built group named '${c.id}' — shared-builder prop, not statically checkable; stills checklist is the backstop.`);
      } else {
        failures.push(...checkUnlocated(c));
      }
      continue;
    }
    if (c.source === "unregistered") {
      failures.push(`[PROP_UNREGISTERED] '${c.id}' is built in the world but never declared via defineHeroProp — nothing can check its features, so an unreadable build ships silently (adu-sawer: the goat and the lion-cat were never declared). Declare it: defineHeroProp("${c.id}", { kind: "${c.kind}", shape: "...", colorHex: "#...", heightM: ... }).`);
    }
    for (const f of checkFeatures(c)) {
      if (f.startsWith("[PROP_CC0_HEADLESS_STUB]")) warnings.push(f);
      else failures.push(f);
    }
    failures.push(...checkFloating(c, worldRecs));
    failures.push(...checkHeroTexture(c)); // L-MUS-044
    failures.push(...checkOrganicBox(c)); // L-MUS-044
  }
  failures.push(...checkPosAt(storyMod, shots, supportBoxes));
  const toggles = parseVisibilityToggles(worldSrc);
  const faces = boardFaces(candidates);
  failures.push(...checkBoards(slug, faces, shots, evalCam, toggles, propWaivers, waivedOut));
  failures.push(...checkNeverVisible(slug, candidates, shots, evalCam, toggles, world, propWaivers, waivedOut));
  warnings.push(...waivedOut);
  for (const [key, w] of propWaivers) {
    if (!w.used) warnings.push(`[PROP_READABILITY_WAIVER_UNUSED] waiver for '${key.replace("|", "' / ")}' is declared but no violation needed it — the waiver excuses nothing; remove it if the prop stays readable.`);
  }
  failures.push(...checkFaceProfile(worldSrc, shots));
  failures.push(...checkLabelContrast(worldSrc));
  failures.push(...checkBlankTextures(world, candidates));
  return { failures, warnings, candidates: candidates.map((c) => `${c.id} (${c.kind}, ${c.source})`) };
}

// ---- self-test ----

function synthMesh(geo, color, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color }));
  m.position.set(x, y, z);
  return m;
}

function synthGroup(children) {
  const g = new THREE.Group();
  for (const m of children) g.add(m);
  return g;
}

/** A chicken like adu-sawer's makeChicken, parameterised by body/comb colour. */
function synthChicken(bodyCol, combCol) {
  const g = new THREE.Group();
  const body = synthMesh(new THREE.SphereGeometry(0.16, 12, 10), bodyCol, 0, 0.22, 0);
  body.scale.set(1, 0.85, 1.3);
  g.add(body);
  g.add(synthMesh(new THREE.SphereGeometry(0.085, 10, 8), bodyCol, 0, 0.38, 0.16));
  const beak = synthMesh(new THREE.ConeGeometry(0.03, 0.09, 6), "#e8a34c", 0, 0.37, 0.26);
  beak.rotation.x = Math.PI / 2;
  g.add(beak);
  g.add(synthMesh(new THREE.BoxGeometry(0.02, 0.06, 0.07), combCol, 0, 0.46, 0.16));
  const tail = synthMesh(new THREE.BoxGeometry(0.03, 0.16, 0.1), "#3a2a1a", 0, 0.34, -0.22);
  tail.rotation.x = -0.7;
  g.add(tail);
  for (const dx of [-0.06, 0.06]) g.add(synthMesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), "#e8a34c", dx, 0.07, 0));
  return g;
}

function selfTest() {
  const failures = [];
  const assert = (cond, msg) => { if (!cond) failures.push(msg); };
  const has = (list, token) => list.some((f) => f.startsWith(token));
  const worldOf = (group) => {
    const root = new THREE.Group();
    root.add(group);
    root.updateMatrixWorld(true);
    return worldMeshRecords(root);
  };

  // (a) Synthetic NEGATIVE controls — the old adu-sawer defects, rebuilt from primitives.
  // (a1) Smooth durian: no spikes, no stem.
  const sack = synthMesh(new THREE.BoxGeometry(0.5, 0.35, 0.4), "#d8c49a", 0, 0.95, 0);
  const pileGroup = synthGroup([sack, synthMesh(new THREE.IcosahedronGeometry(0.16, 1), "#6e7a2e", 0, 1.285, 0)]);
  const fSmooth = checkFeatures({ id: "durian_test", kind: "food", shape: "three spiky durians", group: pileGroup, source: "registered" });
  assert(has(fSmooth, "[PROP_FEATURE]") && fSmooth.some((f) => f.includes("'spike'")), `(a1) smooth durian must FAIL [PROP_FEATURE] spike; got: ${fSmooth.join(" | ") || "(pass)"}`);
  assert(fSmooth.some((f) => f.includes("'stem'")), `(a1) smooth durian must FAIL [PROP_FEATURE] stem; got: ${fSmooth.join(" | ") || "(pass)"}`);
  // (a2) Floating durian: bottom 1.23 over sack top 1.125 (gap 0.105).
  const floatGroup = synthGroup([
    synthMesh(new THREE.BoxGeometry(0.5, 0.35, 0.4), "#d8c49a", 0, 0.95, 0),
    synthMesh(new THREE.IcosahedronGeometry(0.16, 1), "#6e7a2e", 0, 1.39, 0),
  ]);
  const fFloat = checkFloating({ id: "durian_float", kind: "food", group: floatGroup, source: "registered" }, worldOf(floatGroup));
  assert(has(fFloat, "[PROP_FLOATING]") && fFloat.some((f) => f.includes("0.11") || f.includes("0.10")), `(a2) floating durian (gap 0.105) must FAIL [PROP_FLOATING]; got: ${fFloat.join(" | ") || "(pass)"}`);
  // (a3) Red-on-red rooster comb (RGB distance 24.0).
  const fRooster = checkFeatures({ id: "rooster_test", kind: "chicken", shape: "", group: synthChicken("#a83a2a", "#c0392b"), source: "structural" });
  assert(has(fRooster, "[PROP_FEATURE_LOW_CONTRAST]") && fRooster.some((f) => f.includes("24.0")), `(a3) red-on-red comb must FAIL [PROP_FEATURE_LOW_CONTRAST] (24.0); got: ${fRooster.join(" | ") || "(pass)"}`);
  // (a4) Faceless lion-cat: body + head + solid mane sphere, no eyes.
  const catOld = synthGroup([
    synthMesh(new THREE.SphereGeometry(0.16, 12, 10), "#e8a34c", 0, 0.13, 0),
    synthMesh(new THREE.SphereGeometry(0.09, 10, 8), "#e8a34c", 0.26, 0.26, 0),
    synthMesh(new THREE.SphereGeometry(0.14, 10, 8), "#b06a28", 0.22, 0.26, 0),
  ]);
  const fCat = checkFeatures({ id: "cat_test", kind: "cat", shape: "lion-costume cat", group: catOld, source: "unregistered" });
  assert(fCat.some((f) => f.includes("'face'")), `(a4) faceless cat must FAIL [PROP_FEATURE] face; got: ${fCat.join(" | ") || "(pass)"}`);
  // (a5) Featureless lele: torus arc + tail box only.
  const leleOld = synthGroup([
    synthMesh(new THREE.TorusGeometry(0.16, 0.05, 8, 12, Math.PI * 0.85), "#3a3f45", 0, 0.45, 0),
    synthMesh(new THREE.BoxGeometry(0.02, 0.14, 0.12), "#3a3f45", 0.12, 0.58, 0.05),
  ]);
  const fLele = checkFeatures({ id: "lele_test", kind: "catfish", shape: "", group: leleOld, source: "registered" });
  for (const feat of ["head", "eye", "fin", "whisker"]) {
    assert(fLele.some((f) => f.includes(`'${feat}'`)), `(a5) featureless lele must FAIL [PROP_FEATURE] ${feat}; got: ${fLele.join(" | ") || "(pass)"}`);
  }
  // (a6) Unlabeled pile: plain boxes, no label mesh.
  const pilePlain = synthGroup([
    synthMesh(new THREE.BoxGeometry(0.7, 0.45, 0.5), "#d8c49a", 0, 0.22, 0),
    synthMesh(new THREE.BoxGeometry(0.65, 0.42, 0.48), "#d8c49a", 0.15, 0.21, 0.2),
  ]);
  const fPile = checkFeatures({ id: "pile_test", kind: "pile", shape: "gift pile", group: pilePlain, source: "registered" });
  assert(has(fPile, "[PROP_LABEL]"), `(a6) unlabeled pile must FAIL [PROP_LABEL]; got: ${fPile.join(" | ") || "(pass)"}`);
  // (a7) Floating chicken perch: y 1.55 over sack top 0.44 (gap 1.11).
  const sackBox = new THREE.Box3(new THREE.Vector3(-0.35, 0, -0.25), new THREE.Vector3(0.35, 0.44, 0.25));
  const gapOld = 1.55 - supportHeightAt([sackBox], -0.3, -0.4, 1.55);
  assert(Math.abs(gapOld - 1.11) < 0.02, `(a7) old chicken perch gap must be 1.11 m, got ${gapOld.toFixed(2)}`);
  assert(gapOld > FLOAT_EPS, `(a7) old chicken perch gap ${gapOld.toFixed(2)} must exceed FLOAT_EPS ${FLOAT_EPS}`);
  // (a8) Clipped board: plane half out of frame.
  const camA8 = makeCamera({ pos: [0, 1.5, 6], look: [0, 1.5, 0], fov: 50 });
  const boardA8 = synthMesh(new THREE.PlaneGeometry(1.4, 1.1), "#5c3f28", 1.5, 1.5, 0);
  boardA8.updateMatrixWorld(true);
  const fracA8 = visibleFraction(faceCornersNdc(boardA8, camA8));
  assert(fracA8 > BOARD_MIN_FRAC && fracA8 < BOARD_MAX_FRAC, `(a8) half-out board must be ${BOARD_MIN_FRAC}-${BOARD_MAX_FRAC} visible, got ${fracA8.toFixed(2)}`);
  // (a9) Occluded goat: wall box between camera and target.
  const wallBox = new THREE.Box3(new THREE.Vector3(-1, 0, 2.4), new THREE.Vector3(1, 2, 2.6));
  assert(rayBlocked(new THREE.Vector3(0, 1.5, 5), new THREE.Vector3(0, 0.5, 0), [wallBox]), "(a9) ray through a wall box must be blocked");
  assert(!rayBlocked(new THREE.Vector3(0, 1.5, 5), new THREE.Vector3(3, 0.5, 0), [wallBox]), "(a9) ray past the wall box must be clear");
  // (a10) Side-profile dialogue (source-level).
  const faceSrc = `
    if (shotId === 4 || shotId === 5) {
      actors.push(
        makeHero("bu_rt", 0, 0, OUTFIT_BU_RT, {
          steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
          prop: null,
          lip: lipBuRt,
          facing: "side",
        }),
      );
    }`;
  const fFace = checkFaceProfile(faceSrc, [{ id: 4, subject: "bu_rt" }, { id: 5, subject: "bu_rt" }]);
  assert(fFace.length === 2 && fFace.every((f) => f.startsWith("[FACE_PROFILE_DIALOGUE]")), `(a10) side-profile dialogue must FAIL [FACE_PROFILE_DIALOGUE] on S4+S5; got: ${fFace.join(" | ") || "(pass)"}`);
  // (a11) Low-contrast label: bg #5c3f28 vs text #6a4a2a.
  const fContrast = checkLabelContrast(`signBoardTex("as_test", ["X"], { bg: "#5c3f28", textCol: "#6a4a2a" })`);
  assert(has(fContrast, "[PROP_LABEL_LOW_CONTRAST]"), `(a11) low-contrast label must FAIL [PROP_LABEL_LOW_CONTRAST]; got: ${fContrast.join(" | ") || "(pass)"}`);
  // (a12) [L-MUS-018] Strapless sandal: a flat sole alone is a plate, not a sandal.
  const sandalNoStrap = synthGroup([
    synthMesh(new THREE.BoxGeometry(0.26, 0.02, 0.09), "#7a4a28", 0, 0.81, 0),
  ]);
  const fSandalNoStrap = checkFeatures({ id: "sandal_test", kind: "sandal", shape: "new leather sandal with strap", group: sandalNoStrap, source: "registered" });
  assert(fSandalNoStrap.some((f) => f.includes("'strap'")), `(a12) strapless sandal must FAIL [PROP_FEATURE] 'strap'; got: ${fSandalNoStrap.join(" | ") || "(pass)"}`);
  // (a13) [L-MUS-018] Same-colour straps: dark-on-dark straps are invisible against the sole.
  const sandalSameCol = synthGroup([
    synthMesh(new THREE.BoxGeometry(0.3, 0.04, 0.11), "#7a4a28", 0, 0.82, 0),
    synthMesh(new THREE.BoxGeometry(0.02, 0.012, 0.12), "#7a4a28", 0.05, 0.845, -0.028),
    synthMesh(new THREE.BoxGeometry(0.02, 0.012, 0.12), "#7a4a28", 0.05, 0.845, 0.028),
  ]);
  const fSandalSameCol = checkFeatures({ id: "sandal_test", kind: "sandal", shape: "new sandal with V straps", group: sandalSameCol, source: "registered" });
  assert(has(fSandalSameCol, "[PROP_FEATURE_LOW_CONTRAST]"), `(a13) same-colour sandal straps must FAIL [PROP_FEATURE_LOW_CONTRAST]; got: ${fSandalSameCol.join(" | ") || "(pass)"}`);
  // (a14) Blank & solid-fill CanvasTextures must FAIL [PROP_BLANK_CANVAS].
  {
    const mkCanvasTex = (w, h, ops) => {
      const t = new THREE.CanvasTexture({ width: w, height: h, __drawOps: ops });
      t.isCanvasTexture = true;
      return t;
    };
    const blankPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 0.7),
      new THREE.MeshBasicMaterial({ map: mkCanvasTex(256, 128, { fills: 0, nonBgFills: 0, strokes: 0, texts: 0, images: 0, nonBgOps: 0, totalOps: 0 }) }),
    );
    blankPlane.name = "papan_menu";
    const solidBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 0.7),
      new THREE.MeshBasicMaterial({ map: mkCanvasTex(256, 128, { fills: 1, nonBgFills: 0, strokes: 0, texts: 0, images: 0, nonBgOps: 0, totalOps: 1 }) }),
    );
    solidBoard.name = "sign_kosong";
    const okBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(1.2, 0.7),
      new THREE.MeshBasicMaterial({ map: mkCanvasTex(256, 128, { fills: 2, nonBgFills: 1, strokes: 1, texts: 1, images: 0, nonBgOps: 3, totalOps: 4 }) }),
    );
    okBoard.name = "sign_ok";
    const gTex = synthGroup([blankPlane, solidBoard, okBoard]);
    const fTex = checkBlankTextures(gTex, []);
    assert(fTex.filter((f) => f.startsWith("[PROP_BLANK_CANVAS]")).length === 2, `(a14) blank & solid-only CanvasTextures must fail [PROP_BLANK_CANVAS] x2; got: ${fTex.join(" | ") || "(pass)"}`);
  }

  // (a15) [L-MUS-044] ep4 kurma/rafia/jejak, rebuilt VERBATIM from
  // kurma-di-pintu-pak-rt/world.ts (dates: SphereGeometry(0.032,10,8) scale
  // (1,0.75,1.5), #6e3a1e, no maps; raffia: three box(0.36,0.008,0.02);
  // prints: box(0.05,0.01,0.11) + adult box(0.09,0.01,0.22)).
  const dateMatA15 = new THREE.MeshStandardMaterial({ color: "#6e3a1e", roughness: 0.7 });
  const bungkusEp4 = synthGroup([
    synthMesh(new THREE.BoxGeometry(0.35, 0.12, 0.25), "#b59f88", 0, 0.06, 0), // kraft bundle — a packet, legitimately a box
    ...[[-0.09, 0], [0, 0.03], [0.09, -0.02]].map(([dx, dz]) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), dateMatA15);
      d.scale.set(1, 0.75, 1.5); d.position.set(dx, 0.135, dz); return d;
    }),
    ...["#c63d28", "#f0b429", "#3a7a4a"].map((col, i) =>
      synthMesh(new THREE.BoxGeometry(0.36, 0.008, 0.02), col, -0.08 + i * 0.08, 0.125, 0)),
  ]);
  const candBungkus = { id: "bungkus_kurma", kind: "wrapped bundle", shape: "kraft paper bundle, 3 dates + 'BUAT PAK RT' paper + colourful raffia string, 0.35x0.25 m", group: bungkusEp4, source: "registered" };
  const fBungkusTex = checkHeroTexture(candBungkus);
  assert(fBungkusTex.filter((f) => f.startsWith("[PROP_HERO_UNTEXTURED]")).length === 6, `(a15) ep4 bungkus_kurma must FAIL [PROP_HERO_UNTEXTURED] x6 (3 smooth dates + 3 flat raffia ribbons); got: ${fBungkusTex.join(" | ") || "(pass)"}`);
  const fBungkusBox = checkOrganicBox(candBungkus);
  assert(fBungkusBox.filter((f) => f.startsWith("[PROP_ORGANIC_BOX]")).length === 3, `(a15) ep4 bungkus_kurma must FAIL [PROP_ORGANIC_BOX] x3 (raffia ribbons, not the kraft bundle box); got: ${fBungkusBox.join(" | ") || "(pass)"}`);
  const jejakEp4 = synthGroup([
    ...[[-0.12, -0.18], [0.22, -0.02], [-0.22, 0.02], [0.14, -0.22]].map(([px, pz]) =>
      synthMesh(new THREE.BoxGeometry(0.05, 0.01, 0.11), "#8a7355", px, 0.16, pz)),
    synthMesh(new THREE.BoxGeometry(0.09, 0.01, 0.22), "#8a7355", 0.05, 0.025, 0.45),
  ]);
  const candJejak = { id: "tepung_jejak", kind: "flour spread", shape: "white flour patch 1.2 m wide + small child footprints + one adult footprint", group: jejakEp4, source: "registered" };
  const fJejakBox = checkOrganicBox(candJejak);
  assert(fJejakBox.filter((f) => f.startsWith("[PROP_ORGANIC_BOX]")).length === 5, `(a15) ep4 tepung_jejak must FAIL [PROP_ORGANIC_BOX] x5 (4 child + 1 adult slab prints); got: ${fJejakBox.join(" | ") || "(pass)"}`);
  const fJejakTex = checkHeroTexture(candJejak);
  assert(fJejakTex.filter((f) => f.startsWith("[PROP_HERO_UNTEXTURED]")).length === 5, `(a15) ep4 tepung_jejak must FAIL [PROP_HERO_UNTEXTURED] x5 (the slab prints are flat-colour boxes too — both tokens); got: ${fJejakTex.join(" | ") || "(pass)"}`);
  // (a15b) The tokens stay distinct: a smooth date is NOT a box.
  const dateOnly = synthGroup([(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), dateMatA15); d.scale.set(1, 0.75, 1.5); return d; })()]);
  assert(checkOrganicBox({ id: "kurma_only", kind: "food", shape: "3 dates", group: dateOnly, source: "registered" }).length === 0, "(a15b) a smooth date sphere must NOT fail [PROP_ORGANIC_BOX] — it is not a box (only [PROP_HERO_UNTEXTURED])");
  assert(checkHeroTexture({ id: "kurma_only", kind: "food", shape: "3 dates", group: dateOnly, source: "registered" }).length === 1, "(a15b) a smooth date sphere must fail [PROP_HERO_UNTEXTURED] x1");

  // (b) Synthetic POSITIVE controls — the fixed versions must PASS.
  const durianFixed = synthGroup([
    synthMesh(new THREE.BoxGeometry(0.5, 0.35, 0.4), "#d8c49a", 0, 0.95, 0),
    synthMesh(new THREE.IcosahedronGeometry(0.16, 1), "#6e7a2e", 0, 1.285, 0),
    ...Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return synthMesh(new THREE.ConeGeometry(0.02, 0.05, 6), "#6e7a2e", Math.cos(a) * 0.14, 1.32 + Math.sin(a) * 0.05, Math.sin(a) * 0.14);
    }),
    synthMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 6), "#5a4a2a", 0, 1.5, 0),
  ]);
  const bDurian = [...checkFeatures({ id: "durian_fixed", kind: "food", shape: "three spiky durians", group: durianFixed, source: "registered" }), ...checkFloating({ id: "durian_fixed", kind: "food", group: durianFixed, source: "registered" }, worldOf(durianFixed))];
  assert(bDurian.length === 0, `(b) fixed spiky durian must PASS; got: ${bDurian.join(" | ")}`);
  const bChicken = checkFeatures({ id: "chicken_fixed", kind: "chicken", shape: "", group: synthChicken("#e8dcc0", "#c0392b"), source: "structural" });
  assert(bChicken.length === 0, `(b) cream chicken with red comb must PASS; got: ${bChicken.join(" | ")}`);
  const catFixed = synthGroup([
    synthMesh(new THREE.SphereGeometry(0.16, 12, 10), "#e8a34c", 0, 0.13, 0),
    synthMesh(new THREE.SphereGeometry(0.09, 10, 8), "#e8a34c", 0.26, 0.26, 0),
    synthMesh(new THREE.TorusGeometry(0.13, 0.05, 8, 16), "#b06a28", 0.22, 0.26, 0),
    synthMesh(new THREE.SphereGeometry(0.018, 6, 5), "#1a1d22", 0.34, 0.29, -0.04),
    synthMesh(new THREE.SphereGeometry(0.018, 6, 5), "#1a1d22", 0.34, 0.29, 0.04),
    synthMesh(new THREE.ConeGeometry(0.03, 0.06, 4), "#e8a34c", 0.26, 0.36, -0.06),
    synthMesh(new THREE.ConeGeometry(0.03, 0.06, 4), "#e8a34c", 0.26, 0.36, 0.06),
    synthMesh(new THREE.TorusGeometry(0.12, 0.025, 6, 12, Math.PI * 1.2), "#e8a34c", -0.2, 0.1, 0.1),
  ]);
  const bCat = checkFeatures({ id: "cat_fixed", kind: "cat", shape: "lion-costume cat", group: catFixed, source: "unregistered" });
  assert(bCat.length === 0, `(b) fixed lion-cat (face+mane+ears+tail) must PASS; got: ${bCat.join(" | ")}`);
  const leleFixed = synthGroup([
    synthMesh(new THREE.TorusGeometry(0.16, 0.05, 8, 12, Math.PI * 0.85), "#3a3f45", 0, 0.45, 0),
    synthMesh(new THREE.SphereGeometry(0.06, 8, 6), "#3a3f45", 0.1, 0.6, 0.05),
    synthMesh(new THREE.SphereGeometry(0.015, 6, 5), "#101216", 0.14, 0.63, 0.0),
    synthMesh(new THREE.SphereGeometry(0.015, 6, 5), "#101216", 0.14, 0.63, 0.1),
    synthMesh(new THREE.BoxGeometry(0.02, 0.1, 0.08), "#3a3f45", -0.05, 0.5, 0),
    synthMesh(new THREE.CylinderGeometry(0.01, 0.01, 0.1, 5), "#3a3f45", 0.16, 0.58, 0.05),
    synthMesh(new THREE.BoxGeometry(0.02, 0.14, 0.12), "#3a3f45", 0.12, 0.58, 0.05),
  ]);
  const bLele = checkFeatures({ id: "lele_fixed", kind: "catfish", shape: "", group: leleFixed, source: "registered" });
  assert(bLele.length === 0, `(b) fixed lele (head+eyes+fin+whisker+tail) must PASS; got: ${bLele.join(" | ")}`);
  const labelPlane = synthMesh(new THREE.PlaneGeometry(0.6, 0.45), "#8a6a45", 0.25, 0.28, 0.55);
  labelPlane.material.map = {}; // a mapped label mesh (the gate checks presence, not texture content)
  const pileLabeled = synthGroup([
    synthMesh(new THREE.BoxGeometry(0.7, 0.45, 0.5), "#d8c49a", 0, 0.22, 0),
    labelPlane,
  ]);
  const bPile = checkFeatures({ id: "pile_fixed", kind: "pile", shape: "gift pile", group: pileLabeled, source: "registered" });
  assert(bPile.length === 0, `(b) labeled pile must PASS; got: ${bPile.join(" | ")}`);
  // (b) [L-MUS-018] Fixed sandal: green sole + dark V straps + toe post + heel strap (tiba-tiba-desember S20 rebuild).
  const strapA = synthMesh(new THREE.BoxGeometry(0.02, 0.012, 0.12), "#2a1a10", 0.05, 0.845, -0.028);
  strapA.rotation.y = 1.07;
  const strapB = synthMesh(new THREE.BoxGeometry(0.02, 0.012, 0.12), "#2a1a10", 0.05, 0.845, 0.028);
  strapB.rotation.y = -1.07;
  const sandalFixed = synthGroup([
    synthMesh(new THREE.BoxGeometry(0.3, 0.04, 0.11), "#3f7a4e", 0, 0.82, 0),
    synthMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), "#2a1a10", 0.1, 0.865, 0),
    strapA,
    strapB,
    synthMesh(new THREE.BoxGeometry(0.02, 0.012, 0.11), "#2a1a10", -0.12, 0.845, 0),
  ]);
  const bSandal = checkFeatures({ id: "sandal_fixed", kind: "sandal", shape: "new green sandal with V straps, toe post and heel strap", group: sandalFixed, source: "registered" });
  assert(bSandal.length === 0, `(b) fixed sandal (sole+straps, contrasting) must PASS; got: ${bSandal.join(" | ")}`);
  // (b) [L-MUS-044] Textured ellipsoid kurma (map + bump) + twisted-cylinder
  // raffia + foot-shaped print (heel + toes, mapped) must PASS both tokens.
  const texDateMat = new THREE.MeshStandardMaterial({ color: "#6e3a1e", roughness: 0.55 });
  texDateMat.map = {}; texDateMat.bumpMap = {};
  const kurmaTextured = synthGroup([
    (() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 18), texDateMat); d.scale.set(1, 0.75, 1.5); d.position.set(0, 0.135, 0); return d; })(),
    ...["#c63d28", "#f0b429", "#3a7a4a"].map((col, i) => {
      const s = synthMesh(new THREE.CylinderGeometry(0.004, 0.004, 0.36, 6), col, -0.08 + i * 0.08, 0.125, 0);
      s.rotation.z = Math.PI / 2; return s;
    }),
  ]);
  const candKurmaTex = { id: "bungkus_kurma", kind: "wrapped bundle", shape: "kraft paper bundle, 3 dates + 'BUAT PAK RT' paper + colourful raffia string, 0.35x0.25 m", group: kurmaTextured, source: "registered" };
  const bKurmaTex = [...checkHeroTexture(candKurmaTex), ...checkOrganicBox(candKurmaTex)];
  assert(bKurmaTex.length === 0, `(b) textured kurma + twisted-cylinder raffia must PASS both tokens; got: ${bKurmaTex.join(" | ")}`);
  const printTexMat = new THREE.MeshStandardMaterial({ color: "#8a7355", roughness: 0.95 });
  printTexMat.map = {};
  const printShaped = synthGroup([
    (() => { const h = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), printTexMat); h.scale.set(1, 0.15, 1.4); h.position.set(0, 0.005, -0.03); return h; })(),
    ...[[-0.02, 0.045], [-0.007, 0.055], [0.007, 0.055], [0.02, 0.045]].map(([x, z]) => {
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), printTexMat);
      t.scale.set(1, 0.4, 1.2); t.position.set(x, 0.004, z); return t;
    }),
  ]);
  const candPrintTex = { id: "tepung_jejak", kind: "flour spread", shape: "white flour patch 1.2 m wide + small child footprints + one adult footprint", group: printShaped, source: "registered" };
  const bPrintTex = [...checkHeroTexture(candPrintTex), ...checkOrganicBox(candPrintTex)];
  assert(bPrintTex.length === 0, `(b) foot-shaped print (heel + toes, mapped) must PASS both tokens; got: ${bPrintTex.join(" | ")}`);
  // (b2) [L-MUS-044] The reference builders in src/core/texturedProps.ts
  // pass both tokens on the same ep4 candidate declarations.
  const texturedMod = loadTsModule("src/core/texturedProps.ts");
  const refBundle = new THREE.Group();
  refBundle.add(texturedMod.createTexturedDate({ key: "selftest" }));
  refBundle.add(texturedMod.createRaffiaStrand({ key: "selftest", length: 0.36 }));
  const refPrintGroup = new THREE.Group();
  refPrintGroup.add(texturedMod.createFootprint({ key: "selftest" }));
  const bRefBundle = [...checkHeroTexture({ ...candBungkus, group: refBundle }), ...checkOrganicBox({ ...candBungkus, group: refBundle })];
  assert(bRefBundle.length === 0, `(b2) reference builders (textured date + raffia strand) must PASS both tokens; got: ${bRefBundle.join(" | ")}`);
  const bRefPrint = [...checkHeroTexture({ ...candJejak, group: refPrintGroup }), ...checkOrganicBox({ ...candJejak, group: refPrintGroup })];
  assert(bRefPrint.length === 0, `(b2) reference builder (footprint) must PASS both tokens; got: ${bRefPrint.join(" | ")}`);
  // (b2) [L-MUS-044] The Swallow jepit builder in src/core/texturedProps.ts:
  // the ADULT sandal must PASS checkFeatures (sole + contrasting V straps)
  // and both texture tokens. The CHILD sandal is deliberately NOT asserted
  // here: its true-scale 0.15 m sole cannot meet the sole locator's 0.20 m
  // floor (gate gap, see texturedProps.ts header) — do not "fix" it by
  // inflating the child sandal.
  const refSandal = new THREE.Group();
  refSandal.add(texturedMod.createSwallowSandal({ key: "selftest", size: "adult", wear: 0.65 }));
  const candSandal = { id: "sandal_swallow", kind: "sandal", shape: "green Swallow flip-flop sandal with V straps and toe post", group: refSandal, source: "registered" };
  const bRefSandal = [...checkFeatures(candSandal), ...checkHeroTexture(candSandal), ...checkOrganicBox(candSandal)];
  assert(bRefSandal.length === 0, `(b2) reference builder (adult Swallow sandal) must PASS checkFeatures + both tokens; got: ${bRefSandal.join(" | ")}`);
  const gapFixed = 1.445 - supportHeightAt([new THREE.Box3(new THREE.Vector3(-0.3, 1.125, -0.06), new THREE.Vector3(0.02, 1.445, 0.26))], -0.15, 0.1, 1.445);
  assert(gapFixed <= FLOAT_EPS, `(b) fixed chicken perch (y 1.445 on durian top 1.445) must PASS, gap ${gapFixed.toFixed(3)}`);

  // (c) Real-episode threshold controls — the OLD measured adu-sawer numbers must fail the thresholds.
  assert(1.23 - 1.125 > FLOAT_EPS, "(c) old durian gap 0.105 must exceed FLOAT_EPS");
  const combDist = rgbDist("#c0392b", "#a83a2a");
  assert(Math.abs(combDist - 24.0) < 0.5 && combDist < CONTRAST_MIN, `(c) rooster comb distance must be ~24.0 < ${CONTRAST_MIN}, got ${combDist.toFixed(1)}`);
  const creamDist = rgbDist("#c0392b", "#e8dcc0");
  assert(creamDist >= CONTRAST_MIN, `(c) cream chicken comb distance ${creamDist.toFixed(1)} must pass >= ${CONTRAST_MIN}`);
  assert(contrastRatio("#8a3a2e", "#f5ebd4") >= LABEL_CONTRAST_MIN, "(c) adu-sawer larangan label colours must pass WCAG 3.0");

  // (d) Real-episode positive control — the gate PASSES mau-uduk-gak (shipped clean).
  const mug = checkEpisode("mau-uduk-gak");
  const mugFails = Array.isArray(mug) ? mug : mug.failures;
  assert(mugFails.length === 0, `(d) gate must PASS mau-uduk-gak; got:\n${mugFails.join("\n")}`);

  // (e) Per-episode readability waivers (PROP_READABILITY_WAIVERS precedent).
  const wValid = normalizePropWaivers([{ prop: "papan_test", check: "BOARD_CLIPPED", reason: "backdrop" }]);
  assert(wValid.length === 1 && wValid[0].valid, `(e) valid waiver must normalize valid; got: ${JSON.stringify(wValid)}`);
  const wNoReason = normalizePropWaivers([{ prop: "papan_test", check: "BOARD_CLIPPED", reason: "  " }]);
  assert(wNoReason.length === 1 && !wNoReason[0].valid, `(e) waiver without a reason must be invalid; got: ${JSON.stringify(wNoReason)}`);
  const wBadCheck = normalizePropWaivers([{ prop: "papan_test", check: "PROP_FLOATING", reason: "x" }]);
  assert(wBadCheck.length === 1 && !wBadCheck[0].valid, `(e) waiver with a non-waivable check must be invalid; got: ${JSON.stringify(wBadCheck)}`);
  let threw = false;
  try { normalizePropWaivers({ prop: "x" }); } catch { threw = true; }
  assert(threw, `(e) non-array PROP_READABILITY_WAIVERS must throw (fail-closed)`);
  // (e2) BOARD_CLIPPED waived: the (a8) half-out board fails without a waiver, waives with one.
  const faceE2 = { propId: "board_test", mesh: boardA8, rec: { center: new THREE.Vector3(1.5, 1.5, 0) } };
  const shotsE2 = [{ id: 1, a: 0, b: 30 }];
  const evalCamE2 = () => ({ pos: [0, 1.5, 6], look: [0, 1.5, 0], fov: 50 });
  const fBoardNoWaiver = checkBoards("test-ep", [faceE2], shotsE2, evalCamE2, {});
  assert(fBoardNoWaiver.length === 1 && fBoardNoWaiver[0].startsWith("[BOARD_CLIPPED]"), `(e2) half-out board must FAIL [BOARD_CLIPPED] without a waiver; got: ${fBoardNoWaiver.join(" | ") || "(pass)"}`);
  const wMapE2 = new Map([["board_test|BOARD_CLIPPED", { reason: "backdrop test", used: false }]]);
  const waivedE2 = [];
  const fBoardWaived = checkBoards("test-ep", [faceE2], shotsE2, evalCamE2, {}, wMapE2, waivedE2);
  assert(fBoardWaived.length === 0 && waivedE2.length === 1 && waivedE2[0].startsWith("[BOARD_CLIPPED WAIVED]") && wMapE2.get("board_test|BOARD_CLIPPED").used, `(e2) waived board must report [BOARD_CLIPPED WAIVED] with no failure; got failures: ${fBoardWaived.join(" | ") || "(none)"}, waived: ${waivedE2.join(" | ") || "(none)"}`);
  // (e3) PROP_NEVER_VISIBLE waived: a prop parked out of frame fails without a waiver, waives with one.
  const hiddenGroup = synthGroup([synthMesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), "#8a3a2e", 50, 0.5, 0)]);
  const rootE3 = new THREE.Group();
  rootE3.add(hiddenGroup);
  rootE3.updateMatrixWorld(true);
  const candE3 = [{ id: "hidden_test", kind: "prop", group: hiddenGroup, source: "registered" }];
  const fHiddenNoWaiver = checkNeverVisible("test-ep", candE3, shotsE2, evalCamE2, {}, rootE3);
  assert(fHiddenNoWaiver.length === 1 && fHiddenNoWaiver[0].startsWith("[PROP_NEVER_VISIBLE]"), `(e3) out-of-frame prop must FAIL [PROP_NEVER_VISIBLE] without a waiver; got: ${fHiddenNoWaiver.join(" | ") || "(pass)"}`);
  const wMapE3 = new Map([["hidden_test|PROP_NEVER_VISIBLE", { reason: "set-dressing test", used: false }]]);
  const waivedE3 = [];
  const fHiddenWaived = checkNeverVisible("test-ep", candE3, shotsE2, evalCamE2, {}, rootE3, wMapE3, waivedE3);
  assert(fHiddenWaived.length === 0 && waivedE3.length === 1 && waivedE3[0].startsWith("[PROP_NEVER_VISIBLE WAIVED]") && wMapE3.get("hidden_test|PROP_NEVER_VISIBLE").used, `(e3) waived prop must report [PROP_NEVER_VISIBLE WAIVED] with no failure; got failures: ${fHiddenWaived.join(" | ") || "(none)"}, waived: ${waivedE3.join(" | ") || "(none)"}`);

  if (failures.length) {
    console.error(`[PROP_READABILITY SELF-TEST FAIL]\n${failures.join("\n")}`);
    return 1;
  }
  console.log("[PROP_READABILITY SELF-TEST PASS] (a) 15 negative controls fail as required (smooth/floating durian, red-on-red comb, faceless cat, featureless lele, unlabeled pile, floating perch 1.11 m, clipped board, occluded ray, side-profile dialogue, low-contrast label, strapless sandal, same-colour sandal straps, blank/solid CanvasTextures, ep4 kurma/rafia/jejak [PROP_HERO_UNTEXTURED]/[PROP_ORGANIC_BOX]); (b) 10 positive controls pass (spiky durian, cream chicken, lion-cat, lele, labeled pile, seated perch, fixed sandal, textured kurma + twisted-cylinder raffia, foot-shaped print, reference texturedProps builders); (c) old adu-sawer numbers fail the thresholds (gap 0.105, comb 24.0); (d) gate PASSES mau-uduk-gak; (e) waivers normalize + waive [BOARD_CLIPPED]/[PROP_NEVER_VISIBLE] with reason, ignore reason-less and non-waivable checks.");
  return 0;
}

export function runCli(args = process.argv.slice(2)) {
  if (args.includes("--self-test")) return selfTest();
  const slugIdx = args.indexOf("--slug");
  const slug = slugIdx >= 0 ? args[slugIdx + 1] : args.find((a) => !a.startsWith("--"));
  if (!slug) {
    console.error("Usage: node scripts/qa_prop_readability.mjs --slug <slug> | --self-test");
    return 1;
  }
  const result = checkEpisode(slug);
  if (Array.isArray(result)) {
    for (const f of result) console.error(f);
    console.error(`[PROP_READABILITY FAIL] ${result.length} violation(s) — world could not be checked (${slug})`);
    return 1;
  }
  for (const w of result.warnings) console.log(w);
  if (result.failures.length) {
    for (const f of result.failures) console.error(f);
    console.error(`[PROP_READABILITY FAIL] ${result.failures.length} prop readability violation(s) (${slug}) — checked: ${result.candidates.join("; ")}`);
    return 1;
  }
  console.log(`[PROP_READABILITY PASS] ${slug}: ${result.candidates.length} hero prop(s) readable — ${result.candidates.join("; ")}`);
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_prop_readability.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
