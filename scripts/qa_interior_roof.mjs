#!/usr/bin/env node
/* global console, process */
/**
 * qa_interior_roof — gate atap/plafon interior (2026-12-12, Builder E).
 *
 * Akar: Ep2 meteran-di-kamar-emak interior muka terbuka TANPA plafon/
 * atap sama sekali; kamera wide d6,4 fov44 ray tepi atas y4,98m di
 * dinding belakang 3,0m -> langit bocor di atas dapur. User: Ep2
 * TIDAK direvisi, kelas bug ini dilarang terulang Ep5-10. Satu-satunya
 * cek plafon lama = checklist stills manusia yang ter-waive bersama
 * proof frame; gate ini cek CODE + RAY KAMERA RIIL, fail-closed.
 * Spec: analisis-emosi-parts/atap-code-audio.md §2.3-2.4 + prototype
 * qa_interior_roof.prototype.mjs (self-test 7/7) yang diperluas di sini:
 * ray 3D tepi atas (tengah + 2 sudut) vs prisma footprint di atas
 * wallTopY, sampel cameraFor frame a/tengah/b tiap shot interior.
 *
 * Deklarasi WAJIB episode (breakdown.ts, atau story.ts):
 *   export const ROOF_DECLARATION = [{
 *     locationId: "posyandu_pagi",   // = id LOCATIONS; SEMUA lokasi wajib
 *     kind: "interior",              // interior|semi_exterior|exterior
 *     wallTopY: 3.0,
 *     footprint: { xMin, xMax, zMin, zMax },
 *     covers: [{ id: "plafon_posyandu", min: [x,y,z], max: [x,y,z] },
 *              { id: "atap_rumah", min: [...], max: [...] }],
 *     // covers = AABB plafon solid DAN/ATAU bounding box atap slope;
 *     // id wajib prefix nama mesh riil di world.ts.
 *     openFace: { side: "south", reason: "kamera muka terbuka; plafon tetap ada" },
 *     shotIds: [1, 2], // opsional; WAJIB bila interior bukan scene shot
 *   }];
 * Muka terbuka mengecualikan DINDING kamera, bukan plafon. Plafon saja
 * tidak cukup untuk wide jauh: ray lewat di atas tepi depan plafon =
 * [INTERIOR_SKY_LEAK] kecuali atap slope/awning covers menutupnya atau
 * kamera didekatkan. semi_exterior/exterior: langit luar sah, tapi
 * openFace.reason tetap wajib dan covers (bila ada) wajib mesh riil.
 *
 * Token: [ROOF_UNDECLARED] [ROOF_MESH_MISSING] [INTERIOR_SKY_LEAK]
 *        [ROOF_OPENFACE_NO_REASON] [ROOF_COVER_GAP]
 * Blocking: slug Ep5-10 + slug baru lain. Report-only terdaftar:
 * Season C 10 slug + Ep1-4 Rumah Emak (sudah terkirim; Ep2 alasan
 * user jangan revisi) — standalone gate tetap exit 1 jujur, preflight
 * yang menerapkan report-only (patch wiring di sync Builder E).
 *
 * Usage: node scripts/qa_interior_roof.mjs <slug> [--report-only]
 *        node scripts/qa_interior_roof.mjs --self-test
 * Exit 0 PASS, 1 FAIL, 3 SKIP hanya bila story.ts belum ada.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTs } from "./lib/load_ts.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const ROOF_REPORT_ONLY_SLUGS = new Map([
  // Season C terkirim (legacy, belum ada deklarasi roof).
  ...["adi-dituduh-maling", "tasbih-yang-buram", "tawaran-yang-menghina",
    "saksi-yang-dibungkam", "taruhan-yang-naik", "lampu-pos-ronda",
    "lembar-yang-robek", "bukti-yang-dirobek", "saksi-kecil-yang-bicara",
    "bukti-di-depan-warga"].map((s) => [s, "Season C legacy terkirim, deklarasi roof belum ada"]),
  // Rumah Emak Ep1-4 terkirim sebelum gate ini ada.
  ["kardus-pertama-di-teras", "Ep1 terkirim sebelum gate atap"],
  ["meteran-di-kamar-emak", "Ep2 terkirim; user 2026-12-12: atap hilang TIDAK direvisi, jangan ulangi"],
  ["amplop-di-meja-teras", "Ep3 terkirim sebelum gate atap"],
  ["telepon-bibi-malam-itu", "Ep4 terkirim sebelum gate atap"],
]);

const INTERIOR_ID = /(dapur|kamar|ruang|balai|posyandu|musala|musholla|warung_dalam|kelas|kantor)/i;
const KINDS = new Set(["interior", "semi_exterior", "exterior"]);

// --- vektor + ray-AABB -------------------------------------------------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };

/** Interval t ray vs AABB [min,max], atau null. t dalam meter (dir unit). */
export function rayAabb(origin, dir, min, max) {
  let t0 = -Infinity, t1 = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dir[i]) < 1e-9) {
      if (origin[i] < min[i] || origin[i] > max[i]) return null;
    } else {
      let ta = (min[i] - origin[i]) / dir[i];
      let tb = (max[i] - origin[i]) / dir[i];
      if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
      if (t0 > t1) return null;
    }
  }
  return [t0, t1];
}

/** 3 ray tepi atas frame (kiri/tengah/kanan), portrait 9:16, roll diabaikan. */
export function topRays(cam) {
  const f = norm(sub(cam.look, cam.pos));
  const right = norm(cross(f, [0, 1, 0]));
  const up = cross(right, f);
  const tanV = Math.tan(((cam.fov / 2) * Math.PI) / 180);
  const tanH = tanV * (9 / 16);
  return [-1, 0, 1].map((sx) => norm([
    f[0] + up[0] * tanV + right[0] * tanH * sx,
    f[1] + up[1] * tanV + right[1] * tanH * sx,
    f[2] + up[2] * tanV + right[2] * tanH * sx,
  ]));
}

/**
 * Bocor bila ray tepi atas masuk footprint ruangan di pita langit
 * wallTopY+0,05 .. wallTopY+1,2 (strip langit tepat di atas dinding,
 * kelas Ep2: wide masuk y~3,98 / medium y~3,1 di atas dinding 3,0)
 * menempuh >=0,25m di dalam prisma tanpa memotong AABB covers.
 * Ray yang masuk jauh di atas bubungan (y>wallTop+1,2) = langit
 * eksterior sah di atas atap; graze persis di y=wallTop = tepi
 * dinding, bukan strip langit. Mengembalikan bocor pertama / null.
 */
export function skyLeak(cam, loc) {
  const fp = loc.footprint;
  const prismMin = [fp.xMin, loc.wallTopY, fp.zMin];
  const prismMax = [fp.xMax, loc.wallTopY + 4, fp.zMax];
  const rays = topRays(cam);
  for (let i = 0; i < rays.length; i++) {
    const hit = rayAabb(cam.pos, rays[i], prismMin, prismMax);
    if (!hit || hit[1] <= 0.05) continue;
    const tIn = Math.max(0, hit[0]);
    const tExit = hit[1];
    if (tExit - tIn < 0.25) continue; // graze sudut, bukan strip langit
    const yIn = cam.pos[1] + rays[i][1] * tIn;
    if (yIn < loc.wallTopY + 0.05 || yIn > loc.wallTopY + 1.2) continue;
    const covered = (loc.covers ?? []).some((c) => {
      const ch = rayAabb(cam.pos, rays[i], c.min, c.max);
      return ch && ch[1] > 0 && ch[0] <= tExit + 1e-6;
    });
    if (!covered) return { ray: ["kiri", "tengah", "kanan"][i], yAtFootprint: yIn, tExit };
  }
  return null;
}

function coverFraction(loc) {
  const fp = loc.footprint, N = 24;
  let hit = 0;
  for (let ix = 0; ix < N; ix++) for (let iz = 0; iz < N; iz++) {
    const x = fp.xMin + ((ix + 0.5) / N) * (fp.xMax - fp.xMin);
    const z = fp.zMin + ((iz + 0.5) / N) * (fp.zMax - fp.zMin);
    if ((loc.covers ?? []).some((c) => x >= c.min[0] && x <= c.max[0] && z >= c.min[2] && z <= c.max[2])) hit++;
  }
  return hit / (N * N);
}

const isNum3 = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);

/**
 * Inti gate (murni, untuk self-test + episode riil).
 * locations: LOCATIONS breakdown; declaration: ROOF_DECLARATION;
 * meshNames: nama mesh world.ts; shots: SHOTS; cameraFor(shotId,frame).
 */
/** Footprint eksplisit lebih disukai; bila absen turunkan dari surface
 * lantai lokasi (lantai_x/interior_floor), terakhir union covers XZ. */
function deriveFootprint(src, d) {
  const surfaces = (src?.surfaces ?? []).filter((s) =>
    s.kind === "interior_floor" || /^lantai/.test(s.id ?? ""));
  const pool = surfaces.length ? surfaces : (d.covers ?? []).map((c) => ({
    xMin: c.min[0], xMax: c.max[0], zMin: c.min[2], zMax: c.max[2],
  }));
  if (!pool.length) return null;
  return {
    xMin: Math.min(...pool.map((s) => s.xMin)), xMax: Math.max(...pool.map((s) => s.xMax)),
    zMin: Math.min(...pool.map((s) => s.zMin)), zMax: Math.max(...pool.map((s) => s.zMax)),
  };
}

export function checkRoof({ locations = [], declaration, meshNames = [], shots = [], cameraFor }) {
  const fails = [];
  if (declaration && !Array.isArray(declaration)) declaration = [declaration];
  // Episode 1 lokasi: locationId boleh absen, diisi id lokasi tunggal.
  if (Array.isArray(declaration) && declaration.length === 1 && !declaration[0]?.locationId
    && locations.length === 1)
    declaration = [{ ...declaration[0], locationId: locations[0].id }];
  if (!Array.isArray(declaration) || declaration.length === 0) {
    return ["[ROOF_UNDECLARED] ROOF_DECLARATION tidak diekspor di breakdown.ts/story.ts — deklarasi roof{covers AABB, openFace+alasan} per lokasi WAJIB (muka terbuka bukan pengecualian plafon)"];
  }
  const byId = new Map(declaration.map((d) => [d?.locationId, d]));
  for (const loc of locations) {
    if (!byId.has(loc.id))
      fails.push(`[ROOF_UNDECLARED] lokasi ${loc.id} tidak ada di ROOF_DECLARATION — semua lokasi wajib terdeklarasi kind interior/semi_exterior/exterior`);
  }
  let checkedShots = 0;
  for (let d of declaration) {
    const id = d?.locationId ?? "(tanpa locationId)";
    if (!KINDS.has(d?.kind)) { fails.push(`[ROOF_UNDECLARED] ${id}: kind "${d?.kind}" tidak sah (interior|semi_exterior|exterior)`); continue; }
    const src = locations.find((l) => l.id === id);
    const looksInterior = src && (src.horizon?.biome === "indoor_enclosed"
      || (src.surfaces ?? []).some((s) => s.kind === "interior_floor")
      || INTERIOR_ID.test(src.id));
    if (looksInterior && d.kind !== "interior")
      fails.push(`[ROOF_UNDECLARED] ${id}: lokasi terbaca interior (biome/surface/id) tapi dideklarasikan ${d.kind} — downgrade kind bukan jalan keluar plafon`);
    if (!d.openFace?.reason || String(d.openFace.reason).trim().length < 8)
      fails.push(`[ROOF_OPENFACE_NO_REASON] ${id}: openFace.reason wajib tertulis (>=8 char) untuk semua kind`);
    const covers = d.covers ?? [];
    for (const c of covers) {
      if (!c?.id || !isNum3(c.min) || !isNum3(c.max) || c.min.some((v, i) => v >= c.max[i]))
        fails.push(`[ROOF_UNDECLARED] ${id}: covers ${c?.id ?? "?"} AABB tidak sah (min<max 3 angka)`);
      else if (!meshNames.some((n) => n.startsWith(c.id)))
        fails.push(`[ROOF_MESH_MISSING] ${id}: deklarasi covers "${c.id}" tidak ada mesh-nya di world.ts (id wajib prefix nama mesh riil)`);
    }
    if (d.kind !== "interior") continue;
    if (covers.length === 0) {
      fails.push(`[ROOF_UNDECLARED] ${id}: interior covers[] kosong — muka terbuka bukan pengecualian plafon/atap`);
      continue;
    }
    if (!d.footprint) d = { ...d, footprint: deriveFootprint(src, d) };
    if (!Number.isFinite(d.wallTopY) || !d.footprint
      || !["xMin", "xMax", "zMin", "zMax"].every((k) => Number.isFinite(d.footprint[k]))
      || d.footprint.xMin >= d.footprint.xMax || d.footprint.zMin >= d.footprint.zMax) {
      fails.push(`[ROOF_UNDECLARED] ${id}: interior wajib wallTopY + footprint {xMin<xMax,zMin<zMax} angka riil denah (atau surface lantai_* di breakdown untuk diturunkan)`);
      continue;
    }
    const frac = coverFraction(d);
    if (frac < 0.8)
      fails.push(`[ROOF_COVER_GAP] ${id}: union covers hanya menutup ${(frac * 100).toFixed(0)}% footprint (<80%) — plafon/atap tidak menutup ruangan`);
    // Ray-check kamera riil per shot interior.
    let targets = shots;
    if (Array.isArray(d.shotIds) && d.shotIds.length)
      targets = shots.filter((s) => d.shotIds.includes(s.id));
    else if (shots.some((s) => s.scene === id))
      targets = shots.filter((s) => s.scene === id);
    else {
      fails.push(`[ROOF_UNDECLARED] ${id}: interior bukan scene shot mana pun dan shotIds tidak dideklarasikan — ray-check tidak boleh 0 shot (tulis shotIds shot interior)`);
      continue;
    }
    if (typeof cameraFor !== "function") {
      fails.push(`[ROOF_UNDECLARED] ${id}: story.ts tidak ekspor cameraFor — ray kamera wide tidak bisa dicek, fail-closed`);
      continue;
    }
    for (const s of targets) {
      checkedShots++;
      for (const f of [s.a, Math.floor((s.a + s.b) / 2), Math.max(s.a, s.b - 1)]) {
        let cam;
        try { cam = cameraFor(s.id, f); } catch (e) {
          fails.push(`[INTERIOR_SKY_LEAK] ${id} shot ${s.id} f${f}: cameraFor error (${e.message}) — ray tidak terverifikasi`);
          break;
        }
        if (!cam?.pos || !cam?.look || !Number.isFinite(cam.fov)) {
          fails.push(`[INTERIOR_SKY_LEAK] ${id} shot ${s.id} f${f}: cameraFor tidak mengembalikan pos/look/fov`);
          break;
        }
        const leak = skyLeak(cam, d);
        if (leak) {
          fails.push(`[INTERIOR_SKY_LEAK] ${id} shot ${s.id} (${s.size ?? "?"}) f${f}: ray atas ${leak.ray} masuk footprint di y=${leak.yAtFootprint.toFixed(2)}m > wallTop ${d.wallTopY}m tanpa kena covers plafon/atap — langit bocor di atas dinding (deklarasikan atap slope/awning covers atau dekatkan/turunkan kamera)`);
          break; // satu temuan per shot cukup
        }
      }
    }
  }
  return { fails, checkedShots, checkedLocations: declaration.length };
}

export function checkEpisode(slug) {
  const dir = path.join(REPO_ROOT, "src/series", slug);
  const storyPath = path.join(dir, "story.ts");
  if (!fs.existsSync(storyPath)) return { slug, skip: "story.ts belum ada", fails: [], checkedShots: 0 };
  const story = loadTs(storyPath);
  let locations = [], declaration;
  const breakdownPath = path.join(dir, "breakdown.ts");
  if (fs.existsSync(breakdownPath)) {
    const bd = loadTs(breakdownPath);
    locations = bd.LOCATIONS ?? bd.BREAKDOWN?.locations ?? [];
    declaration = bd.ROOF_DECLARATION;
  }
  declaration ??= story.ROOF_DECLARATION;
  const worldPath = path.join(dir, "world.ts");
  const worldText = fs.existsSync(worldPath) ? fs.readFileSync(worldPath, "utf8") : "";
  const meshNames = [...worldText.matchAll(/"([A-Za-z0-9_]+)"/g)].map((m) => m[1]);
  const cameraFor = ["cameraFor", "cameraAt", "cameraForShot", "camAt"]
    .map((n) => story[n]).find((fn) => typeof fn === "function");
  const res = checkRoof({
    locations, declaration, meshNames,
    shots: story.SHOTS ?? [], cameraFor,
  });
  // checkRoof mengembalikan array polos hanya untuk ROOF_UNDECLARED total.
  if (Array.isArray(res)) return { slug, fails: res, checkedShots: 0, checkedLocations: 0 };
  return { slug, ...res };
}

// --- self-test: replay kelas bug Ep2 + kasus benar ----------------------
export function runSelfTest() {
  const wide = { pos: [-2.2, 1.55, 5.15], look: [-2.2, 1.3, -1.25], fov: 44 };
  const mcu = { pos: [-3.3, 1.5, -0.32], look: [-3.3, 1.25, -3.32], fov: 44 };
  const shots = [
    { id: 1, a: 0, b: 90, scene: "dapur_pagi", size: "wide" },
    { id: 4, a: 90, b: 180, scene: "dapur_pagi", size: "mcu" },
  ];
  const camFor = (id) => (id === 1 ? wide : mcu);
  const locs = [{ id: "dapur_pagi", horizon: { biome: "indoor_enclosed" }, surfaces: [{ kind: "interior_floor" }] }];
  const fp = { xMin: -4.2, xMax: 0.2, zMin: -4.4, zMax: -1.6 };
  const plafon = { id: "plafon_dapur", min: [-4.2, 3.0, -4.4], max: [0.2, 3.12, -1.6] };
  const atap = { id: "atap_rumah", min: [-4.6, 3.05, -4.8], max: [0.6, 4.7, -1.2] };
  const decl = (over) => [{
    locationId: "dapur_pagi", kind: "interior", wallTopY: 3.0, footprint: fp,
    covers: [plafon, atap],
    openFace: { side: "south", reason: "kamera muka terbuka, plafon+atap tetap ada" },
    ...over,
  }];
  const run = (declaration, meshNames = ["plafon_dapur_0", "atap_rumah"], locations = locs) =>
    checkRoof({ locations, declaration, meshNames, shots, cameraFor: camFor });
  const failsOf = (r) => (Array.isArray(r) ? r : r.fails);
  const cases = [
    ["Ep2 riil: interior nol deklarasi FAIL ROOF_UNDECLARED",
      failsOf(run(undefined)).some((f) => f.includes("ROOF_UNDECLARED"))],
    ["Ep2 covers[] kosong FAIL (muka terbuka bukan pengecualian)",
      failsOf(run(decl({ covers: [] }))).some((f) => f.includes("ROOF_UNDECLARED"))],
    ["deklarasi tanpa mesh FAIL ROOF_MESH_MISSING",
      failsOf(run(decl({}), [])).some((f) => f.includes("ROOF_MESH_MISSING"))],
    ["wide Ep2 tanpa covers bocor FAIL INTERIOR_SKY_LEAK",
      failsOf(run(decl({ covers: [{ id: "plafon_dapur", min: [-4.2, 3.0, -4.4], max: [-3.9, 3.12, -4.1] }] })))
        .some((f) => f.includes("INTERIOR_SKY_LEAK") || f.includes("ROOF_COVER_GAP"))],
    ["plafon saja + wide jauh tetap bocor di atas tepi plafon FAIL SKY_LEAK",
      failsOf(run(decl({ covers: [plafon] }))).some((f) => f.includes("INTERIOR_SKY_LEAK"))],
    ["plafon+atap slope covers + wide PASS (ray kena atap)",
      failsOf(run(decl({}))).length === 0],
    ["mcu saja plafon PASS (ray kena dinding/plafon)",
      failsOf(checkRoof({ locations: locs, declaration: decl({ covers: [plafon], shotIds: [4] }),
        meshNames: ["plafon_dapur"], shots, cameraFor: camFor })).length === 0],
    ["openFace tanpa alasan FAIL ROOF_OPENFACE_NO_REASON",
      failsOf(run(decl({ openFace: { side: "south" } }))).some((f) => f.includes("ROOF_OPENFACE_NO_REASON"))],
    ["covers separuh footprint FAIL ROOF_COVER_GAP",
      failsOf(run(decl({ covers: [{ id: "plafon_dapur", min: [-4.2, 3.0, -4.4], max: [-2.0, 3.12, -1.6] }] })))
        .some((f) => f.includes("ROOF_COVER_GAP"))],
    ["interior didowngrade semi_exterior FAIL",
      failsOf(run(decl({ kind: "semi_exterior" }))).some((f) => f.includes("ROOF_UNDECLARED"))],
    ["lokasi tidak terdeklarasi FAIL",
      failsOf(run(decl({}), ["plafon_dapur", "atap_rumah"],
        [...locs, { id: "teras_depan", horizon: { biome: "forest_valley" }, surfaces: [] }]))
        .some((f) => f.includes("teras_depan"))],
    ["teras semi_exterior beralasan + atap teras PASS",
      failsOf(checkRoof({
        locations: [{ id: "teras", horizon: { biome: "forest_valley" }, surfaces: [] }],
        declaration: [{ locationId: "teras", kind: "semi_exterior", wallTopY: 3.0,
          footprint: { xMin: -3.5, xMax: 3.5, zMin: 1.2, zMax: 3.3 },
          covers: [{ id: "atap_teras", min: [-3.5, 2.5, 1.2], max: [3.5, 3.2, 3.3] }],
          openFace: { side: "south", reason: "teras terbuka, langit sah di luar atap teras" } }],
        meshNames: ["atap_teras"], shots, cameraFor: camFor })).length === 0],
    ["halaman exterior covers[] + alasan PASS",
      failsOf(checkRoof({
        locations: [{ id: "halaman_nisfu_syaban", horizon: { biome: "forest_valley" }, surfaces: [] }],
        declaration: [{ locationId: "halaman_nisfu_syaban", kind: "exterior", covers: [],
          openFace: { side: "all", reason: "halaman terbuka malam, langit sah, atap rumah di latar" } }],
        meshNames: [], shots, cameraFor: camFor })).length === 0],
    ["interior bukan scene + tanpa shotIds FAIL (ray 0 shot dilarang)",
      failsOf(checkRoof({ locations: [], declaration: decl({ locationId: "dapur_dalam" }),
        meshNames: ["plafon_dapur", "atap_rumah"], shots, cameraFor: camFor }))
        .some((f) => f.includes("shotIds"))],
  ];
  let bad = 0;
  for (const [name, ok] of cases) { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) bad++; }
  console.log(`[ROOF SELF-TEST] ${cases.length - bad}/${cases.length} benar`);
  return bad ? 1 : 0;
}

export async function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return runSelfTest();
  const slug = argv.find((a) => !a.startsWith("--"));
  if (!slug) { console.error("Usage: node scripts/qa_interior_roof.mjs <slug> [--report-only] | --self-test"); return 2; }
  const res = checkEpisode(slug);
  if (res.skip) { console.log(`[ROOF SKIP] ${slug}: ${res.skip} — 0 shot diperiksa, bukan PASS`); return 3; }
  for (const f of res.fails) console.log(`FAIL ${f}`);
  const reg = ROOF_REPORT_ONLY_SLUGS.get(slug);
  console.log(`[ROOF] ${slug}: ${res.checkedLocations} lokasi, ${res.checkedShots} shot interior ray-checked, ${res.fails.length} pelanggaran`
    + (reg ? ` [REPORT-ONLY-REGISTERED: ${reg}]` : " [blocking]"));
  if (res.fails.length && argv.includes("--report-only")) {
    console.log(`[REPORT-ONLY] ${slug}: raw FAIL dicatat, tidak memblokir (bukan PASS)`);
    return 0;
  }
  return res.fails.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli().then((code) => process.exit(code));
}
