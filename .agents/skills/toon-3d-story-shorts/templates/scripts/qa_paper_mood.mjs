#!/usr/bin/env node
/**
 * qa_paper_mood.mjs — static gate for a paper-world story's MOOD CURVE (config/paper_moods.json, src/core/paperMood.ts).
 * A scene opts in by giving shots a `mood`. Lesson L180.
 *
 *   [PAPER_MOOD_UNKNOWN]   a shot names a mood that is not in config/paper_moods.json
 *   [PAPER_MOOD_TIME]      a mood used at a time it does not allow (e.g. misteri_malam on a day shot)
 *   [PAPER_MOOD_MISSING]   some shots have a mood and some do not (all or none)
 *   [PAPER_MOOD_FLAT]      >= 4 shots and the energy range < 0.35 AND the valence range < 0.5: the story never changes key
 *   [PAPER_MOOD_NO_VALLEY] a triumphant peak (valence >= 0.6, energy >= 0.6) with no low (valence <= -0.2) anywhere before it:
 *                          a win that was never in doubt does not land
 *   [PAPER_MOOD_WHIPLASH]  adjacent shots jump > 1.2 valence AND > 0.55 energy at a plain cut (no dissolve/gunungan/card,
 *                          no mood_snap): the audience gets thrown, not moved
 *   [PAPER_MOOD_LEVEL]     a preset's sound.bed_db is not -30 + 12 x energy (+-1.5): calm moods must sit quieter than wild ones
 *                          (measured 2026-12-06: hand-set levels made grief louder than a storm, energy~loudness r 0.56)
 *   [PAPER_MOOD_SCHEMA]    config/paper_moods.json preset missing a field or a value outside its range
 *
 *   node scripts/qa_paper_mood.mjs <scene.json> [...]   exit 1 on findings
 *   node scripts/qa_paper_mood.mjs --self-test
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MOODS = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_moods.json"), "utf8"));
const SOFT = new Set(["dissolve", "dissolve_time", "gunungan", "card", "push_through", "wipe_object"]);

const RANGES = {
  energy: [0, 1], valence: [-1, 1], "key.mul": [0, 3], "key.az_deg": [-180, 180], "key.el_deg": [2, 89], "fill.mul": [0, 3],
  "back.intensity": [0, 6], "haze.density": [0, 1], "grade.exposure_mul": [0.6, 1.4], "grade.sat_mul": [0.2, 1.6], "grade.contrast": [0.7, 1.4],
  "grade.vignette": [0, 0.7], practical_mul: [0, 3], "motion.wind_mul": [0, 4], "motion.idle_mul": [0, 3], "motion.flicker_mul": [0, 4],
  "camera.speed_mul": [0.3, 2], "camera.shake": [0, 1], "sound.bed_db": [-40, -10],
};
const get = (o, k) => k.split(".").reduce((a, p) => (a == null ? undefined : a[p]), o);

export function checkPresets(file) {
  const out = [];
  for (const [id, m] of Object.entries(file.moods)) {
    for (const [k, [a, b]] of Object.entries(RANGES)) {
      const v = get(m, k);
      if (typeof v !== "number" || v < a || v > b) out.push({ code: "PAPER_MOOD_SCHEMA", where: `mood ${id}`, what: `${k} = ${v} (range ${a}..${b})`, fix: "fix config/paper_moods.json" });
    }
    const want = -30 + 12 * m.energy;
    if (typeof m.sound?.bed_db === "number" && Math.abs(m.sound.bed_db - want) > 1.5) out.push({ code: "PAPER_MOOD_LEVEL", where: `mood ${id}`, what: `bed_db ${m.sound.bed_db} vs ${want.toFixed(1)} from energy ${m.energy}`, fix: "set bed_db = -30 + 12 x energy" });
    if (!Array.isArray(m.time) || !m.time.length) out.push({ code: "PAPER_MOOD_SCHEMA", where: `mood ${id}`, what: "time list missing", fix: "time: [\"day\"|\"night\"]" });
    if (!Array.isArray(m.sound?.bed) || !m.sound.bed.length) out.push({ code: "PAPER_MOOD_SCHEMA", where: `mood ${id}`, what: "no sound bed", fix: "every mood needs a bed (silence reads as broken)" });
  }
  return out;
}

export function checkScene(scene, moods = MOODS.moods) {
  const out = [];
  const F = (code, where, what, fix) => out.push({ code, where, what, fix });
  const shots = scene.shots ?? [];
  const tagged = shots.filter((s) => s.mood);
  if (!tagged.length) return out;
  if (tagged.length !== shots.length) F("PAPER_MOOD_MISSING", "scene", `${shots.length - tagged.length} shot(s) without a mood`, "give every shot a mood (the curve must be continuous)");
  const rows = [];
  for (const s of tagged) {
    const m = moods[s.mood];
    if (!m) { F("PAPER_MOOD_UNKNOWN", `shot ${s.id}`, `mood "${s.mood}"`, `use one of ${Object.keys(moods).join(", ")}`); continue; }
    if (!m.time.includes(s.time)) F("PAPER_MOOD_TIME", `shot ${s.id}`, `mood ${s.mood} on a ${s.time} shot (allowed: ${m.time.join("|")})`, "pick a mood for that time or change the shot time");
    rows.push({ s, m });
  }
  if (rows.length >= 4) {
    const E = rows.map((r) => r.m.energy), V = rows.map((r) => r.m.valence);
    const er = Math.max(...E) - Math.min(...E), vr = Math.max(...V) - Math.min(...V);
    if (er < 0.35 && vr < 0.5) F("PAPER_MOOD_FLAT", "scene", `energy range ${er.toFixed(2)}, valence range ${vr.toFixed(2)}`, "the story needs a low and a high: add a danger/grief beat or a triumphant one");
  }
  rows.forEach((r, i) => {
    if (r.m.valence >= 0.6 && r.m.energy >= 0.6 && !rows.slice(0, i).some((p) => p.m.valence <= -0.2))
      F("PAPER_MOOD_NO_VALLEY", `shot ${r.s.id}`, `${r.s.mood} (valence ${r.m.valence}) with no low before it`, "put a danger, storm or grief beat before the win");
    if (i > 0) {
      const p = rows[i - 1];
      const dv = Math.abs(r.m.valence - p.m.valence), de = Math.abs(r.m.energy - p.m.energy);
      if (dv > 1.2 && de > 0.55 && !SOFT.has(r.s.transition) && !r.s.mood_snap)
        F("PAPER_MOOD_WHIPLASH", `shot ${p.s.id} -> ${r.s.id}`, `${p.s.mood} -> ${r.s.mood} (dv ${dv.toFixed(2)}, de ${de.toFixed(2)}) at a "${r.s.transition}"`, "soften with a dissolve/gunungan, add a bridging beat, or mark mood_snap: true if the shock is the point");
    }
  });
  return out;
}

function selfTest() {
  const base = () => ({ shots: [
    { id: 1, time: "day", transition: "none", mood: "tenang_pagi" }, { id: 2, time: "day", transition: "dissolve", mood: "badai" },
    { id: 3, time: "day", transition: "dissolve", mood: "duka" }, { id: 4, time: "night", transition: "gunungan", mood: "wayang" },
    { id: 5, time: "day", transition: "dissolve", mood: "heroik" }, { id: 6, time: "day", transition: "dissolve", mood: "kemenangan" },
  ] });
  const cases = [
    ["PAPER_MOOD_UNKNOWN", (s) => { s.shots[1].mood = "sedih_banget"; }],
    ["PAPER_MOOD_TIME", (s) => { s.shots[0].mood = "misteri_malam"; }],
    ["PAPER_MOOD_MISSING", (s) => { delete s.shots[2].mood; }],
    ["PAPER_MOOD_FLAT", (s) => { s.shots.forEach((x) => { x.mood = "hangat_kampung"; x.time = "day"; }); }],
    ["PAPER_MOOD_NO_VALLEY", (s) => { s.shots[1].mood = "hangat_kampung"; s.shots[2].mood = "hangat_kampung"; s.shots[3].mood = "magis"; }],
    ["PAPER_MOOD_WHIPLASH", (s) => { s.shots[2].mood = "duka"; s.shots[3].mood = "heroik"; s.shots[3].time = "day"; s.shots[3].transition = "cut"; }],
  ];
  let bad = 0;
  const clean = checkScene(base());
  if (clean.length) { bad++; console.log("FAIL clean scene has findings:", clean); } else console.log("ok   clean scene passes");
  for (const [code, mut] of cases) {
    const s = base(); mut(s);
    const f = checkScene(s);
    const ok = f.some((x) => x.code === code);
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${code}${ok ? "" : " not raised: " + JSON.stringify(f)}`);
  }
  const broken = JSON.parse(JSON.stringify(MOODS));
  broken.moods.duka.grade.contrast = 3;
  const ps = checkPresets(broken).some((x) => x.code === "PAPER_MOOD_SCHEMA");
  if (!ps) bad++;
  console.log(`${ps ? "ok  " : "FAIL"} PAPER_MOOD_SCHEMA`);
  const loud = JSON.parse(JSON.stringify(MOODS));
  loud.moods.duka.sound.bed_db = -15;
  const pl = checkPresets(loud).some((x) => x.code === "PAPER_MOOD_LEVEL");
  if (!pl) bad++;
  console.log(`${pl ? "ok  " : "FAIL"} PAPER_MOOD_LEVEL`);
  if (checkPresets(MOODS).length) { bad++; console.log("FAIL shipped presets have findings"); }
  console.log(bad ? `[PAPER MOOD SELF-TEST FAIL] ${bad}` : `[PAPER MOOD SELF-TEST PASS] ${cases.length + 3} cases`);
  return bad ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) process.exit(selfTest());
  const f = [...checkPresets(MOODS)];
  for (const p of args) f.push(...checkScene(JSON.parse(fs.readFileSync(p, "utf8"))).map((x) => ({ ...x, where: `${path.basename(p)} ${x.where}` })));
  for (const x of f) console.log(`[${x.code}] ${x.where}: ${x.what} — FIX: ${x.fix}`);
  console.log(f.length ? `[PAPER MOOD FAIL] ${f.length} finding(s)` : `[PAPER MOOD PASS] presets + ${args.length} scene(s)`);
  process.exit(f.length ? 1 : 0);
}
