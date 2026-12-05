// The narrator: whose voice, and how it speaks. Rules (library/voices/narrators.json + delivery.json):
//  1. the narrator's gender follows the arc's LEAD (female lead -> female narrator, male -> male)
//  2. one narrator per arc, locked in arc.json ("narrator": "<pool id>"); inside a cohort no two arcs share one, and
//     no narrator is the voice of a character who speaks in that cohort
//  3. the narrator's delivery follows the arc's genre blended with each beat's emotion (deliveryFor)
import path from "node:path";
import { P } from "./paths.mjs";
import { readJsonOrNull } from "./json.mjs";
import { loadArc, loadBible, loadVoice, loadSchedule } from "./content.mjs";

export const GENRES = ["haru", "hangat", "lucu", "konyol", "tegang"];
export const loadPool = () => readJsonOrNull(path.join(P.library, "voices", "narrators.json"))?.pool ?? [];
export const loadDelivery = () => readJsonOrNull(path.join(P.library, "voices", "delivery.json"));
export const poolEntry = (id) => loadPool().find((p) => p.id === id) ?? null;

export const cohortOf = (arcId) => loadSchedule().cohorts.find((c) => Object.values(c.lanes).includes(arcId)) ?? null;
export const leadGender = (arc) => loadBible(arc.lead)?.gender ?? null;

/** Voices that speak in the cohort (every character of every arc) and the narrators the other arcs already hold. */
function takenInCohort(arcId) {
  const c = cohortOf(arcId);
  const voices = new Set();
  const narrators = new Set();
  for (const id of c ? Object.values(c.lanes) : [arcId]) {
    const a = loadArc(id);
    if (!a) continue;
    for (const ch of [a.lead, ...a.supporting]) { const v = loadVoice(ch)?.voice_id; if (v) voices.add(v); }
    if (id !== arcId && a.narrator) narrators.add(a.narrator);
  }
  return { voices, narrators };
}

/** Best free narrator of the lead's gender: native Indonesian first, then a voice whose tones include the arc's genre. */
export function pickNarrator(arc) {
  const g = leadGender(arc);
  const { voices, narrators } = takenInCohort(arc.id);
  const free = loadPool().filter((p) => p.gender === g && !voices.has(p.voice_id) && !narrators.has(p.id));
  const score = (p) => (p.native ? 2 : 0) + (p.tones.includes(arc.genre) ? 1 : 0) - (p.tones[0] === arc.genre ? -0.5 : 0);
  return free.sort((a, b) => score(b) - score(a))[0] ?? null;
}

export const narratorOf = (arc) => (arc.narrator ? poolEntry(arc.narrator) : null);

const mix = (a, b, w) => a * (1 - w) + b * w;

/** Delivery of ONE narrator beat: genre profile blended with the beat's emotion profile. */
export function deliveryFor(genre, emotion) {
  const d = loadDelivery();
  const pg = d.profiles[d.genre[genre] ?? "hangat_pelan"];
  const pe = d.profiles[d.emotion[emotion] ?? d.genre[genre] ?? "hangat_pelan"];
  const w = d.blend.emotion;
  const r = (x) => +x.toFixed(3);
  return {
    stability: r(mix(pg.stability, pe.stability, w)),
    style: r(mix(pg.style, pe.style, w)),
    speed: r(Math.min(1.2, Math.max(0.7, mix(pg.speed, pe.speed, w)))),
    profile: `${d.genre[genre]}+${d.emotion[emotion] ?? "genre"}`,
  };
}

/** The complete voice settings for a narrator beat of this arc, or { error } with the fix. */
export function narratorVoice(arc, emotion) {
  const n = narratorOf(arc);
  if (!n) return { error: `arc "${arc.id}" has no narrator`, fix: "node studio.mjs narrator assign" };
  const g = leadGender(arc);
  if (g && n.gender !== g) return { error: `narrator "${n.id}" is ${n.gender} but the lead ${arc.lead} is ${g}`, fix: "the narrator follows the lead's gender: node studio.mjs narrator assign --arc " + arc.id + " --force" };
  if (!GENRES.includes(arc.genre)) return { error: `arc "${arc.id}" has no valid genre`, fix: `set "genre" in arc.json to one of ${GENRES.join(", ")}` };
  const d = deliveryFor(arc.genre, emotion);
  return { voice_id: n.voice_id, model_id: "eleven_multilingual_v2", gender: n.gender, similarity_boost: 0.75, ...d, narrator: n.id };
}
