// GATE narrator: the narrator follows the lead's gender and the story's genre.
//  - library/voices/narrators.json: valid pool (both genders, unique ids/voices, known tones)
//  - library/voices/delivery.json: every genre and every mood has a profile; numbers inside ElevenLabs limits;
//    sad/touching is slower than funny (the whole point of the table)
//  - every non-draft arc: valid genre, a narrator from the pool, narrator gender == lead gender,
//    no narrator shared inside a cohort, no narrator equal to a character's voice inside the cohort
import { Report } from "../lib/report.mjs";
import { arcs, loadVoice, loadArc } from "../lib/content.mjs";
import { loadPool, loadDelivery, leadGender, cohortOf, GENRES, poolEntry } from "../lib/narrators.mjs";

const MOODS = ["hopeful", "lonely", "happy", "worried", "sad", "proud", "curious", "tired", "excited", "calm"];

export function run() {
  const r = new Report("narrator");
  const pool = loadPool();
  const ids = new Set(), vids = new Set();
  for (const p of pool) {
    const w = `library/voices/narrators.json ${p.id}`;
    if (ids.has(p.id)) r.fail("NARRATOR_POOL_DUP", w, "duplicate id", "ids are unique");
    if (vids.has(p.voice_id)) r.fail("NARRATOR_POOL_DUP", w, "duplicate voice_id", "one entry per ElevenLabs voice");
    ids.add(p.id); vids.add(p.voice_id);
    if (p.native !== true) r.fail("NARRATOR_NOT_NATIVE", w, "not marked native: every voice must be a NATIVE Indonesian speaker", "only native Indonesian voices (ElevenLabs language id) may narrate; verify with `node studio.mjs narrator verify`");
    if (!["female", "male"].includes(p.gender)) r.fail("NARRATOR_POOL_GENDER", w, `gender "${p.gender}"`, "female or male; check it with `node studio.mjs narrator verify`");
    for (const t of p.tones ?? []) if (!GENRES.includes(t)) r.fail("NARRATOR_POOL_TONE", w, `unknown tone "${t}"`, `tones are genres: ${GENRES.join(", ")}`);
  }
  for (const g of ["female", "male"]) if (pool.filter((p) => p.gender === g).length < 2) r.fail("NARRATOR_POOL_SMALL", "library/voices/narrators.json", `fewer than 2 ${g} narrators`, "a cohort can hold two leads of the same gender: keep at least 2 per gender");

  const d = loadDelivery();
  if (!d) r.fail("DELIVERY_MISSING", "library/voices/delivery.json", "file is missing", "restore it from git");
  else {
    for (const g of GENRES) if (!d.profiles?.[d.genre?.[g]]) r.fail("DELIVERY_GENRE", "library/voices/delivery.json", `genre "${g}" has no profile`, "map it in \"genre\" to a profile");
    for (const m of MOODS) if (!d.profiles?.[d.emotion?.[m]]) r.fail("DELIVERY_EMOTION", "library/voices/delivery.json", `mood "${m}" has no profile`, "map it in \"emotion\" to a profile");
    for (const [k, p] of Object.entries(d.profiles ?? {})) {
      if (!(p.speed >= 0.7 && p.speed <= 1.2)) r.fail("DELIVERY_RANGE", `delivery.json ${k}`, `speed ${p.speed} outside 0.7..1.2`, "ElevenLabs accepts 0.7-1.2");
      for (const f of ["stability", "style"]) if (!(p[f] >= 0 && p[f] <= 1)) r.fail("DELIVERY_RANGE", `delivery.json ${k}`, `${f} ${p[f]} outside 0..1`, "keep it in 0..1");
    }
    const sp = (k) => d.profiles?.[k]?.speed ?? 1;
    if (!(sp("tenang_dalam") < sp("hangat_pelan") && sp("hangat_pelan") < sp("ceria") && sp("ceria") < sp("kocak_cepat"))) r.fail("DELIVERY_ORDER", "library/voices/delivery.json", "speeds must run tenang_dalam < hangat_pelan < ceria < kocak_cepat", "sad is the slowest, funny the fastest");
  }

  for (const a of arcs().filter((x) => x.status !== "draft")) {
    const w = `content/arcs/${a.id}/arc.json`;
    if (!GENRES.includes(a.genre)) { r.fail("ARC_GENRE", w, `genre "${a.genre ?? ""}" is not one of ${GENRES.join(", ")}`, "set \"genre\": it decides how the narrator speaks"); continue; }
    for (const ch of [a.lead, ...a.supporting]) { const vc = loadVoice(ch); if (vc && vc.language !== "id") r.fail("VOICE_NOT_INDONESIAN", `content/characters/${ch}/voice.json`, `language "${vc.language ?? ""}": every voice used for an Indonesian story must be a native Indonesian speaker`, "choose a native Indonesian voice (language id) and set \"language\": \"id\""); }
    const n = a.narrator ? poolEntry(a.narrator) : null;
    if (!n) { r.fail("NARRATOR_UNSET", w, a.narrator ? `narrator "${a.narrator}" is not in the pool` : "no narrator", "node studio.mjs narrator assign"); continue; }
    const g = leadGender(a);
    if (g && n.gender !== g) r.fail("NARRATOR_GENDER", w, `narrator ${n.id} is ${n.gender} but the lead ${a.lead} is ${g}`, `node studio.mjs narrator assign --arc ${a.id} --force   (a female lead has a female narrator, a male lead a male one)`);
    const c = cohortOf(a.id);
    for (const other of c ? Object.values(c.lanes) : []) {
      const o = loadArc(other);
      if (!o || o.id === a.id) continue;
      if (o.narrator && o.narrator === a.narrator) r.fail("NARRATOR_SHARED", w, `"${a.id}" and "${o.id}" share narrator ${n.id} in one cohort`, "one narrator per arc inside a cohort: narrator assign --arc <id> --force");
      for (const ch of [o.lead, ...o.supporting, a.lead, ...a.supporting]) if (loadVoice(ch)?.voice_id === n.voice_id) r.fail("NARRATOR_IS_CHARACTER", w, `narrator ${n.id} is also the voice of ${ch} in this cohort`, "narrator assign --arc <id> --force picks a free one");
    }
  }
  return r;
}
