// Temperature-Inversion Acoustic Cutaway Rig (v3.3).
// Sculpted 3D diorama explaining why dangdut bass travels across villages at
// night: cold air trapped below, warm air above, sound waves refracting back
// to the ground — and low-frequency bass travelling farthest because the
// atmosphere absorbs it least. Follows the established cutaway-rig promotion
// pattern (`createHelmholtzCutawayRig`, `createAudioTwinCutawayRig`):
// grounded plinth, open-front diorama, animated wave pulses via `update(t)`.
import * as THREE from "three";
import { NOINK } from "./ink";
import { ctex } from "./paint";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";
import { signBoardTex } from "./textures";

/** Miniature kampung house silhouette for the diorama ground strip. */
function makeMiniHouse(key: string, wallCol: string, roofCol: string): THREE.Group {
  const g = new THREE.Group();
  const wallMat = makePBRMat({ key: `inv_hw_${key}`, color: wallCol, roughness: 0.85 });
  const roofMat = makePBRMat({ key: `inv_hr_${key}`, color: roofCol, roughness: 0.8 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.17, 0.18), wallMat);
  body.position.y = 0.085;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.13, 4), roofMat);
  roof.position.y = 0.235;
  roof.rotation.y = Math.PI / 4;
  body.castShadow = roof.castShadow = true;
  g.add(body, roof);
  return g;
}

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

/** Refracted sound-wave tube along a control-point path (TubeGeometry, never a flat slab). */
function makeWaveTube(
  key: string,
  pts: Array<[number, number, number]>,
  radius: number,
  color: string,
  emissive: string,
  opacity = 1,
): { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3 } {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity: 1.1,
    roughness: 0.4,
    metalness: 0.1,
    transparent: opacity < 1,
    opacity,
  });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, radius, 8, false), mat);
  mesh.castShadow = true;
  mesh.userData.key = key;
  return { mesh, curve };
}

export function createInversionCutawayRig(opts: { key: string }): {
  group: THREE.Group;
  update: (t: number) => void;
} {
  const { key } = opts;
  const group = new THREE.Group();

  const teakMat = makePBRMat({ key: `inv_tk_${key}`, color: "#4a3423", roughness: 0.78 });
  const groundMat = makePBRMat({ key: `inv_gd_${key}`, color: "#3d4a2f", roughness: 0.9 });
  const coldMat = new THREE.MeshStandardMaterial({
    color: "#274b63",
    roughness: 0.85,
    transparent: true,
    opacity: 0.55,
    side: THREE.DoubleSide,
  });
  const warmMat = new THREE.MeshStandardMaterial({
    color: "#b4762e",
    roughness: 0.85,
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide,
  });

  // Solid teak plinth touching y=0 (ZERO floating!) + diorama ground strip.
  const plinth = new THREE.Mesh(boxGeo(V(-1.75, 0, -0.55), V(1.75, 0.42, 0.55), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = true;
  const ground = new THREE.Mesh(boxGeo(V(-1.65, 0.42, -0.42), V(1.65, 0.5, 0.42), 0, true), groundMat);
  ground.castShadow = ground.receiveShadow = true;
  group.add(plinth, ground);

  // Night-sky slice: cold air below, warm air above (inversion gradient).
  const skyTex = ctex(`inv_sky_${key}`, 512, 512, (g) => {
    const grad = g.createLinearGradient(0, 512, 0, 0);
    grad.addColorStop(0, "#12283e");
    grad.addColorStop(0.45, "#1d3d57");
    grad.addColorStop(0.58, "#5c4a63");
    grad.addColorStop(0.72, "#a86a2e");
    grad.addColorStop(1, "#e09a3e");
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    g.fillStyle = "rgba(255,255,255,0.85)";
    for (let i = 0; i < 26; i++) {
      const sx = ((i * 97) % 512) + 4;
      const sy = ((i * 61) % 200) + 8;
      g.fillRect(sx, sy, 2.5, 2.5);
    }
  });
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(3.3, 2.7),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  sky.position.set(0, 1.85, -0.44);
  sky.layers.set(NOINK);
  group.add(sky);

  // Translucent air-layer bands so the inversion boundary reads in 3D, not just on the backdrop.
  const coldBand = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.15), coldMat);
  coldBand.position.set(0, 1.05, -0.18);
  const warmBand = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.95), warmMat);
  warmBand.position.set(0, 2.35, -0.18);
  group.add(coldBand, warmBand);

  // Layer labels (2D faces on the diorama, never floating mid-air: pinned to the backdrop plane).
  const coldLabel = makeLabel(`inv_cl_${key}`, ["UDARA DINGIN", "TERPERANGKAP DI BAWAH"], "poster_kertas", 0.95, 0.34, {
    bg: "#16324a",
    accentBg: "#3f7ea6",
    textCol: "#dceefb",
    fontSize: 40,
  });
  // L031: y 1.32 keeps the label inside the cold band (y 0.475-1.625) but ABOVE the
  // wave-tube sweep (tubes cross y 0.6-1.15 here at z=0.12, in front of the label
  // plane z=-0.16). At y 0.78 the treble/mid tubes crossed the label face.
  coldLabel.position.set(-0.95, 1.32, -0.16);
  const warmLabel = makeLabel(`inv_wm_${key}`, ["UDARA HANGAT", "DI ATAS"], "poster_kertas", 0.8, 0.3, {
    bg: "#6e4a1c",
    accentBg: "#e09a3e",
    textCol: "#ffe9c4",
    fontSize: 40,
  });
  warmLabel.position.set(1.0, 2.62, -0.16);
  const titleLabel = makeLabel(`inv_tt_${key}`, ["INVERSI SUHU — MALAM HARI"], "papan_kayu_cat", 1.7, 0.3, {
    bg: "#4a3423",
    accentBg: "#d9a24e",
    textCol: "#f2e7ce",
    fontSize: 40,
  });
  titleLabel.position.set(0, 3.32, -0.16);
  group.add(coldLabel, warmLabel, titleLabel);

  // Miniature speaker source (LatheGeometry woofer cone + extruded cabinet) at Kampung 1.
  const cabMat = makePBRMat({ key: `inv_cb_${key}`, color: "#26262c", roughness: 0.5, metalness: 0.35 });
  const coneMat = makePBRMat({ key: `inv_cn_${key}`, color: "#3d3d46", roughness: 0.42, metalness: 0.5 });
  const speaker = new THREE.Group();
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.2), cabMat);
  cab.position.y = 0.17;
  cab.castShadow = true;
  const conePts: THREE.Vector2[] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    conePts.push(new THREE.Vector2(0.02 + u * 0.1, -0.05 + u * 0.1));
  }
  const cone = new THREE.Mesh(new THREE.LatheGeometry(conePts, 20), coneMat);
  cone.rotation.x = Math.PI / 2 - 0.35;
  cone.position.set(0, 0.2, 0.11);
  speaker.add(cab, cone);
  speaker.position.set(-1.42, 0.5, 0.08);
  group.add(speaker);

  // Three kampung markers along the ground strip + their name plaques.
  const kampungs: Array<{ x: number; name: string; wall: string; roof: string }> = [
    { x: -0.85, name: "KAMPUNG 1", wall: "#e8e0d2", roof: "#a85a3e" },
    { x: 0.05, name: "KAMPUNG 2", wall: "#cde0d4", roof: "#924f38" },
    { x: 0.95, name: "KAMPUNG 3", wall: "#eddcc2", roof: "#7d5540" },
  ];
  for (const [i, k] of kampungs.entries()) {
    const house = makeMiniHouse(`${key}_h${i}`, k.wall, k.roof);
    house.position.set(k.x, 0.5, 0.05);
    group.add(house);
    const plaque = makeLabel(`inv_kp${i}_${key}`, [k.name], "poster_kertas", 0.42, 0.15, {
      bg: "#2b2f38",
      accentBg: "#8a93a6",
      textCol: "#f2ead2",
      fontSize: 44,
    });
    plaque.position.set(k.x, 0.62, 0.3);
    group.add(plaque);
  }
  // L031: neon_box IGNORES bg/textCol for the main line — it draws the text in
  // accentBg on a near-white radial glow. Pale #e09a3e was unreadable (white-on-
  // pale-orange); dark rust #8a3d16 restores contrast. Never pass a pale accentBg here.
  const bassPlaque = makeLabel(`inv_bp_${key}`, ["BASS → SAMPAI KAMPUNG 3"], "neon_box", 1.15, 0.26, {
    bg: "#132033",
    accentBg: "#8a3d16",
    textCol: "#fff3d6",
    fontSize: 38,
  });
  bassPlaque.position.set(0.35, 3.05, -0.16);
  group.add(bassPlaque);

  // Three refracted wave paths from the speaker:
  // treble dies inside the warm layer, mid reaches Kampung 2, bass bends home to Kampung 3.
  const treble = makeWaveTube(`${key}_tr`, [[-1.28, 0.72, 0.12], [-0.95, 1.15, 0.12], [-0.6, 1.7, 0.12], [-0.42, 2.05, 0.12]], 0.018, "#7dd3fc", "#38bdf8", 0.75);
  const mid = makeWaveTube(`${key}_md`, [[-1.28, 0.68, 0.12], [-0.8, 1.05, 0.12], [-0.35, 1.85, 0.12], [0.05, 1.35, 0.12], [0.08, 0.62, 0.12]], 0.024, "#a7f3d0", "#34d399", 0.9);
  const bass = makeWaveTube(`${key}_bs`, [[-1.28, 0.62, 0.12], [-0.7, 1.0, 0.12], [-0.1, 2.25, 0.12], [0.55, 1.7, 0.12], [0.95, 0.75, 0.12], [0.98, 0.6, 0.12]], 0.038, "#ffb454", "#ff9a2e", 1);
  group.add(treble.mesh, mid.mesh, bass.mesh);

  // Travelling pulses: treble fast & short-lived, bass slow & far-reaching.
  const pulseGeo = new THREE.SphereGeometry(0.05, 10, 8);
  const mkPulse = (color: string, scale: number) => {
    const m = new THREE.Mesh(pulseGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 }));
    m.scale.setScalar(scale);
    group.add(m);
    return m;
  };
  const treblePulse = mkPulse("#bae6fd", 0.7);
  const midPulse = mkPulse("#6ee7b7", 0.9);
  const bassPulse = mkPulse("#ffcf7d", 1.5);
  // Seat pulses on their curves at rest (never at the group origin).
  treble.curve.getPointAt(0, treblePulse.position);
  mid.curve.getPointAt(0.33, midPulse.position);
  bass.curve.getPointAt(0.66, bassPulse.position);
  const bassMat = bass.mesh.material as THREE.MeshStandardMaterial;

  const tmp = new THREE.Vector3();
  const update = (t: number): void => {
    treble.curve.getPointAt((t * 0.55) % 1, tmp);
    treblePulse.position.copy(tmp);
    mid.curve.getPointAt((t * 0.34) % 1, tmp);
    midPulse.position.copy(tmp);
    // Bass pulse: slow long-wave travel + woofer-style thump at the source end.
    const bu = (t * 0.16) % 1;
    bass.curve.getPointAt(bu, tmp);
    bassPulse.position.copy(tmp);
    bassPulse.scale.setScalar(1.5 + 0.35 * Math.sin(t * Math.PI * 2 * 2.2));
    bassMat.emissiveIntensity = 1.0 + 0.55 * Math.max(0, Math.sin(t * Math.PI * 2 * 2.2));
    cone.position.z = 0.11 + 0.012 * Math.sin(t * Math.PI * 2 * 2.2);
  };

  return { group, update };
}
