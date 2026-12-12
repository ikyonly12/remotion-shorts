#!/usr/bin/env node
/**
 * Cast-gender gate (L123) — the face on screen, the voice model and the script must agree.
 *
 * Complaint (2026-12-05): a farmer who is a WOMAN in the script and has a female voice was DRAWN like a man
 * (caping + stout bean, no hair, nothing feminine) — viewers hear a woman from a man's body.
 *
 *   node scripts/qa_cast_gender.mjs <slug> [--report]
 *   node scripts/qa_cast_gender.mjs --self-test
 *
 * For every speaking (non-narrator) hero in voice/lines.json:
 *   [CAST_OUTFIT_UNRESOLVED]    world.ts never binds an `Outfit` const near the speaker id (cannot verify the look)
 *   [CAST_GENDER_UNDECLARED]    that Outfit has no `gender` (hero presets set it; inline outfits MUST)
 *   [CAST_GENDER_MISMATCH]      Outfit.gender != the voice model's gender (tts_engine.py ELEVENLABS_VOICES)
 *   [CAST_NAME_MISMATCH]        the speaker id says Bu/Ibu/Mbak/Neng... or Pak/Mas/Bang... but voice or outfit disagrees
 *   [CAST_FEMALE_FACIAL_HAIR]   a female Outfit with moustache/stubble
 *   [CAST_MALE_HIJAB]           a male Outfit wearing a hijab
 * The renderer (`toon.ts`) draws lashes / blush / lips / earrings / visible hair for `gender: "female"`, so a
 * hat or build can no longer make her read male. Episodes in config/gate_baselines.json are report-only.
 */
import fs from "node:fs";
import path from "node:path";

let REPORT = false;
let slug = null;

const FEMALE = ["bu_", "ibu_", "mbak_", "mbok_", "neng_", "nenek_", "teh_", "eyang_putri", "emak_", "ceu_", "kak_putri"];
const MALE = ["pak_", "bapak_", "mas_", "bang_", "kang_", "om_", "kakek_", "cak_", "eyang_kakung", "aa_"];
export const hintOf = (sp) => {
  const s = sp.toLowerCase();
  if (FEMALE.some((p) => s.startsWith(p))) return "female";
  if (MALE.some((p) => s.startsWith(p))) return "male";
  return null;
};

function balanced(txt, open, o = "{", c = "}") {
  let d = 0;
  for (let i = open; i < txt.length; i++) {
    if (txt[i] === o) d++;
    else if (txt[i] === c && --d === 0) return txt.slice(open, i + 1);
  }
  return null;
}

/** voice key -> gender from the ElevenLabs table in tts_engine.py (lines with {"id": ..., "gender": ...}). */
export function voiceGenders(root = ".") {
  const txt = fs.readFileSync(path.join(root, "scripts", "tts_engine.py"), "utf8");
  const out = {};
  for (const m of txt.matchAll(/"([a-z0-9_]+)":\s*\{"id":[^}]*?"gender":\s*"(female|male)"/g)) out[m[1]] = m[2];
  return out;
}

/** hero preset key -> gender from cast.ts */
export function presetGenders(root = ".") {
  const txt = fs.readFileSync(path.join(root, "src", "core", "cast.ts"), "utf8");
  const out = {};
  const start = txt.indexOf("HERO_OUTFIT_PRESETS");
  const re = /\n  ([a-z0-9_]+): \{\s*\n\s*role:[^\n]*\n\s*outfit: \{([^\n]*)\}/g;
  re.lastIndex = start;
  let m;
  while ((m = re.exec(txt))) {
    const g = m[2].match(/gender:\s*"(female|male)"/);
    out[m[1]] = g ? g[1] : null;
  }
  return out;
}

/** All `const NAME: Outfit = <expr>;` in world.ts -> { gender, facial, hijab, from } */
export function parseOutfits(worldTxt, presets) {
  const outfits = {};
  const re = /(?:^|\n)\s*(?:export\s+)?const\s+([A-Za-z_]\w*)\s*(?::\s*Outfit)?\s*=\s*/g;
  let m;
  while ((m = re.exec(worldTxt))) {
    const after = m.index + m[0].length;
    // only consts whose initialiser IS an outfit: a `{ ... jacket: ...}` object, `{ ...spread, ...}` or heroOutfitPreset(...)
    const head = worldTxt.slice(after, after + 400);
    const startsOutfit = /^\s*(heroOutfitPreset\s*\(|\{)/.test(head);
    if (!startsOutfit || !/heroOutfitPreset\s*\(|jacket\s*:/.test(head)) continue;
    let end = after, depth = 0;
    for (; end < worldTxt.length; end++) {
      const ch = worldTxt[end];
      if ("{([".includes(ch)) depth++;
      else if ("})]".includes(ch)) depth--;
      else if (ch === ";" && depth <= 0) break;
    }
    const expr = worldTxt.slice(after, end);
    const explicit = expr.match(/\bgender\s*:\s*["'](female|male)["']/);
    const preset = expr.match(/heroOutfitPreset\s*\(\s*["']([a-z0-9_]+)["']\s*\)/);
    outfits[m[1]] = {
      gender: explicit ? explicit[1] : preset ? presets[preset[1]] ?? null : null,
      from: explicit ? "inline gender" : preset ? `preset ${preset[1]}` : "inline (no gender)",
      facial: /\b(moustache|stubble)\s*:/.test(expr) && !/moustache:\s*undefined/.test(expr),
      hijab: /hat\s*:\s*["']hijab["']/.test(expr) || (preset && /hijab/.test(preset[1])),
    };
  }
  return outfits;
}

/** speaker id -> outfit const name (first declared Outfit identifier within 500 chars after the speaker literal). */
export function bindSpeakers(worldTxt, speakers, outfitNames) {
  const bound = {};
  for (const sp of speakers) {
    // Actor-builder call first: mk("hendra", x, z, OUTFIT_HENDRA, {...})
    // binds exactly. A bare speaker literal may be a staging SHOW list
    // whose 500-char window reaches ANOTHER actor's outfit (Ep2).
    const mkRe = new RegExp(`mk\\(\\s*["'\`]${sp}["'\`][^;]{0,200}?\\b(${outfitNames.join("|")})\\b`);
    const mkHit = worldTxt.match(mkRe);
    if (mkHit) { bound[sp] = mkHit[1]; continue; }
    const re = new RegExp(`["'\`]${sp}["'\`]`, "g");
    let m;
    while ((m = re.exec(worldTxt))) {
      const win = worldTxt.slice(m.index, m.index + 500);
      const hit = [...win.matchAll(/\b([A-Za-z_]\w*)\b/g)].map((x) => x[1]).find((id) => outfitNames.includes(id));
      if (hit) { bound[sp] = hit; break; }
    }
  }
  return bound;
}

export function audit({ lines, worldTxt, voices, presets }) {
  const problems = [];
  const speakers = [...new Set(lines.lines.filter((l) => l.speaker && !/^nar/.test(l.speaker)).map((l) => l.speaker))];
  const voiceOf = {};
  for (const l of lines.lines) {
    if (l.speaker && l.speaker !== "narrator" && !voiceOf[l.speaker]) voiceOf[l.speaker] = l.voice ?? lines.default_voice;
  }
  const outfits = parseOutfits(worldTxt, presets);
  const bound = bindSpeakers(worldTxt, speakers, Object.keys(outfits));
  const rows = [];
  for (const sp of speakers) {
    const vk = voiceOf[sp];
    const vg = voices[vk] ?? null;
    const hint = hintOf(sp);
    let ob = bound[sp] ? outfits[bound[sp]] : null;
    if (!ob) {
      // inline fallback: `speaker: "x", ... outfit: heroOutfitPreset("k")` / `{ gender: "female", ... }` next to the speaker id
      for (const m of worldTxt.matchAll(new RegExp(`["'\`]${sp}["'\`]`, "g"))) {
        const win = worldTxt.slice(m.index, m.index + 500);
        const pk = win.match(/heroOutfitPreset\s*\(\s*["']([a-z0-9_]+)["']\s*\)/);
        const gm = win.match(/gender\s*:\s*["'](female|male)["']/);
        if (pk || gm) {
          ob = { gender: gm ? gm[1] : presets[pk[1]] ?? null, from: gm ? "inline gender" : `preset ${pk[1]}`, facial: false, hijab: pk ? /hijab/.test(pk[1]) : false };
          bound[sp] = "(inline)";
          break;
        }
      }
    }
    rows.push({ speaker: sp, voice: vk, voiceGender: vg, outfit: bound[sp] ?? null, outfitGender: ob?.gender ?? null, hint });
    if (!ob) { problems.push(`[CAST_OUTFIT_UNRESOLVED] '${sp}': no \`const X: Outfit\` found next to "${sp}" in world.ts — bind the speaker to a named Outfit const (heroOutfitPreset(...) or an object with gender)`); continue; }
    if (!ob.gender) { problems.push(`[CAST_GENDER_UNDECLARED] '${sp}' (${bound[sp]}, ${ob.from}): Outfit has no gender — add gender: "${vg ?? hint ?? "female|male"}" (renders the matching face cues)`); }
    else if (vg && ob.gender !== vg) problems.push(`[CAST_GENDER_MISMATCH] '${sp}': Outfit ${bound[sp]} is ${ob.gender} but voice '${vk}' is ${vg} — a ${vg} voice needs a ${vg} body (change the Outfit gender/look or pick a ${ob.gender} voice)`);
    if (hint) {
      if (vg && hint !== vg) problems.push(`[CAST_NAME_MISMATCH] '${sp}' reads as ${hint} but voice '${vk}' is ${vg}`);
      if (ob.gender && hint !== ob.gender) problems.push(`[CAST_NAME_MISMATCH] '${sp}' reads as ${hint} but Outfit ${bound[sp]} is ${ob.gender}`);
    }
    if (ob.gender === "female" && ob.facial) problems.push(`[CAST_FEMALE_FACIAL_HAIR] '${sp}' (${bound[sp]}): female Outfit with moustache/stubble`);
    if (ob.gender === "male" && ob.hijab) problems.push(`[CAST_MALE_HIJAB] '${sp}' (${bound[sp]}): male Outfit with a hijab`);
  }
  return { problems, rows };
}

function baseline() {
  try { return new Set(JSON.parse(fs.readFileSync("config/gate_baselines.json", "utf8")).cast_gender.episodes); } catch { return new Set(); }
}

function run(slugName) {
  const dir = path.join("src", "series", slugName);
  const linesPath = path.join(dir, "voice", "lines.json");
  const worldPath = path.join(dir, "world.ts");
  if (!fs.existsSync(linesPath) || !fs.existsSync(worldPath)) {
    console.log(`[CAST_GENDER SKIP] ${slugName}: voice/lines.json or world.ts missing`);
    return;
  }
  const { problems, rows } = audit({
    lines: JSON.parse(fs.readFileSync(linesPath, "utf8")),
    worldTxt: fs.readFileSync(worldPath, "utf8"),
    voices: voiceGenders(),
    presets: presetGenders(),
  });
  const grand = baseline().has(slugName);
  for (const r of rows) console.log(`  ${r.speaker.padEnd(16)} voice ${String(r.voice).padEnd(14)}(${r.voiceGender ?? "?"})  outfit ${String(r.outfit).padEnd(18)}(${r.outfitGender ?? "?"})${r.hint ? `  id-hint ${r.hint}` : ""}`);
  const fail = problems.length > 0 && !grand && !REPORT;
  for (const p of problems) console.log(`${fail ? "  FAIL" : "  WARN"} ${p}`);
  console.log(`[CAST_GENDER ${fail ? "FAIL" : "PASS"}] ${slugName}: ${rows.length} speaking hero(es)${grand ? " (grandfathered, report-only)" : ""}${problems.length && !fail ? ` — ${problems.length} issue(s) reported` : ""}`);
  return fail ? 1 : 0;
}

function selfTest() {
  const voices = voiceGenders(), presets = presetGenders();
  const must = (c, m) => { if (!c) { console.error(`[CAST_GENDER SELF-TEST FAIL] ${m}`); process.exit(1); } };
  must(voices.id_male === "male" && voices.id_ibu_gosip === "female", "voice gender table not parsed");
  must(presets.mbok_darmi_caping === "female" && presets.pak_tua_botak_sarung === "male", "preset gender table not parsed");
  const lines = (arr, def = "id_male") => ({ default_voice: def, lines: arr });
  const world = (decl, call) => `${decl}\nmakeHero(${call});`;
  const t = (name, input, tag) => {
    const { problems } = audit({ ...input, voices, presets });
    if (tag === null) must(problems.length === 0, `${name}: expected clean, got ${problems.join(" | ")}`);
    else must(problems.some((p) => p.startsWith(`[${tag}]`)), `${name}: expected [${tag}], got ${problems.join(" | ") || "nothing"}`);
  };
  const L = (speaker, voice) => ({ speaker, voice, text: "x" });
  // the shipped defect: woman voice, preset says female -> fine; a man-looking outfit with a woman voice -> mismatch
  t("female preset + female voice", { lines: lines([L("bu_contoh", "id_ibu_gosip")]), worldTxt: world('const O: Outfit = heroOutfitPreset("mbok_darmi_caping");', '"bu_contoh", [0,0,0], O') }, null);
  t("male-looking outfit + female voice", { lines: lines([L("pak_tani", "id_ibu_gosip")]), worldTxt: world('const O: Outfit = heroOutfitPreset("pak_tua_botak_sarung");', '"pak_tani", [0,0,0], O') }, "CAST_GENDER_MISMATCH");
  t("inline outfit without gender", { lines: lines([L("warga", "id_ibu_gosip")]), worldTxt: world('const O: Outfit = { jacket: "#fff", pants: "#000", boots: "#000", hat: "caping" };', '"warga", [0,0,0], O') }, "CAST_GENDER_UNDECLARED");
  t("inline outfit with gender", { lines: lines([L("warga", "id_ibu_gosip")]), worldTxt: world('const O: Outfit = { gender: "female", jacket: "#fff", pants: "#000", boots: "#000", hat: "caping" };', '"warga", [0,0,0], O') }, null);
  t("id prefix vs voice", { lines: lines([L("bu_x", "id_bapak_tegas")]), worldTxt: world('const O: Outfit = { gender: "male", jacket: "#fff", pants: "#000", boots: "#000" };', '"bu_x", [0,0,0], O') }, "CAST_NAME_MISMATCH");
  t("female facial hair", { lines: lines([L("neng_x", "id_ibu_gosip")]), worldTxt: world('const O: Outfit = { gender: "female", moustache: "#222", jacket: "#fff", pants: "#000", boots: "#000" };', '"neng_x", [0,0,0], O') }, "CAST_FEMALE_FACIAL_HAIR");
  t("unbound speaker", { lines: lines([L("mbah_x", "id_sesepuh_jawa")]), worldTxt: "// nothing" }, "CAST_OUTFIT_UNRESOLVED");
  t("spread of preset keeps gender", { lines: lines([L("bu_rt", "id_ibu_sepuh")]), worldTxt: world('const O: Outfit = { ...heroOutfitPreset("bu_rt_kebaya_kuning"), pattern: "none" };', '"bu_rt", [0,0,0], O') }, null);
  console.log("[CAST_GENDER SELF-TEST PASS] 8 controls (mismatch, undeclared, id-prefix, facial hair, unbound, preset/spread/inline)");
}

export function runCli(args = process.argv.slice(2)) {
  REPORT = args.includes("--report");
  slug = args.find((a) => !a.startsWith("--"));
  if (args.includes("--self-test")) { selfTest(); return 0; }
  if (slug) return run(slug) ?? 0;
  console.error("usage: qa_cast_gender.mjs <slug> [--report] | --self-test");
  return 2;
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("qa_cast_gender.mjs")) {
  process.exit(runCli(process.argv.slice(2)));
}
