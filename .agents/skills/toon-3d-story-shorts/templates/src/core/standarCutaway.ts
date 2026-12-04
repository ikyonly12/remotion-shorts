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

  // Solid base plinth seated at y = 0 (3.6m wide x 1.25m deep — fits portrait slice tightly!)
  const plinth = new THREE.Mesh(boxGeo(V(-1.8, 0, -0.62), V(1.8, 0.36, 0.62), 0, true), plinthMat);
  plinth.castShadow = plinth.receiveShadow = true;
  const deck = new THREE.Mesh(boxGeo(V(-1.72, 0.36, -0.54), V(1.72, 0.44, 0.54), 0, true), stageMat);
  deck.castShadow = deck.receiveShadow = true;
  group.add(plinth, deck);

  // Back frame gantry keeping overhead plaques compact inside 9:16 top frame (top y = 2.68m)
  for (const px of [-1.62, 0, 1.62]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 2.28, 10), frameMat);
    post.position.set(px, 1.56, -0.44);
    post.castShadow = true;
    group.add(post);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.11, 0.1), frameMat);
  topBeam.position.set(0, 2.64, -0.44);
  topBeam.castShadow = true;
  group.add(topBeam);

  // Header plaques clearly separated left (psychology) vs right (mechanical switch)
  const leftTitle = makePlaque(`stc_lt_${key}`, ["EFEK ALARM PALSU", "PRANK BERULANG = CUEK"], "neon_box", 1.38, 0.40, {
    bg: "#1f2836",
    accentBg: "#e09f3e",
    fontSize: 38,
  });
  leftTitle.position.set(-0.82, 2.38, -0.36);
  group.add(leftTitle);

  const rightTitle = makePlaque(`stc_rt_${key}`, ["SIDE STAND SWITCH", "PER KENDUR = CUT OFF"], "neon_box", 1.38, 0.40, {
    bg: "#261f22",
    accentBg: "#d6453a",
    fontSize: 38,
  });
  rightTitle.position.set(0.82, 2.38, -0.36);
  group.add(rightTitle);

  // ---- LEFT BAY: 3-STEP TRUST DECAY GRAPH (visibly stepped 1.36 -> 0.84 -> 0.36 + color ramp) ----
  const barHeights = [1.36, 0.84, 0.36];
  const barColors = ["#49b665", "#e2a43b", "#dc4438"];
  const barLabels = ["1x KAGET", "2x RAGU", "3x ABAI!"];
  const bars: THREE.Mesh[] = [];
  const barMats: THREE.MeshStandardMaterial[] = [];

  for (let i = 0; i < 3; i++) {
    const bx = -1.24 + i * 0.42;
    const h = barHeights[i];
    const mat = new THREE.MeshStandardMaterial({
      color: barColors[i],
      emissive: barColors[i],
      emissiveIntensity: 0.15,
      roughness: 0.38,
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, h, 0.24), mat);
    m.position.set(bx, 0.44 + h * 0.5, 0.0);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    bars.push(m);
    barMats.push(mat);

    const lbl = makePlaque(`stc_bl_${key}_${i}`, [barLabels[i]], "papan_kayu_cat", 0.38, 0.16, {
      bg: "#181d24",
      accentBg: barColors[i],
      textCol: "#f7f3e8",
      fontSize: 44,
    });
    lbl.position.set(bx, 0.44 + h + 0.14, 0.08);
    group.add(lbl);
  }

  // ---- RIGHT BAY: SCULPTED KICKSTAND PIVOT + COIL SPRING + SIDE STAND SWITCH + IGNITION BULB ----
  const bracketPivot = new THREE.Group();
  bracketPivot.position.set(0.74, 1.32, -0.10);
  const frameStub = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.18), frameMat);
  frameStub.position.set(0, 0.10, -0.04);
  frameStub.castShadow = true;
  group.add(frameStub);
  frameStub.position.set(0.84, 1.42, -0.14);

  // Articulated kickstand bar
  const legGeo = new THREE.CylinderGeometry(0.036, 0.045, 0.78, 12);
  legGeo.translate(0, -0.39, 0);
  const legMat = makePBRMat({ key: `stc_lg_${key}`, color: "#2b323c", roughness: 0.35, metalness: 0.72 });
  const legMesh = new THREE.Mesh(legGeo, legMat);
  const padMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.16), chromeMat);
  padMesh.position.set(0, -0.78, 0);
  bracketPivot.add(legMesh, padMesh);
  group.add(bracketPivot);

  // Visible coil spring connecting frame to leg
  const springCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.34, 12), chromeMat);
  springCoil.position.set(0.58, 1.18, -0.02);
  springCoil.rotation.z = -0.62;
  group.add(springCoil);

  // Glowing Side Stand Switch sensor box + ignition spark indicator orb
  const switchBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.16, 0.18),
    makePBRMat({ key: `stc_sw_${key}`, color: "#9c2f27", roughness: 0.4 }),
  );
  switchBody.position.set(0.74, 1.42, 0.04);
  group.add(switchBody);

  const sparkOrbMat = new THREE.MeshStandardMaterial({
    color: "#3dd66e",
    emissive: "#28b856",
    emissiveIntensity: 1.4,
    roughness: 0.25,
  });
  const sparkOrb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), sparkOrbMat);
  sparkOrb.position.set(1.24, 1.44, 0.06);
  group.add(sparkOrb);

  const statusPlaque = makePlaque(`stc_sts_${key}`, ["MESIN MATI OTOMATIS", "SAAT STANDAR TURUN"], "seng_jadul", 0.92, 0.28, {
    bg: "#2b1616",
    accentBg: "#d6453a",
    textCol: "#ffe9cc",
    fontSize: 40,
  });
  statusPlaque.position.set(0.86, 0.62, 0.20);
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
    // Right kickstand drops sharply between u = 0.45..0.78 (1.28 rad = tucked -> 0.12 rad = dropped!)
    const dropU = Math.max(0, Math.min(1, (u - 0.42) / 0.32));
    const smoothDrop = dropU * dropU * (3 - 2 * dropU);
    bracketPivot.rotation.z = -1.18 * (1 - smoothDrop) - 0.08;
    // Spring stretches visibly as stand drops
    springCoil.scale.y = 0.85 + smoothDrop * 0.42;
    // Ignition spark cuts out to danger red at dropU > 0.5
    const cutOff = smoothDrop > 0.55;
    sparkOrbMat.color.set(cutOff ? "#e8382c" : "#3dd66e");
    sparkOrbMat.emissive.set(cutOff ? "#d92218" : "#28b856");
    sparkOrbMat.emissiveIntensity = cutOff ? 1.85 : 1.1;
  };

  return { group, update };
}
