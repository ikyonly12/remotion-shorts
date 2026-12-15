#!/usr/bin/env node
/**
 * paper_episode_cues.mjs — builder cue sheet EPISODE paper umum (studio + travel + tale).
 *
 * Episode lama dibuat ad-hoc: cue studio/travel tulisan tangan, cue tale dari runTaleCues
 * ditempel manual, score diperpanjang tangan — builder-nya tidak ter-commit, jadi rebuild
 * tidak bisa diulang. Script ini menutup lubang itu untuk dongeng APA PUN (id dari --tale,
 * tidak ada nama dongeng di logika):
 *
 *   (a) studio  pola manual episode lama (bed room-tone + chime, foley aksi studio:
 *               peta dibuka -> host melompat -> halaman dongeng -> pesawat dilipat ->
 *               diangkat), frame diskala proporsional ke --studio-frames. Bed studio
 *               sengaja BUKAN mood event: interior studio bukan mood paper mana pun, dan
 *               gate qa_paper_sound menuntut bed persis mood di tiap events.moods — jadi
 *               studio tanpa mood key (persis pola lama), bed-nya menutup frame
 *               0..studio (+6f overlap crossfade ke travel).
 *   (b) travel  jalur resmi yang sama dengan `qa_paper_journey.mjs --sound-cues`:
 *               runCues(planJourney(sheet).travelScene) dari travelProbe, offset
 *               +studio-frames. Bed travel mengikuti mood_keys sheet, jadi tidak ada
 *               lagi celah bed 306..464 seperti cues manual lama ([PAPER_SILENCE_GAP]).
 *   (c) tale    runTaleCues(tale) dari taleProbe (jalur qa_paper_tale.mjs --cues),
 *               offset +(studio+travel).
 *   (d) score   DIBANGUN ULANG utuh 0..frames via buildScoreSheet (src/core/paperScore.ts),
 *               bukan score tale digeser: cuts = aksen travel + aksen tale (ter-offset),
 *               anchors = studio + travel + tale, moods = travel + tale. Beat grid jadi
 *               jatuh di cut travel DAN tale ([PAPER_CUT_OFF_BEAT]), dan studio+travel
 *               tidak tanpa musik. Identitas score (tale/region/palette/theme/contour/
 *               mood/seed) diambil dari score tale agar palette region tidak berubah.
 *   events      semua key events travel+tale digabung ter-offset (popups/impacts/strikes/
 *               gunungan/dissolves/moods + key travel: inks/cut/skips/reveals/wind/world),
 *               generik: array angka digeser, objek ber-`frame` digeser rekursif.
 *
 * Verifikasi keras sebelum menulis (gagal = tidak ada file output):
 *   - --tale dikenal registry; fps travel == fps tale;
 *   - --travel-frames (bila diisi) == frames sheet travel resmi (offset salah = audio
 *     geser diam-diam terhadap gambar);
 *   - --frames (bila diisi) >= studio+travel+tale; lebih kecil = tale kepotong, ditolak.
 *     Lebih besar = ekor ditahan: bed terakhir tale diperpanjang sampai --frames + score
 *     menutup sampai sana, dengan peringatan di stderr;
 *   - issue dari runCues/runTaleCues (mis. place bed hilang) = gagal, bukan cue setengah;
 *   - SEMUA id cue ada di public/sfx/MANIFEST.json DAN config/paper_sound.json ids
 *     (mixer berhenti [PAPER_SFX_MISSING] / role bed tidak dikenal gate bila tidak).
 *
 * Usage:
 *   node scripts/paper_episode_cues.mjs --tale <id> --sheet <journey.json> \
 *     [--studio-frames 300] [--travel-frames 210] [--frames <total>] --out <cues.json>
 *   --frames/--travel-frames boleh kosong: travel dari sheet resmi, total =
 *   studio+travel+tale. Isi --frames dari plan final episode untuk mengunci tiga angka
 *   (plan frames == cues.frames == durasi mix) — lihat jebakan offset audio.
 *
 * Output format persis cues.json episode lama {version,fps,frames,cues,events,score,_doc}
 * agar scripts/paper_sound_mix.py + scripts/qa_paper_sound.py menerimanya apa adanya.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { installPaperCanvasStub, loadBundledPaperModule } from "./lib/paper_bundle.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXTERNAL = ["remotion", "@remotion/three", "@react-three/fiber", "react", "react/jsx-runtime"];

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const die = (msg) => { console.error(`[PAPER_EPISODE_CUES] ${msg}`); process.exit(1); };
const intArg = (k, def) => {
  const v = arg(k);
  if (v === null) return def;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 0) die(`${k} harus bilangan bulat >= 0, dapat "${v}"`);
  return n;
};

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log("Usage: node scripts/paper_episode_cues.mjs --tale <id> --sheet <journey.json> [--studio-frames 300] [--travel-frames N] [--frames N] --out <cues.json>");
  process.exit(0);
}
const taleId = arg("--tale") ?? die("--tale <id> wajib (id dongeng di registry tales)");
const sheetPath = arg("--sheet") ?? die("--sheet <journey.json> wajib (beat sheet journey episode)");
const outPath = arg("--out") ?? die("--out <cues.json> wajib");
const studioFrames = intArg("--studio-frames", 300);
const travelFramesArg = intArg("--travel-frames", null);
const framesArg = intArg("--frames", null);

let sheet;
try { sheet = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), sheetPath), "utf8")); }
catch (e) { die(`--sheet ${sheetPath} tidak terbaca sebagai JSON: ${e.message}`); }
const sheetDest = sheet?.travel?.to;
if (typeof sheetDest === "string" && sheetDest !== taleId)
  console.error(`[PAPER_EPISODE_CUES WARN] sheet travel.to="${sheetDest}" != --tale "${taleId}" — cue tale tidak akan cocok dengan gambar bila ini bukan disengaja`);

installPaperCanvasStub({ headlessGeom: true });
const taleMod = await loadBundledPaperModule("src/lab/paperworld/taleProbe.ts", { external: EXTERNAL });
const travelMod = await loadBundledPaperModule("src/lab/paperworld/travelProbe.ts", { external: EXTERNAL });
const scoreMod = await loadBundledPaperModule("src/core/paperScore.ts", { external: EXTERNAL });

if (!taleMod.TALES[taleId]) die(`tale "${taleId}" tidak dikenal — pilihan: ${Object.keys(taleMod.TALES).join(", ")}`);

// ---- (b) travel + (c) tale dari jalur resmi
let travel, tale;
try { travel = travelMod.runCues(travelMod.planJourney(sheet).travelScene); }
catch (e) { die(`sheet tidak bisa di-plan untuk sound cues: ${String(e.message || e).split("\n")[0]} — cek sheet dengan: node scripts/qa_paper_journey.mjs --scene ${sheetPath}`); }
try { tale = taleMod.runTaleCues(taleId); }
catch (e) { die(`runTaleCues("${taleId}") gagal: ${String(e.message || e).split("\n")[0]}`); }
for (const [where, issues] of [["travel", travel.issues], ["tale", tale.issues]])
  for (const i of issues) console.error(`[${i.code}] ${where}${i.frame != null ? ` f${i.frame}` : ""} ${i.msg}`);
if (travel.issues.length || tale.issues.length)
  die(`${travel.issues.length + tale.issues.length} issue dari jalur resmi di atas — perbaiki sumbernya dulu, cue episode tidak ditulis setengah jadi`);

const travelSheet = travel.sheet, taleSheet = tale.sheet;
if (travelSheet.fps !== taleSheet.fps) die(`fps travel ${travelSheet.fps} != fps tale ${taleSheet.fps}`);
const fps = taleSheet.fps;
const travelFrames = travelSheet.frames;
if (travelFramesArg !== null && travelFramesArg !== travelFrames)
  die(`--travel-frames ${travelFramesArg} != frames sheet travel resmi ${travelFrames} — offset tale akan geser dari gambar; samakan dengan plan episode (duration_s+land_s)*fps atau kosongkan argumennya`);
const taleStart = studioFrames + travelFrames;
const naturalFrames = taleStart + taleSheet.frames;
const frames = framesArg ?? naturalFrames;
if (frames < naturalFrames)
  die(`--frames ${frames} < studio ${studioFrames} + travel ${travelFrames} + tale ${taleSheet.frames} = ${naturalFrames} — tale akan kepotong; pakai total plan final episode`);
if (frames > naturalFrames)
  console.error(`[PAPER_EPISODE_CUES WARN] --frames ${frames} > ${naturalFrames}: ekor ${frames - naturalFrames}f ditahan (bed terakhir tale + score diperpanjang); pastikan plan episode memang sepanjang itu`);

// ---- (a) studio: sapaan hangat di ~68% pertama, lalu naik pesawat (boarding) dan
// lepas landas keluar jendela di ekornya (struktur studio episode-1: greet -> board ->
// launch). Foley sapaan diskala ke jendela sapaan; foley boarding/launch dijangkar
// fraksi studioFrames agar langkah/climb/kursi/flap/whoosh jatuh di aksinya, bukan
// diskala buta dari pola 300f lama (pesawat dilipat/diangkat = teleport, sudah diganti
// animasi naik pesawat yang terlihat).
function studioCues() {
  if (!studioFrames) return [];
  const greetEnd = Math.round(studioFrames * 0.685);
  const at = (f300) => Math.min(greetEnd - 1, Math.round((f300 / 300) * greetEnd));
  const frac = (u) => Math.min(studioFrames - 1, Math.round(u * studioFrames));
  const bed = (id, gain_db, why) => ({ id, frame: 0, end: Math.min(frames, studioFrames + 6), gain_db, pan: 0, room: "room", fade_s: 0.8, why });
  const foley = (id, f300, gain_db, why) => ({ id, frame: at(f300), gain_db, pan: 0, room: "open", vary: 0.06, why });
  const tail = (id, u, gain_db, why) => ({ id, frame: frac(u), gain_db, pan: 0, room: "open", vary: 0.06, why });
  return [
    bed("amb_room_tone", -2, "studio room tone"),
    bed("amb_bamboo_chime", -10, "studio bamboo chime pelan"),
    foley("paper_fold", 4, -8, "studio: peta dibuka"),
    foley("cardboard_tap", 14, -12, "studio: host melompat ke peta"),
    foley("paper_flap", 90, -14, "studio: kepak kecil host"),
    foley("page_turn", 130, -12, "studio: halaman dongeng"),
    foley("sting_kenong", 184, -10, "studio: lonceng follow"),
    // boarding: langkah ke pesawat, climb sayap, Bangau flap di samping, duduk di kursi
    tail("foot_soft", 0.695, -12, "studio boarding: langkah ke pesawat"),
    tail("foot_soft", 0.725, -12, "studio boarding: langkah naik sayap"),
    tail("paper_flap", 0.745, -13, "studio boarding: Bangau flap di samping pesawat"),
    tail("foot_soft", 0.765, -12, "studio boarding: langkah terakhir climb"),
    tail("cardboard_tap", 0.795, -13, "studio boarding: duduk di kursi pesawat"),
    tail("paper_rustle", 0.825, -13, "studio boarding: pesawat kertas berderit siap"),
    // launch: lepas landas, keluar jendela, masuk awan (sambung bed travel)
    tail("whoosh_soft", 0.855, -8, "studio launch: pesawat lepas landas"),
    tail("paper_flap", 0.895, -12, "studio launch: Bangau terbang di samping"),
    tail("whoosh_soft", 0.95, -9, "studio launch: keluar jendela masuk awan"),
  ];
}

// ---- offset generik cue + events
const offsetCue = (c, off) => ({
  ...c,
  frame: c.frame + off,
  ...(c.end != null ? { end: c.end + off } : {}),
  ...(c.gain_keys ? { gain_keys: c.gain_keys.map(([f, db]) => [f + off, db]) } : {}),
});
function offsetDeep(v, off) {
  if (Array.isArray(v)) return v.map((x) => (typeof x === "number" ? x + off : offsetDeep(x, off)));
  if (v && typeof v === "object") {
    const o = {};
    for (const [k, x] of Object.entries(v)) o[k] = k === "frame" && typeof x === "number" ? x + off : offsetDeep(x, off);
    return o;
  }
  return v;
}
function mergeEvents(parts) {
  const ev = { popups: [], impacts: [], strikes: [], gunungan: [], dissolves: [], moods: [] };
  for (const [events, off] of parts)
    for (const [k, v] of Object.entries(events ?? {})) {
      if (!Array.isArray(v)) { ev[k] = offsetDeep(v, off); continue; }
      ev[k] = [...(ev[k] ?? []), ...offsetDeep(v, off)];
    }
  for (const [k, v] of Object.entries(ev)) {
    if (!Array.isArray(v)) continue;
    if (v.every((x) => typeof x === "number")) v.sort((a, b) => a - b);
    else if (v.every((x) => x && typeof x.frame === "number")) v.sort((a, b) => a.frame - b.frame);
  }
  return ev;
}

const studio = studioCues();
const cues = [
  ...studio,
  ...travelSheet.cues.map((c) => offsetCue(c, studioFrames)),
  ...taleSheet.cues.map((c) => offsetCue(c, taleStart)),
];
// ekor ditahan (--frames > natural): bed yang berakhir persis di akhir tale diperpanjang
if (frames > naturalFrames)
  for (const c of cues) if (c.end === naturalFrames) c.end = frames;
cues.sort((a, b) => a.frame - b.frame);
const events = mergeEvents([[travelSheet.events, studioFrames], [taleSheet.events, taleStart]]);

// ---- (d) score utuh 0..frames; identitas dari score tale
const taleScore = taleSheet.score ?? die(`runTaleCues("${taleId}") tidak membawa score — buildPaperCues berubah?`);
const travelScore = travelSheet.score ?? { accents: [], anchors: [] };
const cuts = [
  ...travelScore.accents.map((a) => ({ frame: a.frame + studioFrames, kind: a.kind })),
  ...taleScore.accents.map((a) => ({ frame: a.frame + taleStart, kind: a.kind })),
];
const anchors = [
  ...(studioFrames ? [
    { frame: 0, i: 0.35, why: "studio intro" },
    { frame: Math.max(0, studioFrames - 1), i: 0.45, why: "studio intro ends" },
  ] : []),
  // anchor akhir travel dibuang: frame-nya = awal tale, intensitas hook tale tidak dirata-rata turun
  ...travelScore.anchors.filter((a) => a.frame < travelFrames).map((a) => ({ ...a, frame: a.frame + studioFrames })),
  ...taleScore.anchors.map((a) => ({ ...a, frame: a.frame + taleStart })),
];
const score = scoreMod.buildScoreSheet({
  fps, frames, seed: taleScore.seed, tale: taleId, region: taleScore.region,
  cuts, anchors, moods: events.moods,
});
// theme/contour/mood/palette = milik tale (buildScoreSheet memilih dari mood dominan episode;
// identitas musik dongeng tidak boleh berubah hanya karena studio+travel ikut dihitung)
for (const k of ["tale", "region", "palette", "seed", "mood", "contour", "theme", "region_reason"])
  if (taleScore[k] !== undefined) score[k] = taleScore[k];

// ---- verifikasi id cue: manifest (mixer) + palette config (role bed gate)
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "public/sfx/MANIFEST.json"), "utf8")).sounds;
const paletteIds = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_sound.json"), "utf8")).ids;
const missing = [...new Set(cues.map((c) => c.id))].filter((id) => !manifest[id] || !paletteIds[id]);
if (missing.length)
  die(`id cue tidak dikenal: ${missing.map((id) => `${id} (${!manifest[id] ? "tidak di public/sfx/MANIFEST.json" : "tidak di config/paper_sound.json ids"})`).join(", ")} — mixer/gate akan berhenti; perbaiki sumber cue-nya`);

const sheetOut = {
  version: 1, fps, frames, cues, events, score,
  _doc: `paper episode cues (scripts/paper_episode_cues.mjs): tale ${taleId}, studio 0..${studioFrames}f (pola manual, tanpa mood key) + travel ${studioFrames}..${taleStart}f (runCues sheet ${path.basename(sheetPath)}) + tale ${taleStart}..${naturalFrames}f (runTaleCues offset ${taleStart}f); score dibangun ulang 0..${frames}f (buildScoreSheet, identitas score tale); events travel+tale ter-offset.`,
};
const outAbs = path.resolve(process.cwd(), outPath);
fs.mkdirSync(path.dirname(outAbs), { recursive: true });
fs.writeFileSync(outAbs, JSON.stringify(sheetOut, null, 1) + "\n");
console.log(`[PAPER_EPISODE_CUES] ${outPath}: ${frames}f (${(frames / fps).toFixed(2)} s @${fps}fps) = studio ${studioFrames} + travel ${travelFrames} + tale ${taleSheet.frames}${frames > naturalFrames ? ` + ekor tahan ${frames - naturalFrames}` : ""}`);
console.log(`  cues ${cues.length} (studio ${studio.length} + travel ${travelSheet.cues.length} + tale ${taleSheet.cues.length}), moods ${events.moods.map((m) => `${m.mood}@${m.frame}`).join(" -> ")}`);
console.log(`  score ${score.palette} theme ${score.theme.length} nada, ${score.beats.length} beats, ${score.sections.length} sections 0..${(frames / fps).toFixed(2)}s, accents ${score.accents.length}`);
