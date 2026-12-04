// Trust Issue & Side-Stand Mechanical Cutaway Rig (`v3.3`).
// Reusable 3D diorama illustrating two linked mechanisms side-by-side:
//   1. Left bay (Psychology): Repeated false-alarm pranks (`PRANK 1x -> 2x -> 3x`) desensitizing rider attention
//      from green alert (`WASPADA`) down into critical ignore zone (`TRUST ISSUE 0%`).
//   2. Right bay (Mechanics): Weak kickstand return spring dropping past the safety angle upon road jolt,
//      tripping the Side Stand Switch (`CUT OFF`) and breaking the ignition spark loop.
// Follows L042/L043/L047/L060 calibration: FrontSide opaque signage, dark high-contrast label plaques,
// visibly stepped bar progression (0.38 -> 0.85 -> 1.42 m), zero headroom voids, and pure `update(phase01)`.
import * as THREE from "three";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";
import { signBoardTex } from "./textures";

function makePlaque(
  key: string,
  lines: string[],
  style: "papan_kayu_cat" | "neon_box" | "seng_jadul",
  w: number,
  h: number,
  opts: { bg?: string; accentBg?: string; textCol?: string; fontSize?: number } = {},
): THREE.Mesh {
  const tex = signBoardTex(key, lines, {
    w: 512,
    h: Math.round(512 * (h / w)),
    style,
    bg: opts.bg ?? "#1c222b",
    accentBg: opts.accentBg ?? "#d99b38",
    textCol: opts.textCol ?? "#f4efe0",
    fontSize: opts.fontSize ?? 42,
    weathered: false,
  });
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: false }),
  );
  m.layers.set(NOINK);
  return m;
}

export function createStandarTrustCutawayRig(opts: { key: string }): {
  group: THREE.Group;
  update: (phase01: number) => void;
} {
  const { key } = opts;
  const group = new THREE.Group();

  const plinthMat = makePBRMat({ key: `stc_pl_${key}`, color: "#2c313a", roughness: 0.65, metalness: 0.25 });
  const stageMat = makePBRMat({ key: `stc_st_${key}`, color: "#3d434e", roughness: 0.82 });
  const frameMat = makePBRMat({ key: `stc_fr_${key}`, color: "#1d2229", roughness: 0.42, metalness: 0.65 });
  const chromeMat = makePBRMat({ key: `stc_cr_${key}`, color: "#c2c9d1", roughness: 0.25, metalness: 0.88 });

  // Compact 9:16 portrait plinth seated at y = 0 (2.32m wide — banners fit 100% inside mobile portrait!)
  const plinth = new THREE.Mesh(boxGeo(V(-1.16, 0, -0.56), V(1.16, 0.36, 0.56), 0, true), plinthMat);
  plinth.castShadow = plinth.receiveShadow = true;
  const deck = new THREE.Mesh(boxGeo(V(-1.10, 0.36, -0.48), V(1.10, 0.44, 0.48), 0, true), stageMat);
  deck.castShadow = deck.receiveShadow = true;
  group.add(plinth, deck);

  // Back frame gantry keeping overhead plaques compact inside 9:16 safe zone
  for (const px of [-1.08, 0, 1.08]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 2.24, 10), frameMat);
    post.position.set(px, 1.56, -0.40);
    post.castShadow = true;
    group.add(post);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.10, 0.09), frameMat);
  topBeam.position.set(0, 2.64, -0.40);
  topBeam.castShadow = true;
  group.add(topBeam);

  // Header plaques clearly separated left (psychology) vs right (mechanical switch)
  const leftTitle = makePlaque(`stc_lt_${key}`, ["EFEK ALARM PALSU", "PRANK BERULANG = CUEK"], "neon_box", 0.96, 0.30, {
    bg: "#1f2836",
    accentBg: "#e09f3e",
    fontSize: 40,
  });
  leftTitle.position.set(-0.54, 2.38, -0.32);
  group.add(leftTitle);

  const rightTitle = makePlaque(`stc_rt_${key}`, ["SIDE STAND SWITCH", "PER KENDUR = CUT OFF"], "neon_box", 0.96, 0.30, {
    bg: "#261f22",
    accentBg: "#d6453a",
    fontSize: 40,
  });
  rightTitle.position.set(0.54, 2.38, -0.32);
  group.add(rightTitle);

  // ---- LEFT BAY: 3-STEP TRUST DECAY GRAPH (visibly stepped 1.32 -> 0.82 -> 0.36 + color ramp) ----
  const barHeights = [1.32, 0.82, 0.36];
  const barColors = ["#49b665", "#e2a43b", "#dc4438"];
  const barLabels = ["1x KAGET", "2x RAGU", "3x ABAI!"];
  const bars: THREE.Mesh[] = [];
  const barMats: THREE.MeshStandardMaterial[] = [];

  for (let i = 0; i < 3; i++) {
    const bx = -0.84 + i * 0.31;
    const h = barHeights[i];
    const mat = new THREE.MeshStandardMaterial({
      color: barColors[i],
      emissive: barColors[i],
      emissiveIntensity: 0.15,
      roughness: 0.38,
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, h, 0.20), mat);
    m.position.set(bx, 0.44 + h * 0.5, 0.0);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    bars.push(m);
    barMats.push(mat);

    const lbl = makePlaque(`stc_bl_${key}_${i}`, [barLabels[i]], "papan_kayu_cat", 0.30, 0.14, {
      bg: "#181d24",
      accentBg: barColors[i],
      textCol: "#f7f3e8",
      fontSize: 44,
    });
    lbl.position.set(bx, 0.44 + h + 0.13, 0.06);
    group.add(lbl);
  }

  // ---- RIGHT BAY: SCULPTED KICKSTAND PIVOT + COIL SPRING + SIDE STAND SWITCH + IGNITION BULB ----
  const bracketPivot = new THREE.Group();
  bracketPivot.position.set(0.42, 1.38, -0.10);
  const frameStub = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.16), frameMat);
  frameStub.position.set(0.56, 1.48, -0.14);
  frameStub.castShadow = true;
  group.add(frameStub);

  // Articulated kickstand bar + cam tab tripping switch plunger
  const legGeo = new THREE.CylinderGeometry(0.032, 0.04, 0.68, 12);
  legGeo.translate(0, -0.34, 0);
  const legMat = makePBRMat({ key: `stc_lg_${key}`, color: "#2b323c", roughness: 0.35, metalness: 0.72 });
  const legMesh = new THREE.Mesh(legGeo, legMat);
  const padMesh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.036, 0.14), chromeMat);
  padMesh.position.set(0, -0.68, 0);
  const camTab = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.06), chromeMat);
  camTab.position.set(0.05, 0.04, 0.03);
  bracketPivot.add(legMesh, padMesh, camTab);
  group.add(bracketPivot);

  // Visible coil spring connecting frame to leg
  const springCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.28, 12), chromeMat);
  springCoil.position.set(0.28, 1.24, -0.02);
  springCoil.rotation.z = -0.62;
  group.add(springCoil);

  // Glowing Side Stand Switch sensor box + mechanical plunger + breaker contact + ignition spark indicator orb
  const switchBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.19, 0.14, 0.16),
    makePBRMat({ key: `stc_sw_${key}`, color: "#9c2f27", roughness: 0.4 }),
  );
  switchBody.position.set(0.42, 1.48, 0.04);
  group.add(switchBody);

  const plungerMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.11, 10), chromeMat);
  plungerMesh.position.set(0.32, 1.44, 0.04);
  plungerMesh.rotation.z = Math.PI * 0.5;
  group.add(plungerMesh);

  // Ignition circuit copper wire + articulated contact arm (opens gap clearly on cut-off) + travelling current pulse
  const wireLiveMat = new THREE.MeshStandardMaterial({
    color: "#3dd66e",
    emissive: "#28b856",
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const wirePre = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 10), wireLiveMat);
  wirePre.rotation.z = Math.PI * 0.5;
  wirePre.position.set(0.55, 1.49, 0.06);
  group.add(wirePre);

  const breakerPivot = new THREE.Group();
  breakerPivot.position.set(0.61, 1.49, 0.06);
  const breakerGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.13, 10);
  breakerGeo.rotateZ(-Math.PI * 0.5);
  breakerGeo.translate(0.065, 0, 0);
  const breakerMat = new THREE.MeshStandardMaterial({
    color: "#ffe178",
    emissive: "#ffbe3b",
    emissiveIntensity: 0.95,
    roughness: 0.28,
  });
  const breakerArm = new THREE.Mesh(breakerGeo, breakerMat);
  breakerPivot.add(breakerArm);
  group.add(breakerPivot);

  const wirePostMat = new THREE.MeshStandardMaterial({
    color: "#3dd66e",
    emissive: "#28b856",
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const wirePost = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.12, 10), wirePostMat);
  wirePost.rotation.z = Math.PI * 0.5;
  wirePost.position.set(0.76, 1.49, 0.06);
  group.add(wirePost);

  const pulseBead = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 12, 10),
    new THREE.MeshStandardMaterial({ color: "#b6ffd0", emissive: "#5cff9c", emissiveIntensity: 1.8, roughness: 0.2 }),
  );
  pulseBead.position.set(0.55, 1.49, 0.08);
  group.add(pulseBead);

  const sparkOrbMat = new THREE.MeshStandardMaterial({
    color: "#3dd66e",
    emissive: "#28b856",
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });
  const sparkOrb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), sparkOrbMat);
  sparkOrb.position.set(0.86, 1.50, 0.06);
  group.add(sparkOrb);

  // Lower right circuit state badge (mounted clearly right below sparkOrb, high above ground/subtitles)
  const circuitPlaque = makePlaque(`stc_circ_${key}`, ["ARUS API: ON -> PUTUS"], "papan_kayu_cat", 0.62, 0.15, {
    bg: "#1b242c",
    accentBg: "#3dd66e",
    textCol: "#f4efe0",
    fontSize: 38,
  });
  circuitPlaque.position.set(0.72, 1.24, 0.05);
  group.add(circuitPlaque);

  // Mounted above switch/bulb (y = 1.94) so it NEVER collides with lower-third subtitles!
  const statusPlaque = makePlaque(`stc_sts_${key}`, ["MESIN MATI OTOMATIS", "SAAT STANDAR TURUN"], "seng_jadul", 0.84, 0.25, {
    bg: "#2b1616",
    accentBg: "#d6453a",
    textCol: "#ffe9cc",
    fontSize: 40,
  });
  statusPlaque.position.set(0.56, 1.94, 0.04);
  group.add(statusPlaque);

  const update = (phase01: number) => {
    const u = Math.max(0, Math.min(1, phase01));
    // Left bars light sequentially across u = 0..0.55
    for (let i = 0; i < 3; i++) {
      const thresh = i * 0.18;
      const active = u >= thresh;
      barMats[i].emissiveIntensity = active ? (i === 2 && u >= 0.45 ? 1.55 : 0.72) : 0.08;
      const pulse = active && i === 2 ? 1.0 + Math.sin(u * 24) * 0.05 : 1.0;
      bars[i].scale.y = pulse;
    }
    // Right kickstand drops sharply between u = 0.42..0.74 (1.26 rad = tucked -> 0.08 rad = dropped!)
    const dropU = Math.max(0, Math.min(1, (u - 0.42) / 0.32));
    const smoothDrop = dropU * dropU * (3 - 2 * dropU);
    bracketPivot.rotation.z = -1.18 * (1 - smoothDrop) - 0.08;
    // Spring stretches visibly as stand drops
    springCoil.scale.y = 0.85 + smoothDrop * 0.42;
    plungerMesh.position.x = 0.32 - smoothDrop * 0.05;
    // Ignition circuit physically opens contact arm + kills pulse flow across gap when dropped
    const openFrac = Math.max(0, Math.min(1, (smoothDrop - 0.42) / 0.25));
    breakerPivot.rotation.z = openFrac * 0.78;
    const cutOff = smoothDrop > 0.55;
    breakerMat.color.set(cutOff ? "#ff685c" : "#ffe178");
    breakerMat.emissive.set(cutOff ? "#e82b1e" : "#ffbe3b");
    wirePostMat.color.set(cutOff ? "#424952" : "#3dd66e");
    wirePostMat.emissive.set(cutOff ? "#16181c" : "#28b856");
    wirePostMat.emissiveIntensity = cutOff ? 0.04 : 0.9;
    pulseBead.visible = !cutOff;
    pulseBead.position.x = 0.49 + ((u * 4.5) % 1) * 0.36;
    // Ignition spark cuts out to danger red at dropU > 0.55
    sparkOrbMat.color.set(cutOff ? "#e8382c" : "#3dd66e");
    sparkOrbMat.emissive.set(cutOff ? "#d92218" : "#28b856");
    sparkOrbMat.emissiveIntensity = cutOff ? (0.55 + Math.max(0, Math.sin(u * 36)) * 1.15) : 1.25;
  };

  return { group, update };
}
