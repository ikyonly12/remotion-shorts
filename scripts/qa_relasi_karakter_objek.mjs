#!/usr/bin/env node
/**
 * qa_relasi_karakter_objek — kontrak relasi karakter-objek (2026-12-12).
 * Perintah user: NOL tembus/bertumpuk kasur/kursi/tikar/meja/prop, cek
 * angka DALAM-DALAM di code SEBELUM render.
 *
 * Episode WAJIB mengekspor di story.ts:
 *   export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [...]
 * (type + validator: src/core/relasiKarakterObjek.ts; world bersama +
 * collider builder: src/core/rumahEmakWorld.ts). Deklarasi hilang =
 * [RELASI_MISSING] FAIL fail-closed untuk episode baru (bukan SKIP).
 * Legacy Season C: report-only di preflight (deklarasi tidak ada).
 *
 * Usage: node scripts/qa_relasi_karakter_objek.mjs <slug> | --self-test
 * Exit 0 PASS, 1 FAIL, 3 SKIP hanya bila episode belum punya story.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTs } from "./lib/load_ts.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { validateRelasiScene } = loadTs(path.join(REPO_ROOT, "src/core/relasiKarakterObjek.ts"));

export function checkScenes(scenes) {
  const violations = [];
  if (!Array.isArray(scenes) || scenes.length === 0)
    return ["[RELASI_MISSING] RELASI_KARAKTER_OBJEK kosong/tidak diekspor di story.ts — deklarasi relasi seatY/groundY/grip/support per shot WAJIB"];
  for (const scene of scenes) {
    for (const v of validateRelasiScene(scene)) violations.push(`${scene.slug}: ${v}`);
    if (!scene.actors?.length) violations.push(`${scene.slug}: [RELASI_MISSING] scene tanpa aktor terdeklarasi`);
  }
  return violations;
}

export async function checkEpisode(slug) {
  const storyPath = path.join(REPO_ROOT, "src/series", slug, "story.ts");
  if (!fs.existsSync(storyPath)) return { slug, checked: 0, violations: [], skip: "story.ts belum ada" };
  const mod = loadTs(storyPath);
  let scenes = mod.RELASI_KARAKTER_OBJEK;
  if (!scenes) { // builder boleh menaruh deklarasi di relations.ts
    const relPath = path.join(REPO_ROOT, "src/series", slug, "relations.ts");
    if (fs.existsSync(relPath)) scenes = loadTs(relPath).RELASI_KARAKTER_OBJEK;
  }
  const violations = checkScenes(scenes);
  return { slug, checked: Array.isArray(scenes) ? scenes.length : 0, violations };
}

// Fixture replay: kasus tembus LAMA harus FAIL, kasus benar PASS.
const base = (over) => ({
  slug: "fixture", groundY: 0, actingDisc: { x: 0, z: 2.2, r: 1.0 },
  colliders: [], actors: [], ...over,
});
const kursi = { id: "kursi_emak", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36, min: [-0.36, 0, 1.81], max: [0.36, 0.95, 2.31] };
const tikar = { id: "tikar", kind: "tikar", topY: 0.02, thicknessM: 0.02, min: [-1.2, 0, 3.1], max: [1.2, 0.02, 4.9] };
const kasur = { id: "kasur_emak", kind: "kasur", topY: 0.35, pillowTopY: 0.47, axisDeg: 0, min: [0.8, 0, -3.875], max: [2.8, 0.35, -2.925] };
const meja = { id: "meja_teras", kind: "meja", topY: 0.68, min: [0.7, 0, 2.0], max: [1.7, 0.68, 2.6] };

export function runSelfTest() {
  const cases = [
    // --- FAIL: bug lama ---
    ["Ep6 lesehan di bangku 0.32 (tenggelam)", base({
      colliders: [{ id: "bangku", kind: "bangku", topY: 0.32, min: [-0.8, 0, 2.0], max: [0.8, 0.32, 2.35] }],
      discExemptIds: ["bangku"],
      actors: [{ id: "kang_udin", mode: "sit", x: 0, z: 2.2, actorY: 0, groundY: 0, supportId: "bangku" }],
    }), true],
    ["Emak mode sit di kursi 0.45 (bukan sit_chair)", base({
      colliders: [kursi], discExemptIds: ["kursi_emak"],
      actors: [{ id: "emak", mode: "sit", x: 0, z: 2.15, actorY: 0, groundY: 0, supportId: "kursi_emak" }],
    }), true],
    ["sit_chair tapi actorY di seat (kaki melayang 0.45)", base({
      colliders: [kursi], discExemptIds: ["kursi_emak"],
      actors: [{ id: "emak", mode: "sit_chair", x: 0, z: 2.15, actorY: 0.45, groundY: 0, supportId: "kursi_emak" }],
    }), true],
    ["sandaran kursi 0.02 dari sumbu (tiang sandaran Ep6)", base({
      colliders: [{ ...kursi, backDistM: 0.02 }], discExemptIds: ["kursi_emak"],
      actors: [{ id: "emak", mode: "sit_chair", x: 0, z: 2.15, actorY: 0, groundY: 0, supportId: "kursi_emak" }],
    }), true],
    ["lesehan actorY=lantai di atas tikar (tenggelam tebal tikar)", base({
      colliders: [tikar],
      actors: [{ id: "laras", mode: "sit", x: 0, z: 4.0, actorY: 0, groundY: 0, supportId: "tikar" }],
    }), true],
    ["berbaring actorY=lantai di kasur 0.35 (badan di dalam kasur)", base({
      colliders: [kasur], discExemptIds: ["kasur_emak"], actingDisc: { x: 1.8, z: -2.0, r: 1.0 },
      actors: [{ id: "emak", mode: "sleep_lying", x: 1.8, z: -3.4, actorY: 0, groundY: 0, supportId: "kasur_emak", camera: { x: 1.8, z: 0 } }],
    }), true],
    ["amplop melayang 0.10 di atas meja", base({
      colliders: [meja], discExemptIds: ["meja_teras"],
      supportedProps: [{ id: "amplop", kind: "amplop", x: 1.2, z: 2.3, bottomY: 0.78, supportId: "meja_teras", halfW: 0.11, halfD: 0.05 }],
    }), true],
    ["mesin jahit separuh keluar meja", base({
      colliders: [{ ...meja, id: "meja_jahit", topY: 0.75 }], discExemptIds: ["meja_jahit"],
      supportedProps: [{ id: "mesin_jahit", kind: "mesin_jahit", x: 1.65, z: 2.3, bottomY: 0.75, supportId: "meja_jahit", halfW: 0.21, halfD: 0.1 }],
    }), true],
    ["tongkat grip3d (prop 3D melayang)", base({
      actors: [{ id: "emak", mode: "stand", x: 0, z: 2.2, actorY: 0, groundY: 0, held: { kind: "tongkat", grip: "grip3d" } }],
    }), true],
    ["tiang 0.02m dari sumbu wajah (Ep6)", base({
      colliders: [{ id: "tiang", kind: "tiang", min: [0.0, 0, 2.18], max: [0.12, 2.6, 2.3] }],
      actors: [{ id: "adi", mode: "stand", x: 0, z: 2.2, actorY: 0, groundY: 0, camera: { x: 0, z: 6 } }],
    }), true],
    ["kardus di tengah acting disc / depan Emak", base({
      colliders: [{ id: "kardus1", kind: "kardus", topY: 0.45, min: [-0.27, 0, 2.6], max: [0.28, 0.45, 3.15] }],
      actors: [{ id: "emak", mode: "stand", x: 0, z: 2.2, actorY: 0, groundY: 0 }],
    }), true],
    ["aktor tenggelam groundY beda scene", base({
      actors: [{ id: "laras", mode: "stand", x: 0, z: 2.2, actorY: -0.12, groundY: -0.12 }],
    }), true],
    ["dinding solid menutup pintu (Ep10)", base({
      colliders: [{ id: "dinding_depan", kind: "dinding", min: [-3, 0, 1.32], max: [3, 3, 1.48] }],
      openings: [{ id: "pintu", kind: "pintu", min: [-1.35, 0, 1.32], max: [-0.45, 2.1, 1.48] }],
    }), true],
    ["dua aktor 0.30m (bertumpuk)", base({
      actors: [
        { id: "laras", mode: "stand", x: 0, z: 2.2, actorY: 0, groundY: 0 },
        { id: "hendra", mode: "stand", x: 0.3, z: 2.2, actorY: 0, groundY: 0 },
      ],
    }), true],
    ["deklarasi hilang = fail-closed", null, true],
    // --- PASS: staging benar season Rumah Emak ---
    ["Emak sit_chair kursi teras 0.45 + mukena custom2d", base({
      colliders: [kursi], discExemptIds: ["kursi_emak"],
      actors: [{ id: "emak", mode: "sit_chair", x: 0, z: 2.15, actorY: 0, groundY: 0, supportId: "kursi_emak", held: { kind: "mukena", grip: "custom2d" }, camera: { x: 0, z: 6 } }],
    }), false],
    ["lesehan tikar actorY=tikarTop 0.02", base({
      colliders: [tikar], actingDisc: { x: 0, z: 4.0, r: 1.0 },
      actors: [
        { id: "laras", mode: "sit", x: -0.45, z: 4.0, actorY: 0.02, groundY: 0.02, supportId: "tikar" },
        { id: "hendra", mode: "sit", x: 0.45, z: 4.0, actorY: 0.02, groundY: 0.02, supportId: "tikar" },
      ],
    }), false],
    ["berbaring kasur actorY=0.35 bantal 0.47 kamera tegak lurus", base({
      colliders: [kasur], discExemptIds: ["kasur_emak"], actingDisc: { x: 1.8, z: -2.0, r: 1.0 },
      actors: [{ id: "emak", mode: "sleep_lying", x: 1.8, z: -3.4, actorY: 0.35, groundY: 0, supportId: "kasur_emak", camera: { x: 1.8, z: 0 } }],
    }), false],
    ["amplop persis di meja 0.68 + Laras kontak tangan 0.40", base({
      colliders: [meja], discExemptIds: ["meja_teras"],
      actors: [{ id: "laras", mode: "stand", x: 1.2, z: 3.0, actorY: 0, groundY: 0, mejaId: "meja_teras", mejaEdgeDistM: 0.4 }],
      supportedProps: [{ id: "amplop", kind: "amplop", x: 1.2, z: 2.3, bottomY: 0.68, supportId: "meja_teras", halfW: 0.11, halfD: 0.05 }],
    }), false],
    ["Ep1 dingklik: sit kursi rendah seat0.56 sole dingklik 0.478 scale0.85", base({
      groundY: 0.18, actingDisc: { x: 0, z: -0.8, r: 1.0 },
      colliders: [{ id: "kursi_emak", kind: "kursi", topY: 0.56, backDistM: 0.36, min: [-1.32, 0.18, -1.9], max: [-0.78, 1.15, -1.36] }],
      discExemptIds: ["kursi_emak"],
      actors: [{ id: "emak", mode: "sit", x: -1.05, z: -1.54, actorY: 0.478, groundY: 0.18, scale: 0.85, supportId: "kursi_emak", footrestTopY: 0.478, held: { kind: "mukena", grip: "custom2d" } }],
    }), false],
    ["kardus stack tepi set + tiang tepi frame + pintu slab-cells", base({
      colliders: [
        { id: "kardus1", kind: "kardus", topY: 0.45, min: [2.37, 0, 2.0], max: [2.92, 0.45, 2.55] },
        { id: "kardus2", kind: "kardus", topY: 0.9, min: [2.37, 0.45, 2.0], max: [2.92, 0.9, 2.55] },
        { id: "tiang_teras", kind: "tiang", min: [3.04, 0, 2.94], max: [3.16, 2.6, 3.06] },
        { id: "dinding_kiri", kind: "dinding", min: [-3.4, 0, 1.32], max: [-1.35, 3, 1.48] },
        { id: "dinding_atas_pintu", kind: "dinding", min: [-1.35, 2.1, 1.32], max: [-0.45, 3, 1.48] },
      ],
      openings: [{ id: "pintu", kind: "pintu", min: [-1.35, 0, 1.32], max: [-0.45, 2.1, 1.48] }],
      actors: [{ id: "emak", mode: "stand", x: 0, z: 2.2, actorY: 0, groundY: 0, held: { kind: "tongkat", grip: "custom2d", tipToSole: true }, camera: { x: 0, z: 6 } }],
    }), false],
  ];
  let bad = 0;
  for (const [name, scene, expectFail] of cases) {
    const violations = scene === null ? checkScenes(undefined) : validateRelasiScene(scene);
    const ok = expectFail ? violations.length > 0 : violations.length === 0;
    if (!ok) bad++;
    console.log(`${ok ? "OK  " : "BAD "} ${expectFail ? "FAIL" : "PASS"} ${name}${violations.length ? ` -> ${violations[0]}` : ""}`);
  }
  console.log(`[RELASI SELF-TEST] ${cases.length - bad}/${cases.length} benar`);
  return bad === 0 ? 0 : 1;
}

export async function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return runSelfTest();
  const slug = argv.find((a) => !a.startsWith("--"));
  if (!slug) { console.error("Usage: node scripts/qa_relasi_karakter_objek.mjs <slug> | --self-test"); return 2; }
  const res = await checkEpisode(slug);
  if (res.skip) { console.log(`[RELASI SKIP] ${slug}: ${res.skip} — 0 scene diperiksa, bukan PASS`); return 3; }
  for (const v of res.violations) console.log(`FAIL ${v}`);
  console.log(`[RELASI] ${slug}: ${res.checked} scene diperiksa, ${res.violations.length} pelanggaran`);
  return res.violations.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli().then((code) => process.exit(code));
}
