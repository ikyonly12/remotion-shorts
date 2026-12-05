// `node studio.mjs narrator [show]`            who narrates each arc, how it will speak
// `node studio.mjs narrator assign [--arc <id>] [--force]`   pick the narrator by the lead's gender (writes arc.json)
// `node studio.mjs narrator verify`            ask ElevenLabs whether every pool voice really has the gender we say (read-only)
import path from "node:path";
import { P } from "../lib/paths.mjs";
import { parseArgs } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { writeJson } from "../lib/json.mjs";
import { arcs, loadArc, loadVoice, loadBible } from "../lib/content.mjs";
import { loadPool, loadDelivery, pickNarrator, narratorOf, leadGender, deliveryFor, GENRES } from "../lib/narrators.mjs";
import { apiKey } from "./voice.mjs";

export async function narrator(argv) {
  const [sub = "show", ...rest] = argv;
  const a = parseArgs(rest, ["force"]);
  if (sub === "show") return show();
  if (sub === "assign") return assign(a);
  if (sub === "verify") return verify();
  die("NARRATOR_SUB", `unknown subcommand "${sub}"`, "narrator show | assign [--arc <id>] [--force] | verify");
}

function show() {
  const d = loadDelivery();
  for (const arc of arcs().filter((x) => x.status !== "draft")) {
    const n = narratorOf(arc);
    console.log(`${arc.id.padEnd(20)} lead ${arc.lead} (${leadGender(arc) ?? "?"}) · genre ${arc.genre ?? "—"} · narrator ${n ? `${n.id} (${n.gender}${n.native ? ", native" : ", non-native accent"})` : "NOT ASSIGNED"}`);
    if (GENRES.includes(arc.genre)) {
      for (const [emo, label] of [["sad", "sedih"], ["calm", "tenang"], ["happy", "senang"], ["excited", "heboh"]]) {
        const x = deliveryFor(arc.genre, emo);
        console.log(`    ${label.padEnd(7)} speed ${x.speed}  stability ${x.stability}  style ${x.style}   (${x.profile})`);
      }
    }
  }
  console.log(`\nprofiles: ${Object.entries(d.profiles).map(([k, v]) => `${k} = ${v.feel}`).join(" · ")}`);
  return true;
}

function assign(a) {
  const targets = typeof a.arc === "string" ? [loadArc(a.arc)].filter(Boolean) : arcs().filter((x) => x.status !== "draft");
  if (!targets.length) die("NARRATOR_NO_ARC", `no arc "${a.arc ?? ""}"`, "node studio.mjs status");
  for (const arc of targets) {
    if (!GENRES.includes(arc.genre)) die("NARRATOR_GENRE", `${arc.id}: genre "${arc.genre ?? ""}" is not one of ${GENRES.join(", ")}`, "set \"genre\" in arc.json first: haru (sad/touching), hangat, lucu, konyol, tegang");
    const cur = narratorOf(arc);
    if (cur && cur.gender === leadGender(arc) && !a.force) { console.log(`= ${arc.id}: keeps ${cur.id}`); continue; }
    const pick = pickNarrator(arc);
    if (!pick) die("NARRATOR_NONE_FREE", `${arc.id}: no free ${leadGender(arc)} narrator in the pool for this cohort`, "add a voice to library/voices/narrators.json (explain voice)");
    writeJson(path.join(P.arcs, arc.id, "arc.json"), { ...loadArc(arc.id), narrator: pick.id });
    console.log(`✓ ${arc.id}: lead ${leadGender(arc)} -> narrator ${pick.id} (${pick.name})${pick.native ? "" : "  ! non-native accent: use a native one when the account has a free one"}`);
  }
  return true;
}

async function verify() {
  const key = apiKey();
  if (!key) die("VOICE_NO_KEY", "no ElevenLabs key", "put it in studios/dunia-bungkus/.env");
  const H = { headers: { "xi-api-key": key } };
  const lookup = async (id, name) => {
    let r = await fetch(`https://api.elevenlabs.io/v1/voices/${id}`, H);
    if (r.ok) { const v = await r.json(); return { name: v.name, gender: v.labels?.gender, id: v.labels?.language === "id" || (v.verified_languages ?? []).some((x) => x.language === "id"), accent: v.labels?.accent }; }
    // a Voice Library voice that was never added to the account: find it in the library
    const q = encodeURIComponent(String(name).split(/[ -]/)[0]);
    r = await fetch(`https://api.elevenlabs.io/v1/shared-voices?page_size=100&language=id&search=${q}`, H);
    if (!r.ok) return null;
    const v = ((await r.json()).voices ?? []).find((x) => x.voice_id === id);
    return v ? { name: v.name, gender: v.gender, id: v.language === "id" || (v.verified_languages ?? []).some((x) => x.language === "id"), accent: v.accent } : null;
  };
  const voices = [...loadPool().map((p) => ({ who: `narrator ${p.id}`, voice_id: p.voice_id, name: p.name, gender: p.gender }))];
  for (const arc of arcs()) for (const c of [arc.lead, ...arc.supporting]) { const vc = loadVoice(c); const b = loadBible(c); if (vc && !voices.some((x) => x.voice_id === vc.voice_id && x.who === `character ${c}`)) voices.push({ who: `character ${c}`, voice_id: vc.voice_id, name: c, gender: b?.gender ?? vc.gender }); }
  let bad = 0;
  for (const v of voices) {
    const d = await lookup(v.voice_id, v.name);
    if (!d) { console.log(`✗ ${v.who}: voice ${v.voice_id} not found in the account or the library`); bad++; continue; }
    if (!d.id) { console.log(`✗ ${v.who}: ${d.name} is NOT a native Indonesian voice (every voice must be language id)`); bad++; continue; }
    if (d.gender && d.gender !== v.gender) { console.log(`✗ ${v.who}: we say ${v.gender}, ElevenLabs says ${d.gender}`); bad++; continue; }
    console.log(`✓ ${v.who.padEnd(24)} ${String(v.gender).padEnd(6)} native id · ${d.name}${d.accent && d.accent !== "standard" ? ` (${d.accent} accent)` : ""}`);
  }
  if (bad) die("NARRATOR_VERIFY", `${bad} voice(s) wrong`, "replace it with a native Indonesian voice (Voice Library, language id) in narrators.json / voice.json");
  return true;
}
