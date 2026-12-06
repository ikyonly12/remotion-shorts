// Diderot-Chain Cutaway Rig — "LEMARI MENULAR" (v3.3, edu-redesign spec).
// Visualises the Diderot effect as a CHAIN OF REAL OBJECTS that catches on:
// one new jacket makes the shirt next to it look wrong, then the trousers,
// then the shoes, then the bag — warm light "infects" left-to-right and the
// physical price tags flip one by one. No brain, no graph, no scale, no
// meter, no belt text, no small wooden plaques (L152–L156).
// Follows the createInversionCutawayRig pattern: grounded plinth, open-front
// diorama, animated mechanism via `update(t)`.
//
// Chamber z=140 (CUTAWAY_ORIGIN in breakdown.ts). Backdrop = night-sky
// gradient + stars + string lights (never a beige void). Only 2 floating
// labels, both >= 0.5 m wide, fontSize >= 50, above the frame; every other
// text is a physical object (price tags, research card on the counter).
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

/** Physical price tag: grey "—" front, coloured price back; flips on its string (rotation.y 0 -> PI). NOT a makeLabel — it is a diegetic object, read in the E2 close-up. */
function makePriceTag(key: string, price: string, priceCol: string): THREE.Group {
  const g = new THREE.Group();
  const frontTex = signBoardTex(`${key}_f`, ["—"], {
    w: 256, h: 128, style: "poster_kertas", bg: "#8f8a80", accentBg: "#6e685e", textCol: "#3a352e", fontSize: 64,
  });
  frontTex.repeat.x = 1;
  const backTex = signBoardTex(`${key}_b`, [price], {
    w: 256, h: 128, style: "poster_kertas", bg: "#f2e7ce", accentBg: priceCol, textCol: "#231c16", fontSize: 56,
  });
  backTex.repeat.x = 1;
  const mkFace = (tex: THREE.Texture, ry: number): THREE.Mesh => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(0.3, 0.18),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
    );
    m.rotation.y = ry;
    m.layers.set(NOINK);
    return m;
  };
  g.add(mkFace(frontTex, 0));
  g.add(mkFace(backTex, Math.PI));
  // String from the garment to the tag top.
  const string = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 0.12, 6),
    new THREE.MeshStandardMaterial({ color: "#d8d3c8", roughness: 0.9 }),
  );
  string.position.y = 0.15;
  g.add(string);
  return g;
}

/** Simple clothes-hanger: hook + triangular frame, pivoting at the rail. */
function makeHanger(key: string): THREE.Group {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: "#3a3f46", roughness: 0.45, metalness: 0.6 });
  const hook = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI * 1.5), metal);
  hook.position.y = 0.03;
  hook.rotation.z = Math.PI * 0.75;
  const barL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), metal);
  barL.position.set(-0.18, -0.08, 0);
  barL.rotation.z = 0.5;
  const barR = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 6), metal);
  barR.position.set(0.18, -0.08, 0);
  barR.rotation.z = -0.5;
  const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.36, 6), metal);
  cross.rotation.z = Math.PI / 2;
  cross.position.y = -0.16;
  g.add(hook, barL, barR, cross);
  g.name = key;
  return g;
}

export function createDiderotChainRig(opts: { key: string }): {
  group: THREE.Group;
  update: (t: number) => void;
} {
  const { key } = opts;
  const group = new THREE.Group();

  const teakMat = makePBRMat({ key: `did_tk_${key}`, color: "#4a3423", roughness: 0.78 });
  const floorMat = makePBRMat({ key: `did_fl_${key}`, color: "#3d2f22", roughness: 0.85 });
  const railMat = new THREE.MeshStandardMaterial({ color: "#2c3035", roughness: 0.4, metalness: 0.6 });

  // Grounded plinth + kiosk floor (ZERO floating).
  const plinth = new THREE.Mesh(boxGeo(V(-1.85, 0, -0.6), V(1.85, 0.14, 0.6), 0, true), teakMat);
  plinth.castShadow = plinth.receiveShadow = true;
  const floor = new THREE.Mesh(boxGeo(V(-1.75, 0.14, -0.5), V(1.75, 0.2, 0.5), 0, true), floorMat);
  floor.castShadow = floor.receiveShadow = true;
  group.add(plinth, floor);

  // Night-sky backdrop: blue-moon gradient + stars (never a beige void).
  const skyTex = ctex(`did_sky_${key}`, 512, 512, (g) => {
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
  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 2.9),
    new THREE.MeshBasicMaterial({ map: skyTex }),
  );
  sky.position.set(0, 1.85, -0.5);
  sky.layers.set(NOINK);
  group.add(sky);

  // Distant kiosk-roof silhouettes (dark blue, never pitch black) at the backdrop base.
  const silMat = new THREE.MeshStandardMaterial({ color: "#16283e", roughness: 0.9 });
  const silRoofs: Array<[number, number, number]> = [
    [-1.35, 0.62, 0.5], // x, peak y, half-width
    [-0.1, 0.52, 0.38],
    [1.25, 0.58, 0.45],
  ];
  for (const [sx, sy, hw] of silRoofs) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(hw * 2, 0.3, 0.06), silMat);
    base.position.set(sx, 0.35, -0.46);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(hw * 1.15, 0.28, 4), silMat);
    roof.position.set(sx, sy, -0.46);
    roof.rotation.y = Math.PI / 4;
    group.add(base, roof);
  }

  // Two strands of warm string lights arcing in front of the backdrop.
  const bulbMat = new THREE.MeshStandardMaterial({
    color: "#ffb454", emissive: "#ffb454", emissiveIntensity: 1.6, roughness: 0.4,
  });
  const cableMat = new THREE.MeshStandardMaterial({ color: "#1d2229", roughness: 0.8 });
  const strand = (y0: number, sag: number, z: number): void => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      pts.push(new THREE.Vector3(-1.7 + u * 3.4, y0 - sag * 4 * u * (1 - u), z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.008, 6), cableMat);
    group.add(cable);
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const p = curve.getPointAt(u);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), bulbMat);
      bulb.position.set(p.x, p.y - 0.05, p.z);
      group.add(bulb);
    }
  };
  strand(2.62, 0.32, -0.35);
  strand(2.34, 0.26, -0.3);

  // Clothing rail + posts.
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.4, 10), railMat);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, 2.2, 0);
  group.add(rail);
  for (const px of [-1.7, 1.7]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.0, 8), railMat);
    post.position.set(px, 1.2, 0);
    group.add(post);
  }
  // Low shelf for the shoes.
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.04, 0.3), teakMat);
  shelf.position.set(0.75, 0.62, 0);
  group.add(shelf);

  // ---- Garments (real content: buttons, collars, pockets, folds, wear) ----
  const denimMat = makePBRMat({ key: `did_jk_${key}`, color: "#2e5a8a", roughness: 0.82 });
  const brassMat = new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.35, metalness: 0.6 });
  const shirtMat = makePBRMat({ key: `did_sh_${key}`, color: "#b8a888", roughness: 0.9 });
  const pantsMat = makePBRMat({ key: `did_pn_${key}`, color: "#6a6a72", roughness: 0.92 });
  const shoeMat = makePBRMat({ key: `did_so_${key}`, color: "#5a4632", roughness: 0.75 });
  const bagMat = makePBRMat({ key: `did_bg_${key}`, color: "#7a5c3e", roughness: 0.88 });

  // 1. Hero jacket (new) — denim/batik jacket with collar, buttons, pockets.
  const jacket = new THREE.Group();
  const jkBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.09), denimMat);
  jkBody.position.y = -0.55;
  const jkCollar = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.1), denimMat);
  jkCollar.position.set(0, -0.18, 0.02);
  const jkSleeveL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.55, 0.08), denimMat);
  jkSleeveL.position.set(-0.33, -0.5, 0);
  jkSleeveL.rotation.z = 0.1;
  const jkSleeveR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.55, 0.08), denimMat);
  jkSleeveR.position.set(0.33, -0.5, 0);
  jkSleeveR.rotation.z = -0.1;
  jacket.add(jkBody, jkCollar, jkSleeveL, jkSleeveR);
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.015, 10), brassMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0, -0.32 - i * 0.18, 0.055);
    jacket.add(btn);
  }
  for (const px of [-0.16, 0.16]) {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.02), denimMat);
    pocket.position.set(px, -0.72, 0.055);
    jacket.add(pocket);
  }
  // Hero price tag: "Rp199rb — BARU" (physical, hanging from the jacket).
  const heroTagTex = signBoardTex(`did_ht_${key}`, ["Rp199rb — BARU"], {
    w: 256, h: 128, style: "poster_kertas", bg: "#f2e7ce", accentBg: "#c0392b", textCol: "#231c16", fontSize: 52,
  });
  heroTagTex.repeat.x = 1;
  const heroTag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.17),
    new THREE.MeshBasicMaterial({ map: heroTagTex, side: THREE.DoubleSide, transparent: false, opacity: 1 }),
  );
  heroTag.position.set(0.2, -0.95, 0.08);
  heroTag.layers.set(NOINK);
  jacket.add(heroTag);

  // 2. Old shirt — faded, one button missing (dark hole where it was).
  const shirt = new THREE.Group();
  const shBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.07), shirtMat);
  shBody.position.y = -0.52;
  const shCollar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.08), shirtMat);
  shCollar.position.set(0.02, -0.17, 0.02);
  shCollar.rotation.z = 0.08; // crooked collar
  const shSleeveL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.45, 0.06), shirtMat);
  shSleeveL.position.set(-0.3, -0.48, 0);
  const shSleeveR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.45, 0.06), shirtMat);
  shSleeveR.position.set(0.3, -0.48, 0);
  shirt.add(shBody, shCollar, shSleeveL, shSleeveR);
  const shBtn1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 10), brassMat);
  shBtn1.rotation.x = Math.PI / 2;
  shBtn1.position.set(0, -0.32, 0.045);
  const shHole = new THREE.Mesh(
    new THREE.CircleGeometry(0.022, 10),
    new THREE.MeshBasicMaterial({ color: "#3a352e" }),
  );
  shHole.position.set(0, -0.5, 0.041);
  shirt.add(shBtn1, shHole);

  // 3. Old trousers — dull, folded waistband, small tear at the hem.
  const pants = new THREE.Group();
  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.07), pantsMat);
  waist.position.y = -0.22;
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.72, 0.06), pantsMat);
  legL.position.set(-0.11, -0.62, 0);
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.72, 0.06), pantsMat);
  legR.position.set(0.11, -0.62, 0);
  const tear = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.05, 0.065),
    new THREE.MeshBasicMaterial({ color: "#2e2a26" }),
  );
  tear.position.set(0.11, -0.96, 0);
  pants.add(waist, legL, legR, tear);

  // 4. Old shoes — worn pair on the low shelf, one lace loose.
  const shoes = new THREE.Group();
  for (const sx of [-0.14, 0.14]) {
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.32), shoeMat);
    shoe.position.set(sx, 0.68, 0);
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.34), new THREE.MeshStandardMaterial({ color: "#2e2a26", roughness: 0.9 }));
    sole.position.set(sx, 0.635, 0);
    shoes.add(shoe, sole);
  }
  const laceCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.14, 0.72, 0.1),
    new THREE.Vector3(0.18, 0.62, 0.16),
    new THREE.Vector3(0.16, 0.56, 0.14),
  ]);
  const lace = new THREE.Mesh(
    new THREE.TubeGeometry(laceCurve, 8, 0.008, 6),
    new THREE.MeshStandardMaterial({ color: "#d8d3c8", roughness: 0.9 }),
  );
  shoes.add(lace);

  // 5. Old tote bag — dull, broken zipper (pull hanging at an angle).
  const bag = new THREE.Group();
  const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.1), bagMat);
  bagBody.position.y = -0.5;
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, -0.25, 0),
    new THREE.Vector3(0, -0.08, 0),
    new THREE.Vector3(0.12, -0.25, 0),
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 10, 0.012, 6), bagMat);
  const zipTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.105), brassMat);
  zipTeeth.position.set(0, -0.28, 0);
  const zipPull = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.015), brassMat);
  zipPull.position.set(0.14, -0.36, 0.06);
  zipPull.rotation.z = 0.5; // broken: hanging loose
  bag.add(bagBody, handle, zipTeeth, zipPull);

  // Hang the garments on the rail (pivot at the rail so sway rotates around it).
  const hangers: THREE.Group[] = [];
  const hang = (x: number, content: THREE.Group): THREE.Group => {
    const h = makeHanger(`did_hg_${key}_${x}`);
    h.position.set(x, 2.2, 0);
    h.add(content);
    group.add(h);
    hangers.push(h);
    return h;
  };
  hang(-1.5, jacket);
  const hShirt = hang(-0.75, shirt);
  const hPants = hang(0, pants);
  hang(1.5, bag);
  group.add(shoes); // shoes stand on the low shelf, not on the rail

  // Price tags (flip) on the four old items.
  const tagDefs: Array<{ tag: THREE.Group; threshold: number; parent: THREE.Group | null; pos: [number, number, number] }> = [];
  const addTag = (price: string, col: string, threshold: number, parent: THREE.Group, pos: [number, number, number]): THREE.Group => {
    const tag = makePriceTag(`did_pt_${key}_${price}`, price, col);
    tag.position.set(...pos);
    parent.add(tag);
    tagDefs.push({ tag, threshold, parent, pos });
    return tag;
  };
  addTag("Rp89rb", "#c0392b", 0.2, hShirt, [0.28, -0.95, 0.1]);
  addTag("Rp129rb", "#2e86c1", 0.4, hPants, [0.28, -0.95, 0.1]);
  addTag("Rp159rb", "#8a5a9e", 0.6, shoes, [0.45, 0.55, 0.17]);
  addTag("Rp99rb", "#c07a2e", 0.8, group, [1.5, 1.32, 0.12]);

  // Practical lamps: one per old item (cold blue -> warm when "infected").
  const lampMats: THREE.MeshStandardMaterial[] = [];
  const lampXs = [-0.75, 0, 0.75, 1.5];
  for (const lx of lampXs) {
    const lm = new THREE.MeshStandardMaterial({
      color: "#7fb2e5", emissive: "#7fb2e5", emissiveIntensity: 0.05, roughness: 0.4,
    });
    lampMats.push(lm);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), lm);
    bulb.position.set(lx, 2.38, 0.06);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), cableMat);
    cord.position.set(lx, 2.48, 0.06);
    group.add(bulb, cord);
  }
  // Hero jacket spotlight: warm bulb + soft light cone (always warm).
  const heroBulbMat = new THREE.MeshStandardMaterial({
    color: "#ffb454", emissive: "#ffb454", emissiveIntensity: 1.6, roughness: 0.4,
  });
  const heroBulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), heroBulbMat);
  heroBulb.position.set(-1.5, 2.42, 0.08);
  const heroCone = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 1.1, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: "#ffb454", transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }),
  );
  heroCone.position.set(-1.5, 1.85, 0.05);
  group.add(heroBulb, heroCone);
  const jacketMat = denimMat;
  jacketMat.emissive = new THREE.Color("#1d3a5c");

  // Mirror (right end): frame + glass + dull "before" reflection that fades.
  // STILLS FIX R1: the dull-jacket reflection was BURIED inside the solid
  // frame box (frame front face z=+0.02, jacket at z=-0.01) so the mirror
  // read as a blank brown board in every S19 still. Jacket/sleeves now
  // sit between the frame front and the glass; glass moved forward to
  // stay in front of them.
  const mirror = new THREE.Group();
  const mirrorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.86, 0.04), teakMat);
  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.8),
    new THREE.MeshStandardMaterial({ color: "#9ecfff", metalness: 0.9, roughness: 0.12, transparent: true, opacity: 0.35 }),
  );
  mirrorGlass.position.z = 0.055;
  const dullJacketMat = new THREE.MeshStandardMaterial({ color: "#5a5a60", roughness: 0.95, transparent: true, opacity: 1 });
  const dullJacket = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.03), dullJacketMat);
  dullJacket.position.set(0, 0.02, 0.035);
  const dullSleeves = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.03), dullJacketMat);
  dullSleeves.position.set(0, 0.22, 0.035);
  mirror.add(mirrorFrame, mirrorGlass, dullJacket, dullSleeves);
  mirror.position.set(1.95, 1.3, 0.1);
  for (const lx of [-0.2, 0.2]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 8), railMat);
    leg.position.set(1.95 + lx, 0.56, 0.1);
    group.add(leg);
  }
  group.add(mirror);

  // Foreground counter: folded clothes, research card, bags.
  const counterTop = new THREE.Mesh(boxGeo(V(-1.7, 0.5, 0.12), V(1.7, 0.58, 0.78), 0, true), teakMat);
  counterTop.castShadow = counterTop.receiveShadow = true;
  group.add(counterTop);
  for (const [lx, lz] of [[-1.55, 0.2], [-1.55, 0.7], [1.55, 0.2], [1.55, 0.7]] as Array<[number, number]>) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.07), teakMat);
    leg.position.set(lx, 0.25, lz);
    group.add(leg);
  }
  const foldCols = ["#c96a2e", "#2e6fb0", "#7a4a6e"];
  foldCols.forEach((c, i) => {
    const fold = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.09, 0.32),
      makePBRMat({ key: `did_fd_${key}_${i}`, color: c, roughness: 0.9 }),
    );
    fold.position.set(-1.0 + i * 1.0, 0.63 + (i % 2) * 0.09, 0.45);
    fold.rotation.y = (i - 1) * 0.06;
    group.add(fold);
  });
  // Research card — the ONLY research text, a physical card on the counter.
  const researchCard = makeLabel(`did_rc_${key}`, ["DIDEROT 1769", "McCRACKEN 1988"], "poster_kertas", 0.6, 0.35, {
    bg: "#f2e7ce", accentBg: "#8a3d16", textCol: "#231c16", fontSize: 50,
  });
  researchCard.position.set(0.6, 0.6, 0.45);
  researchCard.rotation.x = -Math.PI / 2 + 0.12;
  group.add(researchCard);
  // Paper shopping bag (left foreground) + plastic Harbolnas bag + 12.12 sticker.
  const kraftMat = makePBRMat({ key: `did_pb_${key}`, color: "#c9a86a", roughness: 0.9 });
  const paperBag = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.45, 0.2), kraftMat);
  paperBag.position.set(-1.5, 0.42, 0.85);
  paperBag.rotation.y = 0.15;
  const plasticMat = new THREE.MeshStandardMaterial({ color: "#e8e8f0", roughness: 0.35, transparent: true, opacity: 0.85 });
  const plasticBag = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 0.12), plasticMat);
  plasticBag.position.set(1.3, 0.5, 0.55);
  plasticBag.rotation.y = -0.2;
  const stickerTex = signBoardTex(`did_st_${key}`, ["12.12"], {
    w: 256, h: 128, style: "poster_kertas", bg: "#c0392b", accentBg: "#f2e7ce", textCol: "#f2e7ce", fontSize: 64,
  });
  stickerTex.repeat.x = 1;
  const sticker = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, 0.09),
    new THREE.MeshBasicMaterial({ map: stickerTex, side: THREE.DoubleSide, transparent: false, opacity: 1 }),
  );
  sticker.position.set(1.3, 0.55, 0.62);
  sticker.rotation.y = -0.2;
  sticker.layers.set(NOINK);
  group.add(paperBag, plasticBag, sticker);

  // ---- Only 2 floating labels (both big, above the frame, out of the subtitle band) ----
  const title1 = makeLabel(`did_t1_${key}`, ["1 BARANG BARU"], "papan_kayu_cat", 1.7, 0.34, {
    bg: "#4a3423", accentBg: "#d9a24e", textCol: "#f2e7ce", fontSize: 50,
  });
  title1.position.set(0, 2.85, -0.3);
  const title2 = makeLabel(`did_t2_${key}`, ["SEMUA JADI KELIHATAN SALAH"], "papan_kayu_cat", 1.9, 0.34, {
    bg: "#4a3423", accentBg: "#d9a24e", textCol: "#f2e7ce", fontSize: 50,
  });
  title2.position.set(0, 2.85, -0.3);
  const title1Mat = title1.material as THREE.MeshBasicMaterial;
  const title2Mat = title2.material as THREE.MeshBasicMaterial;
  title2Mat.opacity = 0;
  group.add(title1, title2);

  // Travelling "contagion" glow along the rail (left -> right with the cascade).
  const railCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.5, 2.2, 0.06),
    new THREE.Vector3(0, 2.2, 0.06),
    new THREE.Vector3(1.5, 2.2, 0.06),
  ]);
  const pulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#ffd28a", transparent: true, opacity: 0.95 }),
  );
  railCurve.getPointAt(0, pulse.position);
  group.add(pulse);

  const smooth01 = (x: number): number => {
    const u = Math.max(0, Math.min(1, x));
    return u * u * (3 - 2 * u);
  };
  const cold = new THREE.Color("#7fb2e5");
  const warm = new THREE.Color("#ffb454");

  const update = (t: number): void => {
    const cycleU = (t * 0.0833) % 1; // ~12 s cascade cycle
    // Contagion glow travels the rail left -> right.
    pulse.position.copy(railCurve.getPointAt(cycleU));
    pulse.scale.setScalar(1 + 0.25 * Math.sin(t * 4));
    // Hangers sway visibly (>= 0.05 rad) as their item catches on.
    hangers.forEach((h, i) => {
      h.rotation.z = Math.sin(t * 1.2 + i * 0.9) * 0.06;
    });
    // Per-item infection: lamp cold -> warm, price tag flips.
    tagDefs.forEach((d, i) => {
      const u = smooth01((cycleU - d.threshold) / 0.12);
      const lm = lampMats[i];
      if (lm) {
        lm.emissive.copy(cold).lerp(warm, u);
        lm.emissiveIntensity = 0.05 + u * 1.25;
        lm.color.copy(cold).lerp(warm, u);
      }
      d.tag.rotation.y = Math.PI * u;
    });
    // Hero jacket breathes gently (never the only motion).
    heroBulbMat.emissiveIntensity = 1.45 + 0.25 * Math.sin(t * 1.6);
    jacketMat.emissiveIntensity = 0.12 + 0.08 * Math.sin(t * 1.6);
    // Mirror "before" reflection fades as the chain spreads.
    dullJacketMat.opacity = 1 - 0.7 * cycleU;
    // Title cross-fade once the chain is visibly spreading.
    const tU = smooth01((cycleU - 0.55) / 0.1);
    title1Mat.opacity = 1 - tU;
    title2Mat.opacity = tU;
  };

  return { group, update };
}
