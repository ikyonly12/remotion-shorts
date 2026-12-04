// Placebo Brain Cutaway Rig (v3.3).
// Sculpted 3D diorama explaining the placebo effect: expectation alone makes
// the brain release endorphin & dopamine, the body's own painkillers.
// A glowing brain sends endorphin (amber) + dopamine (violet) bubbles to an
// aching body figure (shot 16); a receptor diagram shows an endorphin bubble
// docking and lighting the opioid receptor — then a naloxone bubble blocks
// the receptor and the glow dies (Levine dkk. 1978, shots 17–18).
//
// D2 (ep08, CRITICAL): the sentence belt text MUST read correctly, never
// mirrored. The belt material is FrontSide + fully opaque (L042) and the
// phrase is drawn NORMALLY with repeat.x = 1 — NO flip of any kind. The
// old "cylinder UVs mirror the text, flip it" lore is FALSE in pixels:
// high-magnification glyph inspection of the R3 full video (f1225/f1245)
// shows "HARAPAN" with NORMAL glyphs (R bowl-left, P bowl-left, N diagonal
// TL-BR), and the shipped ep08 video reads "PAK RT MENANG LOTRE" correctly
// too. The "mirror" diagnoses (ep08 R1, ep09 R3, ep09 QA-final) were
// misreads of small stills; every flip applied on that misread (-1 in
// b9ed9c7, canvas-mirror in d5d47ba, red-belt probe f727b30) renders
// MIRRORED instead. RULE: belt text is drawn NORMALLY with repeat.x = 1;
// verify ONLY by high-mag glyph inspection (E spine side, R bowl side, N
// diagonal), never small stills or image correlation (both misled QA
// twice). See L060 (corrected, final).
// Every other label is FrontSide + opaque too. Follows the established
// cutaway-rig pattern (`createGossipTruthMeterRig`): grounded plinth,
// open-front diorama, animated elements via `update(t)` — no flat diagram.
import * as THREE from "three";
import { NOINK } from "./ink";
import { ctex } from "./paint";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";
import { signBoardTex } from "./textures";

type V3 = [number, number, number];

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
    // FrontSide + opaque: a DoubleSide label seen from behind renders mirrored.
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  m.layers.set(NOINK);
  return m;
}

/**
 * Rotating sentence belt around the brain pedestal.
 * D2: FrontSide + opaque (L042) and NO flip of any kind — the phrase is
 * drawn normally with repeat.x = 1. The old "cylinder UVs mirror the text,
 * flip it" lore is FALSE in pixels: the R3 full video reads "HARAPAN"
 * correctly with normal glyphs, and every flip (-1, canvas-mirror) renders
 * mirrored. The "mirror" diagnoses (ep08 R1, ep09 R3, ep09 QA-final) were
 * misreads of small stills; verify ONLY by high-mag glyph inspection.
 * R3 FIX (ep09 S16, same round — R3 stills): the belt read MIRRORED
 * ("NYERI REDA" backwards) from the S16 camera. The R3 agent flipped
 * repeat.x to +1 on a "camera-side-dependent sign" theory (L060) — and
 * the full video from that commit reads CORRECTLY (high-mag glyph
 * inspection: "HARAPAN" normal R/P/N). The R3 fix was RIGHT; the QA-final
 * "still mirrored" finding was a MISREAD of small stills (same trap as
 * ep08 R1). The QA-final flips that followed (-1 in b9ed9c7, canvas-mirror
 * in d5d47ba, red-belt probe f727b30) each render MIRRORED — verified by
 * high-mag glyphs (E spine-right, R bowl-right) and by pixel-diff
 * (b9ed9c7 vs d5d47ba stills identical: both apply exactly one mirror).
 * CORRECT STATE, restored here: normal canvas + repeat.x = 1. L060
 * corrected (see lessons.json).
 */
function makePlaceboBelt(key: string): { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial } {
  const tex = ctex(`pb_belt_${key}`, 1024, 128, (g) => {
    g.fillStyle = "#241d16";
    g.fillRect(0, 0, 1024, 128);
    g.fillStyle = "#ffd98a";
    g.font = "bold 52px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    // D2: the phrase is drawn NORMALLY (no canvas mirror, no texture flip).
    // Verified in pixels: the R3 full video reads "HARAPAN" correctly with
    // normal glyphs, and every mirror attempt (-1, canvas-mirror) renders
    // mirrored. Do NOT "fix" this — see the header note and L060.
    for (let i = 0; i < 3; i++) g.fillText("HARAPAN • ENDORFIN • NYERI REDA  •  ", 170 + i * 341, 66);
  });
  tex.wrapS = THREE.RepeatWrapping;
  // D2: NO flip. repeat.x = 1 and the canvas is drawn normally — the belt
  // reads correctly like this (R3 video, high-mag glyph inspection). The
  // ep08 "FrontSide mirrors the text" lore and both QA-final flips were
  // misreads; any mirror applied here renders mirrored. If a future still
  // seems to show mirrored text, verify with high-mag glyph inspection
  // (E spine side, R bowl side, N diagonal) before touching this code.
  tex.repeat.x = 1;
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: false, opacity: 1 });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 48, 1, true), mat);
  mesh.castShadow = true;
  return { mesh, mat };
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (v: number): number => {
  const k = clamp01(v);
  return k * k * (3 - 2 * k);
};
const lerpV3 = (a: V3, b: V3, k: number): V3 => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];

export function createPlaceboBrainRig(opts: { key: string }): {
  group: THREE.Group;
  update: (t: number) => void;
} {
  const { key } = opts;
  const group = new THREE.Group();

  const teakMat = makePBRMat({ key: `pb_tk_${key}`, color: "#4a3423", roughness: 0.78 });
  const groundMat = makePBRMat({ key: `pb_gd_${key}`, color: "#3d4a2f", roughness: 0.9 });
  const poleMat = makePBRMat({ key: `pb_pl_${key}`, color: "#2d3542", roughness: 0.35, metalness: 0.6 });

  // Solid teak plinth touching y=0 (ZERO floating!) + diorama ground strip.
  // 4.2 m wide so the brain column (left), the body figure (centre-right)
  // and the receptor diagram (right) all clear the belt sweep radius.
  const plinth = new THREE.Mesh(boxGeo(V(-2.1, 0, -0.65), V(2.1, 0.42, 0.65), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = true;
  const ground = new THREE.Mesh(boxGeo(V(-2.0, 0.42, -0.52), V(2.0, 0.5, 0.52), 0, true), groundMat);
  ground.castShadow = ground.receiveShadow = true;
  group.add(plinth, ground);

  // Mini-gapura frame carrying the labels ABOVE the belt sweep (L031:
  // labels sit at y>=2.5, the belt top is y=1.35, so nothing crosses them).
  // L043: beam + labels sit high so a rig-centred camera (look y≈1.5) puts
  // the beam near the top edge, not mid-frame.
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

  // Title (left, above the brain slice) + LEVINE 1978 (right, above the
  // receptor slice). L031: neon_box draws its main line in accentBg on a
  // near-white glow — always a DARK accentBg (#8a3d16). M1: both labels are
  // centred on their slices with margin from the portrait frame edges.
  const titleLabel = makeLabel(`pb_tt_${key}`, ["OTAK MELEPAS ENDORFIN", "& DOPAMIN"], "papan_kayu_cat", 1.45, 0.42, {
    bg: "#4a3423",
    accentBg: "#d9a24e",
    textCol: "#f2e7ce",
    fontSize: 38,
  });
  titleLabel.position.set(-0.85, 2.72, -0.38);
  group.add(titleLabel);
  const levineLabel = makeLabel(`pb_lv_${key}`, ["LEVINE 1978"], "neon_box", 1.05, 0.3, {
    bg: "#132033",
    accentBg: "#8a3d16",
    textCol: "#fff3d6",
    fontSize: 42,
  });
  levineLabel.position.set(0.95, 2.72, -0.38);
  group.add(levineLabel);

  // --- Brain (left): glowing ellipsoid + gyri tubes on a pedestal pole.
  const brainX = -1.15;
  const brainPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.35, 10), poleMat);
  brainPole.position.set(brainX, 1.1, 0);
  brainPole.castShadow = true;
  group.add(brainPole);
  const brainMat = new THREE.MeshStandardMaterial({
    color: "#e07856",
    emissive: "#ff9a3c",
    emissiveIntensity: 0.7,
    roughness: 0.55,
  });
  const brain = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), brainMat);
  brain.scale.set(1, 0.76, 1.18);
  brain.position.set(brainX, 1.95, 0);
  brain.castShadow = true;
  group.add(brain);
  const gyriMat = new THREE.MeshStandardMaterial({ color: "#c96a4e", roughness: 0.6 });
  const gyriCurves: Array<Array<V3>> = [
    [[-0.3, 0.22, 0.1], [-0.1, 0.3, 0.28], [0.12, 0.24, 0.2], [0.3, 0.14, -0.05]],
    [[-0.32, 0.05, -0.15], [-0.05, 0.14, -0.3], [0.2, 0.08, -0.22], [0.34, -0.05, 0.05]],
    [[-0.25, -0.14, 0.25], [0.0, -0.06, 0.38], [0.25, -0.12, 0.28], [0.32, -0.2, 0.0]],
  ];
  for (const pts of gyriCurves) {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(brainX + x, 1.95 + y, z)));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.035, 8), gyriMat);
    group.add(tube);
  }

  // Sentence belt around the brain pedestal (rotates; D2 fix applied).
  const beltGroup = new THREE.Group();
  beltGroup.position.set(brainX, 1.05, 0);
  const belt = makePlaceboBelt(key);
  beltGroup.add(belt.mesh);
  group.add(beltGroup);
  const dimCol = new THREE.Color("#7d7466");
  const brightCol = new THREE.Color("#ffd98a");
  const tmpCol = new THREE.Color();

  // Supporting fact (SCRIPT.md, verified): Parkinson patients told they had
  // a 75% chance of levodopa released dopamine on placebo. Small label on
  // the plinth front, inside the brain slice.
  const parkinsonLabel = makeLabel(
    `pb_pk_${key}`,
    ["PARKINSON: DIKATAKAN 75%", "DAPAT LEVODOPA → DOPAMIN"],
    "papan_kayu_cat",
    0.95,
    0.3,
    { bg: "#2b2f38", accentBg: "#8a93a6", textCol: "#ffe9c4", fontSize: 34 },
  );
  parkinsonLabel.position.set(-1.15, 0.68, 0.56);
  group.add(parkinsonLabel);

  // --- Aching body figure (centre-right): muted-teal mannequin holding its
  // waist; a red pain glow at the waist fades as the bubbles arrive.
  const bodyX = 0.35;
  const bodyMat = makePBRMat({ key: `pb_bd_${key}`, color: "#5a7a8a", roughness: 0.7 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.45, 6, 12), bodyMat);
  torso.position.set(bodyX, 1.05, 0.1);
  torso.castShadow = true;
  group.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), bodyMat);
  head.position.set(bodyX, 1.52, 0.1);
  head.castShadow = true;
  group.add(head);
  for (const lx of [-0.08, 0.08]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.4, 4, 8), bodyMat);
    leg.position.set(bodyX + lx, 0.72, 0.1);
    leg.castShadow = true;
    group.add(leg);
  }
  const armHang = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.34, 4, 8), bodyMat);
  armHang.position.set(bodyX + 0.19, 1.08, 0.1);
  armHang.rotation.z = 0.15;
  group.add(armHang);
  const armWaist = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.3, 4, 8), bodyMat);
  armWaist.position.set(bodyX - 0.14, 0.98, 0.16);
  armWaist.rotation.set(0.5, 0, 0.9);
  group.add(armWaist);
  const painMat = new THREE.MeshStandardMaterial({
    color: "#c22e2e",
    emissive: "#ff3b30",
    emissiveIntensity: 1.1,
    roughness: 0.4,
  });
  const painGlow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), painMat);
  painGlow.position.set(bodyX - 0.07, 0.95, 0.24);
  group.add(painGlow);

  // Endorphin (amber) + dopamine (violet) bubbles flowing brain -> body.
  const flowCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.72, 1.8, 0.14),
    new THREE.Vector3(-0.2, 2.1, 0.4),
    new THREE.Vector3(0.3, 1.35, 0.16),
  );
  const bubbleMats = [
    new THREE.MeshBasicMaterial({ color: "#ffb454", transparent: true, opacity: 0.95 }),
    new THREE.MeshBasicMaterial({ color: "#b678e8", transparent: true, opacity: 0.95 }),
  ];
  const flowBubbles: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(i % 3 === 2 ? 0.06 : 0.045, 10, 8), bubbleMats[i % 3 === 2 ? 1 : 0]);
    b.scale.setScalar(1);
    group.add(b);
    flowBubbles.push(b);
  }

  // --- Receptor diagram (right): cup + glow ring; endorphin docks and the
  // ring lights; naloxone arrives and the glow dies (Levine 1978).
  const cupX = 1.35;
  const cupZ = 0.15;
  const cupStand = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.55, 10), poleMat);
  cupStand.position.set(cupX, 0.78, cupZ);
  cupStand.castShadow = true;
  group.add(cupStand);
  const cupProfile: Array<[number, number]> = [
    [0.001, 0], [0.09, 0], [0.11, 0.02], [0.12, 0.08], [0.1, 0.14], [0.11, 0.16],
  ];
  const cupMat = makePBRMat({ key: `pb_cp_${key}`, color: "#3a5c75", roughness: 0.4, metalness: 0.2 });
  const cup = new THREE.Mesh(
    new THREE.LatheGeometry(cupProfile.map(([x, y]) => new THREE.Vector2(x, y)), 18),
    cupMat,
  );
  cup.position.set(cupX, 1.0, cupZ);
  cup.castShadow = true;
  group.add(cup);
  const ringMat = new THREE.MeshStandardMaterial({
    color: "#3a2c14",
    emissive: "#7dff9a",
    emissiveIntensity: 0.05,
    roughness: 0.4,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 10, 28), ringMat);
  ring.position.set(cupX, 1.08, cupZ);
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  const receptorLabel = makeLabel(`pb_rc_${key}`, ["RESEPTOR OPIOID"], "papan_kayu_cat", 0.62, 0.2, {
    bg: "#2b2f38",
    accentBg: "#8a93a6",
    textCol: "#f2ead2",
    fontSize: 40,
  });
  receptorLabel.position.set(cupX, 2.02, 0.3);
  group.add(receptorLabel);

  // Docking bubbles + their static type labels (labels stay put; the
  // bubbles travel between the label and the cup).
  const endoStart: V3 = [1.02, 1.95, 0.35];
  const naloStart: V3 = [1.68, 1.95, 0.05];
  const cupMouth: V3 = [cupX, 1.18, cupZ];
  const endoAway: V3 = [1.35, 2.0, 0.55];
  const endoBubble = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), bubbleMats[0]);
  endoBubble.position.set(...endoStart);
  group.add(endoBubble);
  const naloBubble = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 12, 10),
    new THREE.MeshBasicMaterial({ color: "#8a2a3c", transparent: true, opacity: 0.95 }),
  );
  naloBubble.position.set(...naloStart);
  group.add(naloBubble);
  const endoLabel = makeLabel(`pb_en_${key}`, ["ENDORFIN"], "papan_kayu_cat", 0.42, 0.15, {
    bg: "#2b2f38",
    accentBg: "#d9a24e",
    textCol: "#ffe9c4",
    fontSize: 40,
  });
  endoLabel.position.set(1.02, 1.72, 0.35);
  group.add(endoLabel);
  const naloLabel = makeLabel(`pb_nx_${key}`, ["NALOXONE"], "papan_kayu_cat", 0.42, 0.15, {
    bg: "#2b2f38",
    accentBg: "#8a2a3c",
    textCol: "#ffd9de",
    fontSize: 40,
  });
  naloLabel.position.set(1.68, 1.72, 0.05);
  group.add(naloLabel);

  const update = (t: number): void => {
    // One full placebo cycle per ~12 s: belt orbits, brain glows, bubbles
    // flow, the receptor lights on docking and dies on naloxone block.
    const cycleU = (t * 0.0833) % 1; // 12 s period
    beltGroup.rotation.y = t * 0.45;
    tmpCol.copy(dimCol).lerp(brightCol, 0.25 + 0.75 * cycleU);
    belt.mat.color.copy(tmpCol);
    brainMat.emissiveIntensity = 0.7 + 0.45 * Math.sin(t * 0.9);

    for (let i = 0; i < flowBubbles.length; i++) {
      const ph = (t * 0.09 + i / flowBubbles.length) % 1;
      const p = flowCurve.getPoint(ph);
      flowBubbles[i].position.copy(p);
      flowBubbles[i].scale.setScalar(0.7 + 0.5 * Math.sin(ph * Math.PI));
    }
    // Pain fades as each bubble wave arrives, then returns for the next cycle.
    painMat.emissiveIntensity = 1.15 - 0.85 * smooth((cycleU - 0.1) / 0.6);

    // Receptor phase: dock (u<0.4) -> hold (0.4-0.55) -> naloxone block (>0.55).
    if (cycleU < 0.4) {
      endoBubble.position.set(...lerpV3(endoStart, cupMouth, smooth(cycleU / 0.4)));
      naloBubble.position.set(...naloStart);
      ringMat.emissiveIntensity = 0.05 + 1.25 * smooth(cycleU / 0.4);
    } else if (cycleU < 0.55) {
      endoBubble.position.set(...cupMouth);
      naloBubble.position.set(...naloStart);
      ringMat.emissiveIntensity = 1.3;
    } else {
      const k = smooth((cycleU - 0.55) / 0.25);
      endoBubble.position.set(...lerpV3(cupMouth, endoAway, k));
      naloBubble.position.set(...lerpV3(naloStart, cupMouth, k));
      ringMat.emissiveIntensity = 1.3 - 1.25 * k;
    }
  };

  return { group, update };
}
