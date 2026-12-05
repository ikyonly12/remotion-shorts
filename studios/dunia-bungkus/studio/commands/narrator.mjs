// `node studio.mjs narrator [show]`            who narrates each arc, how it will speak
// `node studio.mjs narrator assign [--arc <id>] [--force]`   pick the narrator by the lead's gender (writes arc.json)
// `node studio.mjs narrator verify`            ask ElevenLabs whether every pool voice really has the gender we say (read-only)
import path from "node:path";
import { P } from "../lib/paths.mjs";
import { parseArgs } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { writeJson } from "../lib/json.mjs";
import { arcs, loadArc } from "../lib/content.mjs";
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
  const res = await fetch("https://api.elevenlabs.io/v2/voices?page_size=100", { headers: { "xi-api-key": key } });
  if (!res.ok) die("VOICE_API", `ElevenLabs HTTP ${res.status}`, "the key needs the voices_read permission for this check");
  const have = new Map((await res.json()).voices.map((v) => [v.voice_id, v]));
  let bad = 0;
  for (const p of loadPool()) {
    const v = have.get(p.voice_id);
    if (!v) { console.log(`✗ ${p.id}: voice ${p.voice_id} is not in this account`); bad++; continue; }
    const g = v.labels?.gender;
    if (g && g !== p.gender) { console.log(`✗ ${p.id}: we say ${p.gender}, ElevenLabs says ${g}`); bad++; } else console.log(`✓ ${p.id.padEnd(13)} ${p.gender.padEnd(6)} ${v.name}`);
  }
  if (bad) die("NARRATOR_VERIFY", `${bad} pool voice(s) wrong`, "fix library/voices/narrators.json");
  return true;
}
