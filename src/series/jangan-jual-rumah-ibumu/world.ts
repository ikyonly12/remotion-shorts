// world.ts Ep10 halaman malam Nisfu Sya'ban — fasad slab-cells
// lubang pintu+jendela RIIL, tikar megengan arc lesehan, Emak
// sit_chair kursi tengah halaman seat 0,45 kaki lantai, Hendra
// berdiri surat kuasa grip, Pak RT berdiri ujung tikar, buku
// posyandu + surat kuasa support meja kecil 0,58 insert, kardus
// terakhir tanah depan Emak dibuka penutup, mukena grip pangkuan
// lalu support rak lemari, teh/gelas tikar+meja, tongkat sandar
// kursi tip tanah, sandal Mint bawah kursi.
// Cahaya: sodium-vapor lampu teras + lampu gantung halaman DARI
// ATAS, wajah Emak front tidak backlit, beam cone terbuka dari
// lampu gantung ke tikar (tidak tembus atap). Shake 0.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { Actor, ActorPlace, Fx, Pool, cardLightAngle, lipSyncAt, stageScene } from "../../core/cast";
import { createMakeHero } from "../../core/hero";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { applyPBRShotLighting, createLightBeam, createSkyRig, updateLightBeam } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3 } from "../../core/camera";
import { placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { createKursiTeras, createMejaBaku, createWallWithOpenings } from "../../core/rumahEmakWorld";
import { POS, SHOTS, WORDS, cameraFor } from "./story";
import {
  BUKU_PROP, MUKENA_PROP, MUKENA_SAJADAH_PROP, SURAT_PROP, ayatMat,
  batikMat, boxMesh, bukuPageMat, clothMat, enamelMat, kardusMat,
  lakbanMat, plasterMat, roofMat, suratMat, tanahMat,
  tileMat, tikarMat, weaveMat, woodMat,
} from "./props";

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;
export function waitJanganJualRumahIbumuAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: { day: "pbr/hdri/kiara_3_morning_1k.hdr" },
      pbr: ["concrete_moss", "clay_plaster", "brown_planks_05", "clay_roof_tiles_02"],
      glbs: { flipflops: "models/mint/rubber-flip-flops/rubber-flip-flops.glb" },
    }).then((assets) => { loadedPack = { assets }; return loadedPack; });
  }
  return loadPromise;
}

const MALAM_NISFU = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const OUTFIT_EMAK = {
  jacket: "#8a6a7a", collar: "#f2ead8", dress: "#7a5a6a", pants: "#4a3a42", boots: "#382b24",
  skin: "#d8a87e", hair: "#c8c0b8", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#f2ead8", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_LARAS = {
  jacket: "#2e7a7a", collar: "#ede3ce", dress: "#3a8a8a", pants: "#2b3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#2e6a6a", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_HENDRA = {
  jacket: "#2a3a5a", collar: "#ffffff", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};
const OUTFIT_PAK_RT = {
  jacket: "#5a4a2e", collar: "#f2ead8", pants: "#3a3226", boots: "#2a2018",
  skin: "#d8a87e", hair: "#3a3226", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#26221e", build: "adult" as const, gender: "male" as const,
};
const OUTFIT_BU_WATI = {
  jacket: "#7a4a6a", collar: "#f2ead8", dress: "#8a5a7a", pants: "#4a3a42", boots: "#382b24",
  skin: "#e0aa80", hair: "#4a3a30", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#a86a8a", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_NADIA = {
  jacket: "#c85a7a", collar: "#ffffff", pants: "#3a3a4a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#241d1a", hairStyle: "bob" as const,
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_PEMBELI = {
  jacket: "#4a5a4a", collar: "#e8e0cc", pants: "#2e2a26", boots: "#241c16",
  skin: "#d8a87e", hair: "#2a2422", hairStyle: "sidepart" as const,
  build: "adult" as const, gender: "male" as const,
};
const OUTFIT_WARGA1 = {
  jacket: "#6a7a3a", collar: "#f2ead8", dress: "#7a8a4a", pants: "#3a3a2a", boots: "#2a2018",
  skin: "#e0aa80", hair: "#3a2e26", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#8a9a5a", build: "adult" as const, gender: "female" as const,
};
const OUTFIT_WARGA2 = {
  jacket: "#6a5a4a", collar: "#e8e0cc", pants: "#33291f", boots: "#241c16",
  skin: "#d8a87e", hair: "#26221e", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#3a3226", build: "adult" as const, gender: "male" as const,
};

export function createJanganJualRumahIbumuWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "jangan_jual_rumah_ibumu";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  defineHeroProp("kursi_emak", { kind: "prop", shape: "rattan chair seat 0.45 centre yard Emak sit_chair", colorHex: "#7a5426", heightM: 0.95, widthM: 0.72 });
  defineHeroProp("meja_kecil", { kind: "prop", shape: "small finale table top 0.58 book and letter support", colorHex: "#7a5a3a", heightM: 0.58, widthM: 0.85 });
  defineHeroProp("buku_posyandu", { kind: "prop", shape: "posyandu book six years Laras escort names on table", colorHex: "#2e5a4a", heightM: 0.04, widthM: 0.3 });
  defineHeroProp("kardus_terakhir", { kind: "prop", shape: "last cardboard box opened by Emak mukena inside", colorHex: "#a87e4e", heightM: 0.45, widthM: 0.55 });
  defineHeroProp("mukena_emak", { kind: "prop", shape: "folded white mukena on Emak lap then wardrobe shelf", colorHex: "#f2ead8", heightM: 0.1, widthM: 0.3 });
  defineHeroProp("lemari", { kind: "prop", shape: "wooden wardrobe teras shelf mukena support 1.05", colorHex: "#6a4a2c", heightM: 1.9, widthM: 0.9 });
  defineHeroProp("gelas_teh_tikar", { kind: "prop", shape: "tea glass on megengan mat", colorHex: "#c88a4a", heightM: 0.12, widthM: 0.1 });
  defineHeroProp("tongkat_emak_sandar", { kind: "prop", shape: "wooden cane leaning chair back tip on ground", colorHex: "#7a5426", heightM: 0.98, widthM: 0.08 });
  defineHeroProp("sandal_mint", { kind: "sandal", shape: "blue Mint rubber flip-flops under Emak chair", colorHex: "#1c5fa8", heightM: 0.035, widthM: 0.24 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  const set = new THREE.Group();
  set.name = "halaman_nisfu_syaban";
  root.add(set);
  set.add(createHorizonEnvironment({
    key: "nisfu_hor", biome: "forest_valley", assets, center: [0, 0, -6],
    baseY: -0.18, outerRadius: 200, setting: "kampung malam Nisfu Syaban halaman rumah Emak megengan",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin", "minaret"] },
  }));

  // Tanah halaman groundY 0 top persis 0 + teras tile strip fasad
  const tanah = boxMesh(8.4, 0.12, 5.6, tanahMat("tanah", "#5d4a36"), "tanah_halaman");
  tanah.position.set(0, -0.06, 0.6); set.add(tanah);
  const teras = boxMesh(8.4, 0.04, 1.0, tileMat("teras", "#8a7a62", "#5d6a5a"), "lantai_teras");
  teras.position.set(0, -0.02, -1.7); set.add(teras);

  // Fasad slab-cells lubang RIIL pintu + jendela
  const wallMat = plasterMat("fasad", "#cbb894");
  const fasad = createWallWithOpenings({
    id: "fasad", mat: wallMat, xMin: -4.2, xMax: 4.2, z: -2.2, height: 3.1,
    openings: [
      { id: "pintu_depan", kind: "pintu", cx: -0.9, w: 0.9, sillY: 0, h: 2.1 },
      { id: "jendela_depan", kind: "jendela", cx: 1.3, w: 1.2, sillY: 0.9, h: 1.2 },
    ],
  });
  set.add(fasad.group);
  // Daun pintu terbuka ke dalam + kisi jendela (lubang tetap riil)
  const daun = boxMesh(0.84, 2.05, 0.07, woodMat("daun_pintu", "#6a4a2c", "#42301a"), "daun_pintu_depan");
  daun.position.set(-1.85, 1.025, -2.02); daun.rotation.y = 0; set.add(daun);
  const trim = woodMat("kusen", "#4a5a3a", "#2e3a24");
  for (let i = 0; i < 4; i++) {
    const slat = boxMesh(1.2, 0.05, 0.04, woodMat(`kisi${i}`, "#6a4a2c", "#42301a"), "kisi_jendela");
    slat.position.set(1.3, 1.05 + i * 0.28, -2.2); slat.rotation.x = 0.5; set.add(slat);
  }
  const winFrame = boxMesh(1.24, 0.06, 0.1, trim, "kusen_jendela");
  winFrame.position.set(1.3, 0.86, -2.08); set.add(winFrame);
  // Atap genteng + balok teras (beam tidak tembus atap)
  const roof = roofMat();
  for (const s of [-1, 1]) {
    const slope = boxMesh(9.0, 0.08, 3.0, roof, "atap_rumah");
    slope.position.set(0, 4.05, -2.2 + s * 1.25); slope.rotation.x = s * 0.5; set.add(slope);
  }
  const balokTeras = boxMesh(8.4, 0.12, 0.14, woodMat("balok_teras", "#5d4126", "#382612"), "balok_teras");
  balokTeras.position.set(0, 2.95, -1.2); set.add(balokTeras);
  // Tiang teras tepi luar x+-3,4 z-1,2 margin wajah bersih
  for (const sx of [-1, 1]) {
    const tiang = boxMesh(0.14, 2.9, 0.14, woodMat(`tiang${sx}`, "#6a4a2c", "#42301a"),
      sx < 0 ? "tiang_teras_barat" : "tiang_teras_timur");
    tiang.position.set(sx * 3.4, 1.45, -1.2); set.add(tiang);
  }

  // Tikar megengan 4,9x2,7 tebal 0,02 topY 0,02 support tanah
  const tikar = boxMesh(4.9, 0.02, 2.7, tikarMat(), "tikar_megengan");
  tikar.position.set(POS.tikar[0], 0.01, POS.tikar[2]); set.add(tikar);
  // Nampan megengan + jajan pasar support tikar tengah arc
  const nampan = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.04, 18), weaveMat("nampan", "#c8a86a", "#a8824a"));
  nampan.name = "nampan_megengan"; nampan.position.set(0, 0.04, 1.55); nampan.castShadow = true; set.add(nampan);
  for (let i = 0; i < 5; i++) {
    const jajan = boxMesh(0.11, 0.05, 0.08, batikMat(`jajan${i}`, ["#c85a7a", "#e8c84a", "#7a9a4a", "#e8e0cc", "#a86a3a"][i], "#f2ead8"), "jajan_megengan");
    jajan.position.set(-0.16 + (i % 3) * 0.16, 0.085, 1.48 + Math.floor(i / 3) * 0.15);
    jajan.rotation.y = i * 0.4; set.add(jajan);
  }
  // Gelas teh support tikar + teko support tikar
  const gelasTikar = new THREE.Group(); gelasTikar.name = "gelas_teh_tikar";
  const gBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.11, 14), enamelMat("gelas", "#d8e4e8", "#9ab4bc"));
  gBody.position.set(0.35, 0.075, 1.0); gBody.castShadow = true; gelasTikar.add(gBody);
  const gTeh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.015, 14), enamelMat("teh", "#a85c28", "#7a3c14"));
  gTeh.position.set(0.35, 0.12, 1.0); gelasTikar.add(gTeh);
  set.add(gelasTikar);
  const teko = new THREE.Group(); teko.name = "teko_teh";
  const tekoBody = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), enamelMat("teko", "#3a6a8a", "#24465c"));
  tekoBody.position.set(-0.38, 0.13, 1.05); tekoBody.castShadow = true; teko.add(tekoBody);
  const tekoSpout = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.16, 8), enamelMat("teko_cucuk", "#2e546e", "#1c3648"));
  tekoSpout.position.set(-0.26, 0.18, 1.05); tekoSpout.rotation.z = -0.8; teko.add(tekoSpout);
  set.add(teko);

  // Kursi Emak sit_chair tengah halaman seat 0,45
  const kursiEmak = createKursiTeras({
    id: "kursi_emak", x: POS.emak[0], z: POS.emak[2],
    matKayu: woodMat("kursi_emak_kayu", "#7a5426", "#4a3018"),
    matAnyaman: weaveMat("kursi_emak_anyaman", "#b89858", "#8a6a3a"),
  });
  kursiEmak.group.name = "kursi_emak"; set.add(kursiEmak.group);
  // Tongkat bersandar sandaran belakang kursi, tip tanah belakang
  const tongkat = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 1.02, 8), woodMat("tongkat", "#7a5426", "#4a3018"));
  tongkat.name = "tongkat_emak_sandar";
  tongkat.position.set(0.48, 0.49, -0.86); tongkat.rotation.x = 0.1; tongkat.rotation.z = -0.06;
  tongkat.castShadow = true; set.add(tongkat);
  // Sandal Mint biru bawah kursi Emak support tikar topY 0,02
  const sandal = new THREE.Group(); sandal.name = "sandal_mint";
  for (let i = 0; i < 2; i++) {
    sandal.add(placeCC0Model(assets.glbs.flipflops, { pos: [0.0 + i * 0.17, 0.02, -0.12], targetHeight: 0.033, label: `sandal_mint_${i}` }));
  }
  set.add(sandal);

  // Meja kecil finale topY 0,58 depan Bu Wati
  const meja = createMejaBaku({
    id: "meja_kecil", x: POS.meja[0], z: POS.meja[2], w: 0.85, d: 0.45, topY: 0.58, groundY: 0.02,
    mat: woodMat("meja_kecil", "#7a5a3a", "#4a3018"),
  });
  meja.group.name = "meja_kecil"; set.add(meja.group);
  // Buku posyandu SUPPORT meja insert (halaman nama Laras terbaca)
  const bukuMeja = new THREE.Group(); bukuMeja.name = "buku_posyandu";
  const bukuCover = boxMesh(0.3, 0.035, 0.22, clothMat("buku_cover", "#2e5a4a", "#1e3e32"), "buku_posyandu");
  bukuCover.position.set(POS.buku[0], 0.58 + 0.0175, POS.buku[2]); bukuMeja.add(bukuCover);
  const bukuPage = boxMesh(0.28, 0.008, 0.2, bukuPageMat(), "halaman_buku_posyandu");
  bukuPage.position.set(POS.buku[0], 0.58 + 0.039, POS.buku[2]); bukuMeja.add(bukuPage);
  set.add(bukuMeja);
  // Surat kuasa SUPPORT meja sisi berlawanan tidak bertumpuk buku
  const suratMeja = boxMesh(0.24, 0.015, 0.24, suratMat(), "surat_kuasa");
  suratMeja.position.set(POS.surat[0], 0.58 + 0.0075, POS.surat[2]);
  suratMeja.rotation.y = -0.12; set.add(suratMeja);
  // Gelas teh SUPPORT meja topY 0,58
  const gelasMeja = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.11, 14), enamelMat("gelas_meja", "#d8e4e8", "#9ab4bc"));
  gelasMeja.name = "gelas_teh_meja"; gelasMeja.position.set(-1.38, 0.58 + 0.055, 1.44);
  gelasMeja.castShadow = true; set.add(gelasMeja);

  // Kardus terakhir support tanah depan Emak, flap terbuka penutup
  const kardusTerakhir = new THREE.Group(); kardusTerakhir.name = "kardus_terakhir";
  const kBody = boxMesh(0.55, 0.45, 0.55, kardusMat(), "kardus_body");
  kBody.position.set(POS.kardus[0], 0.225, POS.kardus[2]); kardusTerakhir.add(kBody);
  const kLakban = boxMesh(0.08, 0.01, 0.55, lakbanMat(), "lakban_kardus_terakhir");
  kLakban.position.set(POS.kardus[0], 0.455, POS.kardus[2]); kardusTerakhir.add(kLakban);
  const flapL = boxMesh(0.27, 0.015, 0.55, kardusMat(), "flap_kardus_kiri");
  flapL.position.set(-0.38, 0.52, POS.kardus[2]); flapL.rotation.z = 0.7; kardusTerakhir.add(flapL);
  const flapR = boxMesh(0.27, 0.015, 0.55, kardusMat(), "flap_kardus_kanan");
  flapR.position.set(0.38, 0.52, POS.kardus[2]); flapR.rotation.z = -0.7; kardusTerakhir.add(flapR);
  const mukenaKardus = boxMesh(0.34, 0.09, 0.26, clothMat("mukena_kardus", "#f2ead8", "#e2d4b8"), "mukena_emak");
  mukenaKardus.position.set(POS.kardus[0], 0.42, POS.kardus[2]); kardusTerakhir.add(mukenaKardus);
  set.add(kardusTerakhir);

  // Lemari teras timur + rak mukena support topY 1,05
  const lemariGrup = new THREE.Group(); lemariGrup.name = "lemari";
  const lemariBody = boxMesh(0.9, 1.9, 0.45, woodMat("lemari", "#6a4a2c", "#42301a"), "lemari_body");
  lemariBody.position.set(POS.lemari[0], 0.95, POS.lemari[2]); lemariGrup.add(lemariBody);
  const lemariRak = boxMesh(0.8, 0.04, 0.38, woodMat("rak_lemari", "#7a5a3a", "#4a3018"), "rak_lemari");
  lemariRak.position.set(POS.lemari[0], 1.03, POS.lemari[2] + 0.04); lemariGrup.add(lemariRak);
  const lemariPintu = boxMesh(0.42, 1.7, 0.04, woodMat("pintu_lemari", "#7a5426", "#4a3018"), "pintu_lemari_terbuka");
  lemariPintu.position.set(POS.lemari[0] - 0.62, 0.95, POS.lemari[2] + 0.28);
  lemariPintu.rotation.y = -0.85; lemariGrup.add(lemariPintu);
  set.add(lemariGrup);
  const mukenaLemari = boxMesh(0.3, 0.08, 0.22, clothMat("mukena_lemari", "#f2ead8", "#e2d4b8"), "mukena_lemari");
  mukenaLemari.position.set(POS.lemari[0], 1.05 + 0.04, -1.5); set.add(mukenaLemari);

  // Papan ayat QS Al-Isra 23 insert setelah konflik (S33 saja)
  const papanAyat = new THREE.Group(); papanAyat.name = "papan_ayat";
  const ayatFrame = boxMesh(1.16, 0.62, 0.05, woodMat("bingkai_ayat", "#5d4126", "#382612"), "bingkai_ayat");
  ayatFrame.position.set(POS.ayat[0], POS.ayat[1], POS.ayat[2] - 0.02); papanAyat.add(ayatFrame);
  const ayatBoard = boxMesh(1.08, 0.54, 0.03, ayatMat(), "papan_ayat");
  ayatBoard.position.set(POS.ayat[0], POS.ayat[1], POS.ayat[2]); papanAyat.add(ayatBoard);
  set.add(papanAyat);
  // Saklar lampu teras support dinding fasad
  const saklar = boxMesh(0.12, 0.16, 0.05, enamelMat("saklar", "#e8e0cc", "#b8a888"), "saklar_lampu_teras");
  saklar.position.set(POS.saklar[0], POS.saklar[1], POS.saklar[2]); set.add(saklar);

  // Dressing halaman: pot, keranjang megengan, sapu, pohon pisang tepi
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.32, 12), enamelMat("pot", "#a85c40", "#7a3c28"));
  pot.name = "pot_tanaman"; pot.position.set(-3.3, 0.16, 0.6); pot.castShadow = true; set.add(pot);
  const daunPot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), clothMat("daun_pot", "#3f7a3a", "#2e5c2a"));
  daunPot.name = "daun_pot"; daunPot.position.set(-3.3, 0.45, 0.6); daunPot.castShadow = true; set.add(daunPot);
  const keranjang = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.36, 14, 1, true), weaveMat("keranjang", "#c8a86a", "#a8824a"));
  keranjang.name = "keranjang_megengan"; keranjang.position.set(3.25, 0.18, 0.35); keranjang.castShadow = true; set.add(keranjang);
  const sapu = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 1.25, 8), woodMat("sapu", "#a8824a", "#7a5426"));
  sapu.name = "sapu_sandar"; sapu.position.set(-3.85, 0.6, -1.7); sapu.rotation.z = 0.14; sapu.castShadow = true; set.add(sapu);
  for (const sx of [-1, 1]) {
    const batang = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 2.6, 10), clothMat(`pisang${sx}`, "#5a7a4a", "#3e5c34"));
    batang.name = "pohon_pisang"; batang.position.set(sx * 4.0, 1.3, 1.9); batang.castShadow = true; set.add(batang);
    for (let i = 0; i < 4; i++) {
      const daunP = boxMesh(1.1, 0.03, 0.34, clothMat(`daun_pisang${sx}${i}`, "#4a7a3e", "#345c2c"), "daun_pisang");
      daunP.position.set(sx * 4.0 + (i - 1.5) * 0.3, 2.75 + (i % 2) * 0.18, 1.9);
      daunP.rotation.z = (i - 1.5) * 0.35; daunP.rotation.y = i * 0.7; set.add(daunP);
    }
  }

  // Lampu teras + lampu gantung halaman DARI ATAS sodium-vapor.
  // Beam cone terbuka dari lampu gantung ke tikar, debu di beam.
  const lampuTeras = new THREE.Group(); lampuTeras.name = "lampu_teras";
  const cordT = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 6), clothMat("kabel_teras", "#2a2a2a", "#1a1a1a"));
  cordT.position.set(-2.2, 2.75, -2.0); lampuTeras.add(cordT);
  const bulbT = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), enamelMat("bohlam_teras", "#ffb45c", "#c87a28"));
  bulbT.name = "bohlam_teras"; bulbT.position.set(-2.2, 2.52, -2.0); bulbT.castShadow = true; lampuTeras.add(bulbT);
  set.add(lampuTeras);
  const lampuGantung = new THREE.Group(); lampuGantung.name = "lampu_gantung_halaman";
  const cordG = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.1, 6), clothMat("kabel_gantung", "#2a2a2a", "#1a1a1a"));
  cordG.position.set(0, 3.45, 0.55); lampuGantung.add(cordG);
  const bulbG = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), enamelMat("bohlam_gantung", "#ff9a3c", "#c86a1c"));
  bulbG.name = "bohlam_gantung"; bulbG.position.set(0, 2.88, 0.55); bulbG.castShadow = true; lampuGantung.add(bulbG);
  const kapG = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.16, 0.12, 14, 1, true), enamelMat("kap_gantung", "#3a5a4a", "#243e32"));
  kapG.position.set(0, 2.98, 0.55); kapG.castShadow = true; lampuGantung.add(kapG);
  set.add(lampuGantung);
  const beams = new THREE.Group(); beams.name = "light_beams";
  const beamList = [
    createLightBeam({ from: [0, 2.85, 0.55], to: [0, 0, 0.35], opacity: 0.09, name: "beam_sodium_gantung" }),
    createLightBeam({ from: [-2.2, 2.5, -2.0], to: [-1.7, 0, -1.1], opacity: 0.07, name: "beam_sodium_teras" }),
  ];
  beamList.forEach((b) => beams.add(b));
  set.add(beams);
  const sodiumGantung = new THREE.PointLight("#ff9a3c", 22, 11, 1.7);
  sodiumGantung.position.set(0, 2.85, 0.55);
  set.add(sodiumGantung);
  const sodiumTeras = new THREE.PointLight("#ffb45c", 12, 9, 1.8);
  sodiumTeras.position.set(-2.2, 2.5, -1.85);
  set.add(sodiumTeras);
  // Fill depan-atas lembut supaya wajah Emak tidak backlit gelap
  const fillDepan = new THREE.PointLight("#ffd9a8", 7, 12, 1.9);
  fillDepan.position.set(0.6, 2.6, 4.6);
  set.add(fillDepan);

  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = { pos: baseCam.pos, look: baseCam.look, fov: baseCam.fov, roll: baseCam.roll };
    const mood = synthesizeMoodRecipe(MALAM_NISFU);
    const sunDir = applyPBRShotLighting(sky, shotId, shot.light as LightKey, camSpec, cam, scene, {
      gl, hdriKey: "day", hdriTex: assets.hdris.day,
      profileOverride: {
        ...mood.profile, envIntensity: 0.3,
        fog: { ...mood.profile.fog, density: 0.004, color: "#1a202e" },
        sun: { ...mood.profile.sun, color: "#ff9a3c", intensity: 0.5 },
        hemi: { ...mood.profile.hemi, skyColor: "#3a4a6a", groundColor: "#4a3a2c", intensity: 0.5 },
        scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ff9a3c" },
      },
      sunMode: "world", godRaysAnchor: "world", sunAz: 245, sunEl: 38,
      disableGodRays: true, sunFlareOpacity: 0, hideClouds: true,
    });
    beamList.forEach((b) => updateLightBeam(b, t));
    const penutup = shotId >= 28;
    // Buku/surat di meja hanya insert S6; grip 2D di shot lain.
    bukuMeja.visible = shotId === 6;
    suratMeja.visible = shotId === 6;
    // Ayat hanya insert S33 setelah konflik, tahan 4,2 dtk.
    papanAyat.visible = shotId === 33;
    // Mukena lemari hanya dissolve freeze S34.
    mukenaLemari.visible = shotId === 34;
    // Kardus: lakban tertutup sebelum penutup, flap+mukena sesudah.
    kLakban.visible = !penutup;
    flapL.visible = penutup; flapR.visible = penutup;
    mukenaKardus.visible = shotId >= 29 && shotId < 32;
    beams.visible = true;
    gelasTikar.visible = true;
    tongkat.visible = true;
    sandal.visible = true;
    kursiEmak.group.visible = true;
    meja.group.visible = true;
    tikar.visible = true;
    kardusTerakhir.visible = true;
    lemariGrup.visible = true;

    const lightAngle = cardLightAngle(sunDir, new THREE.Vector3());
    const mk = createMakeHero({ t, shotStartSec: shot.a / FPS, fps: FPS, lightAngle });
    const actors: ActorPlace[] = [];
    const wide = [1, 3, 27].includes(shotId);
    const show = (ids: string[]) => wide || ids.includes("ALL") ||
      ids.some((id) => (SHOW[shotId] ?? []).includes(id));
    // LIP WIRING: mouthOverride + lip.key cache key di createMakeHero
    // bersama (hero.ts) — delegasi lip: per speaker di bawah.
    if (show(["emak"])) actors.push(mk("emak", POS.emak[0], POS.emak[2], OUTFIT_EMAK, {
      steps: [{ afterSec: 0, pose: "two_hand_hold", expr: shotId === 30 || shotId === 31 ? "grin" : shotId >= 12 ? "stern" : "neutral" }],
      prop: (shotId >= 29 ? MUKENA_SAJADAH_PROP : MUKENA_PROP) as never, propHand: "both",
      lip: lipSyncAt(t, WORDS, "emak"), facing: "front", look: 0.7, // eyeline ke Hendra
      mode: "sit_chair", y: 0, groundY: 0, scale: 1,
    }));
    if (show(["laras"])) actors.push(penutup
      ? mk("laras", POS.larasSaklar[0], POS.larasSaklar[2], OUTFIT_LARAS, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null,
        lip: lipSyncAt(t, WORDS, "laras"), facing: "front",
        mode: "stand", y: 0, groundY: 0, scale: 1,
      })
      : mk("laras", POS.laras[0], POS.laras[2], OUTFIT_LARAS, {
        steps: [{ afterSec: 0, pose: "idle", expr: shotId >= 22 ? "smile" : "nervous" }],
        prop: null,
        lip: lipSyncAt(t, WORDS, "laras"), facing: "front", look: 0.6, // eyeline ke Emak
        mode: "sit", y: 0.02, groundY: 0.02, scale: 1,
      }));
    if (show(["nadia"])) actors.push(mk("nadia", POS.nadia[0], POS.nadia[2], OUTFIT_NADIA, {
      steps: [{ afterSec: 0, pose: shotId >= 27 ? "idle" : "shrug", expr: shotId >= 27 ? "smile" : "neutral" }],
      prop: null,
      facing: "front", mode: "sit", y: 0.02, groundY: 0.02, scale: 1,
    }));
    if (show(["bu_wati"])) actors.push(mk("bu_wati", POS.buWati[0], POS.buWati[2], OUTFIT_BU_WATI, {
      steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
      prop: BUKU_PROP as never, propHand: "both",
      lip: lipSyncAt(t, WORDS, "bu_wati"), facing: "front",
      mode: "sit", y: 0.02, groundY: 0.02, scale: 1,
    }));
    if (show(["pembeli"])) actors.push(penutup
      ? mk("pembeli", POS.pembeliPamit[0], POS.pembeliPamit[2], OUTFIT_PEMBELI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "smile" }],
        prop: null,
        lip: lipSyncAt(t, WORDS, "pembeli"), facing: "front",
        mode: "stand", y: 0, groundY: 0, scale: 1,
      })
      : mk("pembeli", POS.pembeli[0], POS.pembeli[2], OUTFIT_PEMBELI, {
        steps: [{ afterSec: 0, pose: "idle", expr: shotId >= 16 ? "smile" : "neutral" }],
        prop: null,
        lip: lipSyncAt(t, WORDS, "pembeli"), facing: "front",
        mode: "sit", y: 0.02, groundY: 0.02, scale: 1,
      }));
    if (show(["warga1"])) actors.push(mk("warga1", POS.warga1[0], POS.warga1[2], OUTFIT_WARGA1, {
      steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
      prop: null,
      facing: "front", mode: "sit", y: 0.02, groundY: 0.02, scale: 1,
    }));
    if (show(["warga2"])) actors.push(mk("warga2", POS.warga2[0], POS.warga2[2], OUTFIT_WARGA2, {
      steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
      prop: null,
      facing: "front", mode: "sit", y: 0.02, groundY: 0.02, scale: 1,
    }));
    if (show(["hendra"])) actors.push(penutup
      ? mk("hendra", POS.hendraLesehan[0], POS.hendraLesehan[2], OUTFIT_HENDRA, {
        steps: [{ afterSec: 0, pose: "idle", expr: "smile" }],
        prop: null,
        lip: lipSyncAt(t, WORDS, "hendra"), facing: "front",
        mode: "sit", y: 0.02, groundY: 0.02, scale: 1,
      })
      : mk("hendra", POS.hendra[0], POS.hendra[2], OUTFIT_HENDRA, {
        steps: [{ afterSec: 0, pose: "idle", expr: shotId <= 2 ? "stern" : shotId >= 20 ? "pained" : "neutral" }],
        prop: SURAT_PROP as never, propHand: "right",
        lip: lipSyncAt(t, WORDS, "hendra"), facing: "front", look: -0.7, // eyeline ke Emak
        mode: "stand", y: 0, groundY: 0, scale: 1,
      }));
    if (show(["pak_rt"])) actors.push(mk("pak_rt", POS.pakRt[0], POS.pakRt[2], OUTFIT_PAK_RT, {
      steps: [{ afterSec: 0, pose: "arms_crossed", expr: "stern" }],
      prop: null,
      lip: lipSyncAt(t, WORDS, "pak_rt"), facing: "front",
      mode: "stand", y: 0, groundY: 0, scale: 1,
    }));
    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light as LightKey, actors, []);
    return camSpec.look;
  };
  return { root, update: updateScene };
}

// Aktor tampil per shot (wide S1/S3/S27 semua 9 cast lengkap).
const SHOW: Record<number, string[]> = {
  2: ["hendra", "emak", "pembeli", "warga2"],
  4: ["pak_rt", "bu_wati", "warga1"],
  5: ["emak", "laras", "nadia"],
  6: ["bu_wati", "warga1"],
  7: ["bu_wati"],
  8: ["laras", "emak"],
  9: ["laras", "emak", "nadia"],
  10: ["hendra", "pembeli"],
  11: ["emak", "nadia", "laras"],
  12: ["emak", "laras", "hendra", "nadia"],
  13: ["emak", "laras", "nadia"],
  14: ["emak"],
  15: ["emak", "hendra", "laras", "nadia"],
  16: ["pembeli", "warga2", "hendra"],
  17: ["pembeli", "hendra", "warga2"],
  18: ["pembeli"],
  19: ["pembeli", "hendra"],
  20: ["hendra"],
  21: ["hendra", "emak", "pembeli"],
  22: ["laras", "emak"],
  23: ["laras"],
  24: ["hendra", "pembeli"],
  25: ["laras", "emak"],
  26: ["pak_rt", "bu_wati", "warga1"],
  28: ["laras"],
  29: ["emak", "nadia", "hendra"],
  30: ["emak", "nadia"],
  31: ["emak", "hendra"],
  32: ["emak", "nadia", "hendra"],
  33: [],
  34: ["emak", "nadia", "hendra", "laras"],
};
