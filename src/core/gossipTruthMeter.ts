// Gossip Truth Meter Cutaway Rig (v3.3).
// Sculpted 3D diorama explaining the illusory truth effect (Hasher,
// Goldstein & Toppino 1977): the same sentence repeated three times feels
// truer every time. A text belt reading "PAK RT MENANG LOTRE" orbits a
// vertical truth meter; each full orbit raises the meter one level (1 -> 2
// -> 3) and the sentence grows brighter (dim -> bright -> glaring); a bar
// graph beside it lights up 4,2 -> 4,6 -> 4,7 in sequence under a
// "HASHER 1977" plaque. Follows the established cutaway-rig promotion
// pattern (`createInversionCutawayRig`): grounded plinth, open-front
// diorama, animated elements via `update(t)` — no flat diagram.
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
  const tex = signBoardTex(key, lines, {
    w: 512,
    h: Math.round(512 * (h / w)),
    style,
    bg: opts.bg ?? "#20242c",
    accentBg: opts.accentBg ?? "#d9a24e",
    textCol: opts.textCol ?? "#f4ead2",
    fontSize: opts.fontSize ?? 46,
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true }),
  );
  m.layers.set(NOINK);
  return m;
}

/** Rotating sentence belt: the phrase repeated around an open cylinder. */
function makeSentenceBelt(key: string): { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial } {
  const tex = ctex(`gtm_belt_${key}`, 1024, 128, (g) => {
    g.fillStyle = "#241d16";
    g.fillRect(0, 0, 1024, 128);
    g.fillStyle = "#ffd98a";
    g.font = "bold 58px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    // Phrase 3x around the belt so it reads from every orbit angle.
    // D2: the phrase is drawn NORMALLY (no canvas mirror, no texture flip).
    // Verified in pixels: the shipped ep08 video reads "PAK RT MENANG
    // LOTRE" correctly with normal glyphs (E spine-left, R bowl-left, N
    // diagonal TL-BR, B bowls-right), and every mirror attempt (-1 in
    // b9ed9c7, canvas-mirror in d5d47ba) renders MIRRORED. The ep08 "D2
    // mirrored" record was a misread of small stills — do NOT "fix" this.
    for (let i = 0; i < 3; i++) g.fillText("PAK RT MENANG LOTRE  •  ", 170 + i * 341, 66);
  });
  tex.wrapS = THREE.RepeatWrapping;
  // L042: FrontSide + opaque. DoubleSide + transparent rendered the FAR
  // side of the belt THROUGH the near side, so its text appeared mirrored
  // on top of the near-side text (gosip S13/S15 R1: "PAK RT MENANG LOTRE"
  // unreadable). FrontSide alone culls the far side — and the front arc
  // reads correctly with NO flip (repeat.x = 1, normal canvas), verified
  // by high-mag glyph inspection of the shipped ep08 video. If a future
  // still seems to show mirrored text, verify with high-mag glyphs (E
  // spine side, R bowl side, N diagonal) before touching this code.
  tex.repeat.x = 1;
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: false, opacity: 1 });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 0.34, 48, 1, true), mat);
  mesh.castShadow = true;
  return { mesh, mat };
}

export function createGossipTruthMeterRig(opts: { key: string }): {
  group: THREE.Group;
  update: (t: number) => void;
} {
  const { key } = opts;
  const group = new THREE.Group();

  const teakMat = makePBRMat({ key: `gtm_tk_${key}`, color: "#4a3423", roughness: 0.78 });
  const groundMat = makePBRMat({ key: `gtm_gd_${key}`, color: "#3d4a2f", roughness: 0.9 });
  const poleMat = makePBRMat({ key: `gtm_pl_${key}`, color: "#2d3542", roughness: 0.35, metalness: 0.6 });

  // Solid teak plinth touching y=0 (ZERO floating!) + diorama ground strip.
  // 4.2 m wide so the meter column (left) and the score graph (right) both
  // clear the 1.02 m belt sweep radius.
  const plinth = new THREE.Mesh(boxGeo(V(-2.1, 0, -0.65), V(2.1, 0.42, 0.65), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = true;
  const ground = new THREE.Mesh(boxGeo(V(-2.0, 0.42, -0.52), V(2.0, 0.5, 0.52), 0, true), groundMat);
  ground.castShadow = ground.receiveShadow = true;
  group.add(plinth, ground);

  // Mini-gapura frame carrying the labels ABOVE the belt sweep (L031: every
  // cutaway label must clear the swept volume of moving elements — the belt
  // top is y=1.35, so labels sit at y>=2.5 on the beam, never in its path).
  // L043: the beam/labels were at y=2.92/2.62 while the S13/S15 cameras
  // looked at y=1.8 — the beam cut across the upper third and the top 40%
  // of frame was empty. Beam + labels raised so a rig-centred camera
  // (look y≈1.5) puts the beam near the top edge, not mid-frame.
  const postGeo = new THREE.CylinderGeometry(0.05, 0.06, 3.05, 8);
  for (const px of [-1.95, 1.95]) {
    const post = new THREE.Mesh(postGeo, poleMat);
    post.position.set(px, 1.52, -0.45);
    post.castShadow = true;
    group.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.12, 0.1), teakMat);
  beam.position.set(0, 3.02, -0.45);
  beam.castShadow = true;
  group.add(beam);

  // L043/M1: the title was 1.7 m wide at x=-0.95 (spans -1.8..-0.1) — its
  // left edge was cut in the S13/S15 portrait slices. Narrowed to 1.45 m
  // and centred on the belt+meter slice.
  const titleLabel = makeLabel(`gtm_tt_${key}`, ["GOSIP DIULANG 3×", "MAKIN SERING, MAKIN TERASA BENAR"], "papan_kayu_cat", 1.45, 0.42, {
    bg: "#4a3423",
    accentBg: "#d9a24e",
    textCol: "#f2e7ce",
    fontSize: 38,
  });
  titleLabel.position.set(-0.85, 2.72, -0.38);
  group.add(titleLabel);
  // L031: neon_box draws its main line in accentBg on a near-white glow —
  // always a DARK accentBg (pale #e09a3e was unreadable in ep07).
  const hasherLabel = makeLabel(`gtm_hs_${key}`, ["HASHER 1977"], "neon_box", 1.05, 0.3, {
    bg: "#132033",
    accentBg: "#8a3d16",
    textCol: "#fff3d6",
    fontSize: 42,
  });
  hasherLabel.position.set(0.95, 2.72, -0.38);
  group.add(hasherLabel);

  // Vertical truth-meter column (left of the belt, clear of its sweep):
  // pole + 3 stacked segments that light up one per orbit.
  const meterPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.2, 10), poleMat);
  meterPole.position.set(-1.35, 1.6, 0.15);
  meterPole.castShadow = true;
  group.add(meterPole);
  const meterBase = new THREE.Mesh(boxGeo(V(-1.62, 0.5, -0.08), V(-1.08, 0.58, 0.38), 0, true), poleMat);
  group.add(meterBase);
  const meterMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.MeshStandardMaterial({
      color: "#3a2c14",
      emissive: "#ffb454",
      emissiveIntensity: 0.05,
      roughness: 0.4,
      metalness: 0.1,
    });
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.3), m);
    seg.position.set(-1.35, 0.82 + i * 0.48, 0.15);
    seg.castShadow = true;
    group.add(seg);
    meterMats.push(m);
  }
  // L047: poster_kertas renders light paper — at 0.62 m wide the two-line
  // label read as a blank white card in stills. Dark papan_kayu_cat with
  // cream text stays readable at small sizes.
  const meterLabel = makeLabel(`gtm_mt_${key}`, ["METER", "KEBENARAN"], "papan_kayu_cat", 0.55, 0.26, {
    bg: "#2b2f38",
    accentBg: "#8a93a6",
    textCol: "#f2ead2",
    fontSize: 40,
  });
  meterLabel.position.set(-1.3, 2.32, 0.32);
  group.add(meterLabel);

  // Rotating sentence belt around the central pole.
  const beltGroup = new THREE.Group();
  beltGroup.position.set(0, 1.18, 0);
  const belt = makeSentenceBelt(key);
  belt.mesh.position.y = 0;
  beltGroup.add(belt.mesh);
  const beltPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.9, 10), poleMat);
  beltPole.position.set(0, 0.45, 0);
  beltPole.castShadow = true;
  group.add(beltPole);
  group.add(beltGroup);

  // Travelling pulse riding the belt circle (never at the group origin).
  const pulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#ffcf7d", transparent: true, opacity: 0.95 }),
  );
  pulse.scale.setScalar(1.4);
  pulse.position.set(1.02, 1.18, 0);
  group.add(pulse);

  // Score graph (right of the belt, clear of its sweep): bars 4,2 / 4,6 / 4,7.
  // L047: the old heights (score * 0.2 = 0.84 / 0.92 / 0.94) were nearly
  // identical, so the "rising" trend was invisible, and the 0.3 m
  // poster_kertas value labels read as blank white cards. Heights are now
  // visibly stepped (0.55 / 0.85 / 1.15 — last bar 2x the first), bars sit
  // closer together inside the S15 portrait slice, and value labels are
  // larger, dark papan_kayu_cat, high-contrast.
  const SCORES = [4.2, 4.6, 4.7];
  const BAR_HEIGHTS = [0.55, 0.85, 1.15];
  const barMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 3; i++) {
    const h = BAR_HEIGHTS[i];
    const m = new THREE.MeshStandardMaterial({
      color: "#241a10",
      emissive: "#ffcf7d",
      emissiveIntensity: 0.05,
      roughness: 0.4,
      metalness: 0.1,
    });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, 0.2), m);
    bar.position.set(1.28 + i * 0.32, 0.5 + h / 2, 0.35);
    bar.castShadow = true;
    group.add(bar);
    barMats.push(m);
    const valLabel = makeLabel(`gtm_v${i}_${key}`, [SCORES[i].toFixed(1).replace(".", ",")], "papan_kayu_cat", 0.36, 0.18, {
      bg: "#2b2f38",
      accentBg: "#8a93a6",
      textCol: "#ffe9c4",
      fontSize: 50,
    });
    valLabel.position.set(1.28 + i * 0.32, 0.5 + h + 0.14, 0.46);
    group.add(valLabel);
  }

  const dimCol = new THREE.Color("#7d7466");
  const brightCol = new THREE.Color("#ffd98a");
  const tmpCol = new THREE.Color();
  const update = (t: number): void => {
    // One full 1 -> 2 -> 3 rise per ~11 s: the belt orbits, the meter climbs,
    // the sentence brightens, the graph lights left to right.
    const cycleU = (t * 0.09) % 1;
    const level = 1 + Math.floor(cycleU * 3); // 1, 2, or 3
    beltGroup.rotation.y = t * 0.45;
    tmpCol.copy(dimCol).lerp(brightCol, 0.25 + 0.75 * cycleU);
    belt.mat.color.copy(tmpCol);
    for (let i = 0; i < 3; i++) {
      const on = level > i;
      meterMats[i].emissiveIntensity = on ? 1.3 : 0.05;
      meterMats[i].color.set(on ? "#ffb454" : "#3a2c14");
      const barOn = cycleU > i / 3;
      barMats[i].emissiveIntensity = barOn ? 1.2 : 0.05;
      barMats[i].color.set(barOn ? "#ffcf7d" : "#3a2c14");
    }
    const ang = t * 0.45;
    pulse.position.set(Math.sin(ang) * 1.02, 1.18, Math.cos(ang) * 1.02);
    pulse.scale.setScalar(1.4 + 0.3 * Math.sin(t * Math.PI * 2 * 2.2));
  };

  return { group, update };
}
