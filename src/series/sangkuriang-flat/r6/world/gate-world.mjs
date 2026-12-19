// R6 gate cahaya + world (fail-closed, tanpa render).
// Jalankan: node src/series/sangkuriang-flat/r6/world/gate-world.mjs [--json]
// Memeriksa rig 21 shot, cakram proyeksi key, bayangan, shaft, partikel,
// practical/kedip, kontinuitas fase, terrain, siluet gunung/perahu,
// dimensi riset pondok/perahu/gedogan/peta, larangan blob/wallpaper dan
// mesh makhluk/properti pegang, instancing, serta biaya statis sumber.
// Self-test memberi rig rusak ke validator dan mewajibkan penolakan.
import { readFileSync, readdirSync, statSync } from "node:fs";
import process from "node:process";

const console = globalThis.console;
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SHOT_LIGHT_RIGS,
  celestialScreenPos,
  expectedShadowScreenAngleDeg,
  keyDirection,
  lightTravelDirection,
  particleTotal,
  practicalIlluminance,
  rigAtProgress,
  rigForShot,
  secondaryDiscScreenPos,
  shadowAzimuthDeg,
  shadowFallsTowardCamera,
  shadowLength,
  shadowTip,
  torchFlicker,
  validateRig,
} from "./light-rig.ts";
import { LOCATIONS, groundHeightAt, groundNormalAt, locationById } from "./terrain.ts";

const here = dirname(fileURLToPath(import.meta.url));
const failures = [];
const metrics = {};
const check = (name, ok, detail = "") => {
  if (!ok) failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
  return ok;
};
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const read = (name) => readFileSync(join(here, name), "utf8");
const stageSource = readFileSync(join(here, "..", "Stage.tsx"), "utf8");
const worldSource = read("World.tsx");
const floraSource = read("flora.tsx");
const scatterSource = read("scatter.tsx");
const atmosphereSource = read("atmosphere.tsx");
const texturesSource = read("textures.ts");
const mapSource = read("map.tsx");
const indexSource = read("index.ts");

// ---------- 1. rig, cakram, fill, shaft, partikel ----------
const rows = [];
check("rig-count", SHOT_LIGHT_RIGS.length === 21, `${SHOT_LIGHT_RIGS.length}`);
check(
  "rig-ids-unik",
  new Set(SHOT_LIGHT_RIGS.map((r) => r.shotId)).size === SHOT_LIGHT_RIGS.length,
);
const discShots = SHOT_LIGHT_RIGS.filter((r) => r.celestialVisible).map((r) => r.shotId);
const noDiscShots = SHOT_LIGHT_RIGS.filter((r) => !r.celestialVisible).map((r) => r.shotId);
metrics.discs = `${discShots.length}/21`;
metrics.noDiscShots = noDiscShots;
check("cakram-key-min-15", discShots.length >= 15, `${discShots.length}/21`);
check(
  "cakram-absen-tercatat",
  JSON.stringify(noDiscShots) === JSON.stringify(["2A", "5B", "5C", "7A", "7B", "7C"]),
  noDiscShots.join(","),
);

let maxFillRatio = 0;
let maxNightFillRatio = 0;
let minParticles = Infinity;
let minShaft = Infinity;
for (const rig of SHOT_LIGHT_RIGS) {
  const problems = validateRig(rig);
  check(`rig-valid ${rig.shotId}`, problems.length === 0, JSON.stringify(problems));
  maxFillRatio = Math.max(maxFillRatio, rig.fillRatio * 1.1);
  const night = rig.phase === "F1" || rig.phase === "F6" || rig.starAmount >= 0.5;
  if (night) maxNightFillRatio = Math.max(maxNightFillRatio, rig.fillRatio);
  minParticles = Math.min(minParticles, particleTotal(rig));
  if (rig.shaft.intensity > 0) minShaft = Math.min(minShaft, rig.shaft.intensity);

  check(`fill-di-bawah-key ${rig.shotId}`, rig.fill.intensity < rig.key.intensity);
  check(`fill-rasio ${rig.shotId}`, rig.fillRatio * 1.1 <= 0.4, `${rig.fillRatio}`);
  if (night) check(`fill-malam ${rig.shotId}`, rig.fillRatio <= 0.22, `${rig.fillRatio}`);
  check(
    `shaft-terbaca ${rig.shotId}`,
    rig.shaft.intensity === 0 ||
      (rig.shaft.intensity >= 0.22 && rig.shaft.aperture !== "none" && rig.shaft.count >= 1),
    `${rig.shaft.intensity}/${rig.shaft.aperture}/${rig.shaft.count}`,
  );
  check(`partikel-ambang ${rig.shotId}`, particleTotal(rig) >= 40, `${particleTotal(rig)}`);
  if (rig.phase === "F6") {
    check(`partikel-F6 ${rig.shotId}`, particleTotal(rig) >= 170, `${particleTotal(rig)}`);
  }
  check(
    `grade-bloom ${rig.shotId}`,
    rig.grade.bloomThreshold >= 0.65 && rig.grade.vignette > 0,
    `${rig.grade.bloomThreshold}/${rig.grade.vignette}`,
  );

  // Bayangan independen: sinar dari puncak tiang 1,7 m sepanjang arah
  // perjalanan cahaya harus memotong tanah tepat di shadowTip().
  const d = keyDirection(rig.key);
  const travel = lightTravelDirection(rig.key);
  check(
    `shaft-searah-key ${rig.shotId}`,
    near(travel[0], -d[0], 1e-12) && near(travel[1], -d[1], 1e-12) && near(travel[2], -d[2], 1e-12),
  );
  const t = 1.7 / d[1];
  const hit = [-d[0] * t, 0, -d[2] * t];
  const tip = shadowTip(rig.key, [0, 0, 0], 1.7);
  check(
    `bayangan-ray-plane ${rig.shotId}`,
    near(hit[0], tip[0], 1e-9) && near(hit[1], tip[1], 1e-9) && near(hit[2], tip[2], 1e-9),
    `${hit} vs ${tip}`,
  );
  check(
    `bayangan-panjang ${rig.shotId}`,
    near(Math.hypot(tip[0], tip[2]), shadowLength(rig.key, 1.7), 1e-9),
  );
  check(
    `bayangan-azimut ${rig.shotId}`,
    near(shadowAzimuthDeg(rig.key), (rig.key.azimuthDeg + 180) % 360, 1e-9),
  );
  if (rig.backlight) {
    check(`backlight-rim ${rig.shotId}`, rig.rim.intensity >= 0.45, `${rig.rim.intensity}`);
    check(
      `backlight-ke-kamera ${rig.shotId}`,
      shadowFallsTowardCamera(rig, rig.shadowSubject),
    );
  }

  const cel = rig.celestialVisible ? celestialScreenPos(rig) : null;
  if (cel) {
    check(`cakram-di-frame ${rig.shotId}`, cel.inFront && cel.x >= 40 && cel.x <= 1040 && cel.y >= 30 && cel.y <= 1180,
      `${cel.x.toFixed(0)},${cel.y.toFixed(0)}`);
  }
  rows.push({
    shot: rig.shotId,
    phase: rig.phase,
    fillRatio: rig.fillRatio,
    particles: particleTotal(rig),
    shaft: rig.shaft.intensity,
    disc: cel ? `${Math.round(cel.x)},${Math.round(cel.y)}` : "-",
    shadowLen17: +shadowLength(rig.key, 1.7).toFixed(2),
    shadowScreenDeg: +expectedShadowScreenAngleDeg(rig, [0, 0, 0]).toFixed(1),
  });
}
metrics.maxEffectiveFillRatio = +maxFillRatio.toFixed(3);
metrics.maxNightFillRatio = maxNightFillRatio;
metrics.minParticles = minParticles;
metrics.minNonzeroShaft = minShaft;

// F7: tanpa cakram; 7A/7B sumber boeh rarang putih; key 7A naik.
for (const id of ["7A", "7B", "7C"]) {
  const rig = rigForShot(id);
  check(`F7-tanpa-cakram ${id}`, rig.celestial === "none" && !rig.celestialVisible);
}
for (const id of ["7A", "7B"]) {
  check(
    `F7-boeh-rarang ${id}`,
    rigForShot(id).practicals.some((p) => p.kind === "cloth-glow" && p.color.toUpperCase() === "#FFF2DC"),
  );
}
check(
  "F7-key-naik",
  rigAtProgress(rigForShot("7A"), 1).key.intensity > rigAtProgress(rigForShot("7A"), 0).key.intensity,
);
const secondary5C = secondaryDiscScreenPos(rigForShot("5C"));
check("5C-bulan-sekunder", !!secondary5C?.inFront, JSON.stringify(secondary5C));

// ---------- 2. practical, obor, kedip tak sinkron ----------
for (const rig of SHOT_LIGHT_RIGS) {
  for (const p of rig.practicals) {
    const ratio = practicalIlluminance(p, 4) / practicalIlluminance(p, 2);
    check(`practical-inverse-square ${rig.shotId}/${p.kind}`, near(ratio, 0.25, 1e-12), `${ratio}`);
    if (p.kind === "torch" || p.kind === "fire") {
      check(`pool-obor ${rig.shotId}`, p.radius >= 3 && p.radius <= 6, `${p.radius}m`);
    }
  }
}
{
  const torches = rigForShot("6A").practicals.filter((p) => p.kind === "torch" || p.kind === "fire");
  check("6A-dua-obor", torches.length >= 2, `${torches.length}`);
  if (torches.length >= 2) {
    const dir = (p) => Math.atan2(-(0 - p.pos[2]), 0 - p.pos[0]);
    let diff = Math.abs(dir(torches[0]) - dir(torches[1])) * (180 / Math.PI);
    diff = Math.min(diff, 360 - diff);
    metrics.torchShadowDirectionDiffDeg = +diff.toFixed(1);
    check("6A-dua-arah-bayangan-obor", diff > 30, `${diff.toFixed(1)}deg`);
  }
  const sequences = [0, 1, 2, 3].map((index) =>
    Array.from({ length: 90 }, (_, frame) => torchFlicker(frame, index)),
  );
  const all = sequences.flat();
  metrics.torchFlickerRange = [Math.min(...all).toFixed(3), Math.max(...all).toFixed(3)];
  check("kedip-obor-amplitudo", Math.min(...all) >= 0.82 && Math.max(...all) <= 1.18);
  check("kedip-obor-deterministik", torchFlicker(37, 2) === torchFlicker(37, 2));
  for (let i = 0; i < sequences.length; i++) {
    for (let j = i + 1; j < sequences.length; j++) {
      const meanDiff =
        sequences[i].reduce((sum, v, k) => sum + Math.abs(v - sequences[j][k]), 0) / sequences[i].length;
      check(`kedip-tak-sinkron ${i}/${j}`, meanDiff > 0.01, `${meanDiff.toFixed(4)}`);
    }
  }
}

// ---------- 3. kontinuitas fase ----------
const el = (id) => rigForShot(id).key.elevationDeg;
check("bulan-turun-6A-6B", el("6A") > el("6B"), `${el("6A")} -> ${el("6B")}`);
check("senja-turun-4A-5A", el("4A") > el("4B") && el("4B") > el("4C") && el("4C") > el("5A"));
check("fajar-naik-8A-8B", el("8A") < el("8B") && rigAtProgress(rigForShot("8A"), 1).key.elevationDeg > el("8A"), `${el("8A")} -> ${el("8B")}`);
check("pagi-menetap-9A", rigForShot("9A").phase === "F10" && rigForShot("9A").celestialVisible);
check(
  "senja-mati-5A",
  rigAtProgress(rigForShot("5A"), 1).key.intensity < rigAtProgress(rigForShot("5A"), 0).key.intensity,
);

// ---------- 4. terrain ----------
for (const loc of LOCATIONS) {
  let finite = true;
  let maxSlope = 0;
  const step = loc.extentM / 16;
  for (let x = -loc.extentM; x <= loc.extentM; x += step) {
    for (let z = -loc.extentM; z <= loc.extentM; z += step) {
      if (!Number.isFinite(groundHeightAt(x, z, loc.id))) finite = false;
      const n = groundNormalAt(x, z, loc.id);
      maxSlope = Math.max(maxSlope, Math.acos(Math.min(1, n[1])) * (180 / Math.PI));
    }
  }
  check(`terrain-finite ${loc.id}`, finite);
  check(`terrain-slope ${loc.id}`, maxSlope < 75, `${maxSlope.toFixed(1)}deg`);
  if (loc.id !== "gunung" && loc.id !== "aerial-gunung") {
    const h0 = groundHeightAt(0, 0, loc.id);
    check(`terrain-datum ${loc.id}`, Math.abs(h0) < 0.35, `h(0,0)=${h0.toFixed(2)}`);
  }
  if (loc.waterLevelM !== null) {
    let bedBelow = false;
    for (let x = -loc.extentM; x <= loc.extentM && !bedBelow; x += 2) {
      for (let z = -loc.extentM; z <= loc.extentM; z += 2) {
        if (groundHeightAt(x, z, loc.id) < loc.waterLevelM - 0.2) bedBelow = true;
      }
    }
    let ridge = -Infinity;
    for (let z = 0; z >= -24; z -= 0.5) ridge = Math.max(ridge, groundHeightAt(0, z, loc.id));
    check(`terrain-dasar-air ${loc.id}`, bedBelow);
    check(
      `terrain-tepi-kering ${loc.id}`,
      groundHeightAt(0, 0, loc.id) > loc.waterLevelM || ridge > loc.waterLevelM + 0.5,
    );
  }
  check(`lokasi-dikenal ${loc.id}`, locationById(loc.id).id === loc.id);
}
for (const rig of SHOT_LIGHT_RIGS) {
  check(`rig-lokasi ${rig.shotId}`, LOCATIONS.some((l) => l.id === rig.locationId), rig.locationId);
}

// ---------- 5. dimensi riset + siluet dari sumber ----------
const objectNumbers = (source, exportName) => {
  const match = source.match(new RegExp(`export const ${exportName} = \\{([\\s\\S]*?)\\} as const;`));
  check(`konstanta-${exportName}`, !!match);
  const out = {};
  if (!match) return out;
  for (const m of match[1].matchAll(/(\w+):\s*(-?\d+(?:\.\d+)?)/g)) out[m[1]] = Number(m[2]);
  return out;
};
const pondok = objectNumbers(worldSource, "PONDOK");
const boat = objectNumbers(worldSource, "BOAT");
const gedogan = objectNumbers(worldSource, "GEDOGAN_SOCKETS");
const mountainRatio = Number(worldSource.match(/export const MOUNTAIN_RATIO = ([\d.]+);/)?.[1]);
metrics.pondok = pondok;
metrics.boat = boat;
metrics.gedogan = gedogan;
metrics.mountainRatio = mountainRatio;
check("pondok-kolong", pondok.kolongM >= 0.35 && pondok.kolongM <= 0.6, `${pondok.kolongM}m`);
check("pondok-tiang-15cm", near(pondok.postM, 0.15, 1e-9), `${pondok.postM}m`);
check("pondok-denah", pondok.lengthM === 6 && pondok.widthM === 4);
check("pondok-atap", pondok.roofPitchDeg >= 38 && pondok.roofPitchDeg <= 48 && pondok.eaveOverhangM >= 0.55 && pondok.eaveOverhangM <= 0.85);
check("perahu-24m", boat.length === 24, `${boat.length}m`);
check("perahu-beam", boat.beam >= 4.2 && boat.beam <= 4.8, `${boat.beam}m`);
check("perahu-depth", boat.depth >= 2.2 && boat.depth <= 2.6, `${boat.depth}m`);
check("perahu-sheer", boat.sheerRise >= 0.8 && boat.sheerRise <= 1.2, `${boat.sheerRise}m`);
check("gunung-rasio", mountainRatio >= 3.8 && mountainRatio <= 5, `${mountainRatio}:1`);
check("gedogan-kain", gedogan.clothWidthM >= 0.6 && gedogan.clothWidthM <= 0.9, `${gedogan.clothWidthM}m`);
check("gedogan-lungsi", gedogan.warpLengthM >= 1.6 && gedogan.warpLengthM <= 2.2, `${gedogan.warpLengthM}m`);
check("gedogan-sudut", gedogan.warpAngleDeg >= 10 && gedogan.warpAngleDeg <= 20, `${gedogan.warpAngleDeg}deg`);

// Formula sumber wajib tetap bentuk yang dihitung gate ini.
for (const snippet of [
  "const base = Math.pow(Math.max(0, 1 - Math.pow(at, 3.6)), 0.42);",
  "const saddle = 1 - 0.1 * Math.exp(-Math.pow(t / 0.13, 2));",
  "const ratu = 1 - 0.15 * Math.exp(-Math.pow((t - 0.2) / 0.11, 2));",
  "const upas = 1 - 0.12 * Math.exp(-Math.pow((t + 0.24) / 0.085, 2));",
  "const keelY = 0.15 + 2.0 * Math.pow(Math.abs(t), 3.0);",
  "(BOAT.hullHeight - hullSection(t, 0)[1]) / (BOAT.hullHeight - 0.15)",
]) {
  check(`formula-siluet ${snippet.slice(0, 28)}`, worldSource.includes(snippet));
}
const mountainProfileY = (t) => {
  const at = Math.min(1, Math.abs(t));
  const base = Math.pow(Math.max(0, 1 - Math.pow(at, 3.6)), 0.42);
  const saddle = 1 - 0.1 * Math.exp(-Math.pow(t / 0.13, 2));
  const ratu = 1 - 0.15 * Math.exp(-Math.pow((t - 0.2) / 0.11, 2));
  const upas = 1 - 0.12 * Math.exp(-Math.pow((t + 0.24) / 0.085, 2));
  return base * saddle * ratu * upas;
};
const boatInvertedProfileY = (t) => {
  const keelY = 0.15 + 2.0 * Math.pow(Math.abs(t), 3.0);
  return (boat.hullHeight - keelY) / (boat.hullHeight - 0.15);
};
let overlaySum = 0;
for (let i = 0; i < 41; i++) {
  const t = (i / 40) * 2 - 1;
  overlaySum += (mountainProfileY(t) - boatInvertedProfileY(t)) ** 2;
}
const overlayRms = Math.sqrt(overlaySum / 41);
metrics.silhouetteOverlayRms = +overlayRms.toFixed(4);
check("overlay-gunung-perahu", overlayRms <= 0.16, `RMS ${overlayRms.toFixed(4)}`);
check("gunung-dua-kawah", mountainProfileY(0.2) < mountainProfileY(0.02) && mountainProfileY(-0.24) < mountainProfileY(-0.02));
// Cekungan harus DALAM terbaca (>=0,1 di bawah bibir), bukan kubah mulus
check("gunung-kawah-dalam", mountainProfileY(0.42) - mountainProfileY(0.2) >= 0.1 && mountainProfileY(-0.44) - mountainProfileY(-0.24) >= 0.08,
  `ratu ${(mountainProfileY(0.42) - mountainProfileY(0.2)).toFixed(3)} upas ${(mountainProfileY(-0.44) - mountainProfileY(-0.24)).toFixed(3)}`);

// Label peta di dalam papan 2,6 x 1,9 m; tinggi pil diasumsikan 0,2*w.
const labels = [...mapSource.matchAll(/\{ text: "([^"]+)", at: \[(-?[\d.]+), (-?[\d.]+)\], w: ([\d.]+) \}/g)].map(
  (m) => ({ text: m[1], x: Number(m[2]), y: Number(m[3]), w: Number(m[4]) }),
);
metrics.mapLabels = labels;
check("label-peta-jumlah", labels.length === 5, `${labels.length}`);
for (const label of labels) {
  check(
    `label-peta-aman ${label.text}`,
    Math.abs(label.x) + label.w / 2 <= 1.05 && Math.abs(label.y) + label.w * 0.1 <= 0.78,
    `${label.x},${label.y},w=${label.w}`,
  );
}

// ---------- 6. anti-blob/wallpaper + kontrak dimensi ----------
for (const species of ["ForestTree", "ArenPalm", "Beringin", "BambooClump", "BananaPlant", "SpeciesTree", "TreeCluster"]) {
  check(`flora-${species}`, floraSource.includes(`export const ${species}`));
}
check("flora-tanpa-blob-icosahedron", !/icosahedronGeometry|IcosahedronGeometry/.test(floraSource));
check("foliage-alpha-test", texturesSource.includes("alphaTest: 0.42"));
check("foliage-depth-bayangan", texturesSource.includes("MeshDepthMaterial") && texturesSource.includes("MeshDistanceMaterial"));
check("flora-depth-instancing", floraSource.includes("customDepthMaterial={depth}"));
check("scatter-depth-instancing", (scatterSource.match(/customDepthMaterial=/g) ?? []).length >= 2);
check("pondok-bilik-berbingkai", (worldSource.match(/framedPanel\(/g) ?? []).length >= 5);
// --- anti-regresi audit visual R6 (still cloud v1) ---
check("foliage-tanpa-emissive-putih", !texturesSource.includes("emissive: new THREE.Color(base)") && texturesSource.includes('emissive: new THREE.Color("#1E3320")'));
check("rumput-cap-foreground", scatterSource.includes("Math.min(count, 200)") && scatterSource.includes("vividGreen"));
check("horizon-ridges-berlapis", worldSource.includes("export const HorizonRidges") && worldSource.includes("<HorizonRidges"));
check("awan-kontras", atmosphereSource.includes("#4A3049") && worldSource.includes("cloudShadow"));
check("akar-beringin-ke-tanah", floraSource.includes("len: grounded ? topY + 0.4") && floraSource.includes("const len = topY + 0.4;"));
check("pohon-cap-jarak", floraSource.includes("6.2 + r * 0.3"));
check("bendungan-batu-kecil", worldSource.includes("const s = 0.36 + rand() * 0.42;") && worldSource.includes("IcosahedronGeometry(0.62, 2)"));
check("tangga-menempel-tanah", worldSource.includes("stringer + kaki menembus"));
check("atmosfer-shaft-key", atmosphereSource.includes("lightTravelDirection(rig.key)"));
check("stage-shaft-key", stageSource.includes("<ShaftBeams") && stageSource.includes("useStageRig"));
check("index-api-world", indexSource.includes("LocationSet") && indexSource.includes("PhaseAtmosphere") && indexSource.includes("gate-world.mjs"));

const forbidden = ["JinFigure", "Chicken", "Tumang", "Birds", "FlowerProp", "BowProp", "BundleProp", "PlankProp", "StoneProp", "LogProp", "RedCloth"];
for (const name of forbidden) {
  check(`world-tanpa-mesh-${name}`, !new RegExp(`export const ${name}\\b`).test(worldSource));
  check(
    `stage-stub-${name}`,
    new RegExp(`export const ${name}[^=]*= \\(\\) =>\\s*deprecatedStub\\('${name}'`).test(stageSource),
  );
}
const deprecatedSection = stageSource.slice(stageSource.indexOf("DEPRECATED — mesh"));
check("stage-stub-tanpa-geometri", !/<mesh\b|Geometry\b/.test(deprecatedSection));

// ---------- 7. biaya statis ----------
const sourceFiles = readdirSync(here)
  .filter((name) => /\.(ts|tsx|mjs)$/.test(name))
  .sort();
let totalLines = 0;
let totalBytes = 0;
let meshTags = 0;
let instancedTags = 0;
let pointsTags = 0;
for (const name of sourceFiles) {
  const source = read(name);
  totalLines += source.split("\n").length;
  totalBytes += statSync(join(here, name)).size;
  meshTags += (source.match(/<mesh[\s>]/g) ?? []).length;
  instancedTags += (source.match(/<instancedMesh[\s>]/g) ?? []).length;
  pointsTags += (source.match(/<points[\s>]/g) ?? []).length;
}
const stageLines = stageSource.split("\n").length;
metrics.staticCost = {
  worldFiles: sourceFiles.length,
  worldLines: totalLines,
  worldBytes: totalBytes,
  stageLines,
  meshTemplateTags: meshTags,
  instancedMeshTemplateTags: instancedTags,
  pointsTemplateTags: pointsTags,
  treeClusterRuntimeBatches: 8,
  locationScatterInstances: { grass: 240, shrubs: 40, stones: 44 },
  terrainVertices118: 119 * 119,
  mountainVertices: 111 * 45,
};
check("instancing-template", instancedTags >= 7, `${instancedTags}`);
check("treecluster-8-batch", (floraSource.match(/<InstancedBatch /g) ?? []).length === 8);
check("scatter-count-tercatat", worldSource.includes("count={240}") && worldSource.includes("count={40}") && worldSource.includes("count={44}"));

// ---------- 8. self-test fail-closed ----------
const base = rigForShot("3A");
const broken = [
  ["fill mengalahkan key", { ...base, fillRatio: 0.3, fill: { ...base.fill, intensity: base.key.intensity + 1 } }, "FILL_BEATS_KEY"],
  ["fill malam terlalu tinggi", { ...rigForShot("6A"), fillRatio: 0.3, fill: { ...rigForShot("6A").fill, intensity: rigForShot("6A").key.intensity * 0.3 } }, "NIGHT_FILL"],
  ["shaft subthreshold", { ...base, shaft: { ...base.shaft, intensity: 0.1 } }, "SHAFT_SUBTHRESHOLD"],
  ["shaft tanpa aperture", { ...base, shaft: { ...base.shaft, aperture: "none" } }, "SHAFT_APERTURE"],
  ["partikel subthreshold", { ...base, particles: { dust: 1, pollen: 0, fireflies: 0, embers: 0, mist: 0 } }, "PARTICLES_SUBTHRESHOLD"],
  ["F7 punya cakram", { ...rigForShot("7B"), celestial: "sun", celestialVisible: true, celestialTargetPx: [800, 400] }, "F7_DISC"],
  ["target cakram meleset", { ...base, celestialTargetPx: [100, 400] }, "CELESTIAL_TARGET_OFF"],
  ["radius practical nol", { ...rigForShot("6A"), practicals: [{ pos: [1, 1.7, 1], color: "#E8912D", intensity: 50, radius: 0, kind: "torch" }] }, "PRACTICAL_RADIUS"],
  ["backlight tanpa rim", { ...base, rim: { ...base.rim, intensity: 0 } }, "BACKLIGHT_RIM"],
  ["bayangan menjauhi kamera", { ...base, key: { ...base.key, azimuthDeg: 262 }, celestialVisible: false, celestialTargetPx: null }, "BACKLIGHT_SHADOW"],
  ["bloom threshold rendah", { ...base, grade: { ...base.grade, bloomThreshold: 0.3 } }, "BLOOM_THRESHOLD"],
];
let selfTestPass = 0;
for (const [name, rig, code] of broken) {
  const problems = validateRig(rig);
  if (check(`self-test ${name}`, problems.some((p) => p.code === code), JSON.stringify(problems))) selfTestPass++;
}
metrics.selfTest = `${selfTestPass}/${broken.length}`;

// ---------- laporan ----------
if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ metrics, rows, failures }, null, 2));
} else {
  console.log("shot fase fill part shaft cakram      len1.7m sudutLayar");
  for (const r of rows) {
    console.log(
      `${r.shot.padEnd(4)} ${r.phase.padEnd(4)} ${String(r.fillRatio).padEnd(4)} ${String(r.particles).padEnd(4)} ` +
        `${String(r.shaft).padEnd(5)} ${r.disc.padEnd(11)} ${String(r.shadowLen17).padEnd(7)} ${r.shadowScreenDeg}`,
    );
  }
  console.log(
    `\ncakram key ${metrics.discs}; tanpa cakram ${noDiscShots.join(",")}; ` +
      `fill efektif maks ${metrics.maxEffectiveFillRatio}; fill malam maks ${metrics.maxNightFillRatio}; ` +
      `partikel min ${metrics.minParticles}; shaft nonzero min ${metrics.minNonzeroShaft}`,
  );
  console.log(
    `siluet gunung/perahu RMS ${metrics.silhouetteOverlayRms}; rasio gunung ${mountainRatio}:1; ` +
      `perahu ${boat.length}x${boat.beam}x${boat.depth}m; pondok kolong ${pondok.kolongM}m lantai ${pondok.floorTopM}m`,
  );
  console.log(
    `biaya statis: world ${totalLines} baris/${totalBytes} byte, Stage ${stageLines} baris, ` +
      `${meshTags} template mesh, ${instancedTags} template instancedMesh, ${pointsTags} template points; ` +
      `TreeCluster 8 batch; scatter 240 rumput + 40 semak + 44 batu`,
  );
  console.log(`self-test rig rusak ditolak: ${selfTestPass}/${broken.length}`);
  if (failures.length) {
    console.log(`\nGATE-WORLD FAIL (${failures.length}):`);
    for (const failure of failures) console.log("  -", failure);
  } else {
    console.log("GATE-WORLD PASS");
  }
}
process.exit(failures.length ? 1 : 0);
