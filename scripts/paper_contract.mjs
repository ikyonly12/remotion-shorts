/**
 * paper_contract.mjs — the paper world's LIVE vocabulary (MASTER_PLAN phase 10, finding L1), read from the config
 * files at run time, so a model writing a journey beat sheet never guesses an id. Nothing here is a list of its own:
 * every value comes from config/*.json, the lab fixtures or the type unions in src/core (when a config adds a pin,
 * a mood, a move or a cast member, this prints it).
 *
 * Usage:
 *   node scripts/paper_contract.mjs           human-readable, one block per field of the beat sheet
 *   node scripts/paper_contract.mjs --json    the same as one JSON object (for a program / another model)
 * Contract (which field takes which word): .agents/skills/paper-world/references/DATA_CONTRACT.md
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const keysOf = (o) => Object.keys(o ?? {}).filter((k) => !k.startsWith("_"));
// a string-literal union from a TS source (`export type Name = "a" | "b";`): the code's own list, not a copy
const union = (file, name) => {
  const m = fs.readFileSync(path.join(ROOT, file), "utf8").match(new RegExp(`export type ${name} = ([^;]+);`));
  return m ? [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]) : [];
};

const map = J("config/paper_map.json");
const moods = J("config/paper_moods.json");
const grammar = J("config/paper_shot_grammar.json");
const tiers = J("config/paper_tiers.json");
const chars = J("config/paper_characters.json");
const quality = J("config/paper_quality.json");
const journey = J("config/paper_journey.json");
const sceneC = J("src/lab/paperworld/scene_c.json");

const V = {
  pins: map.pins.map((p) => ({ id: p.id, label: p.label, region: p.region })),
  regions: keysOf(map.regions),
  travel_from: ["@world_state", "<a pin id>", "[lon, lat]"],
  travel_marks: union("src/core/paperTravel.ts", "TravelMark"),
  moods: keysOf(moods.moods),
  arc_roles: quality.story.arc_roles,
  tiers: keysOf(tiers.tiers),
  tier_path: journey.tier_path,
  tier_transitions: Object.fromEntries(Object.entries(tiers.transitions).filter(([k]) => !k.startsWith("_"))),
  transitions: keysOf(grammar.transitions),
  sizes: keysOf(grammar.sizes),
  anchors: keysOf(grammar.anchors),
  angles: union("src/core/paperShot.ts", "AngleName"),
  views: keysOf(grammar.views.deg),
  moves: keysOf(grammar.moves),
  subjects: ["vehicle", "landscape", ...keysOf(chars.characters)],
  speakers: [grammar.dialogue.narrator, ...keysOf(chars.characters)],
  emotions: keysOf(chars.dialogue.emotion),
  tale_fixtures: { C: sceneC.shots.map((s) => ({ id: s.id, place: s.place, mood: s.mood })) },
  bands: {
    runtime_s: journey.runtime_s, beats: journey.beats, words_per_s: grammar.dialogue.words_per_s,
    narrator_words_per_s: grammar.dialogue.narrator_words_per_s, shot_s: grammar.beats.shot_s,
    title_card: { max_chars: journey.title_card.max_chars, min_s: journey.title_card.min_s, max_s: journey.title_card.max_s },
    subtitles: { max_words: journey.subtitles.max_words, max_chars: journey.subtitles.max_chars, max_cps: journey.subtitles.max_cps, min_on_s: journey.subtitles.min_on_s, tail_s: journey.subtitles.tail_s },
  },
};

if (process.argv.includes("--json")) { console.log(JSON.stringify(V, null, 2)); process.exit(0); }
const line = (k, v) => console.log(`${k.padEnd(18)} ${Array.isArray(v) ? v.join(", ") : v}`);
console.log("paper world vocabulary (live from config/; field -> allowed words)\n");
line("travel.to", V.pins.map((p) => `${p.id} (${p.region})`));
line("travel.from", V.travel_from);
line("mood_from / mood", V.moods);
line("mood_keys[].t", [`seconds`, ...V.travel_marks]);
line("beat.role", `${V.arc_roles.join(" -> ")} (each once, in this order; a beat may have no role)`);
line("shot.tier", `${V.tiers.join(", ")} (the journey path is ${V.tier_path.join(" > ")}; the last tier = the tale)`);
line("shot.transition", V.transitions);
for (const [k, v] of Object.entries(V.tier_transitions)) line(`  tier ${k}`, v);
line("shot.size", V.sizes);
line("shot.anchor", V.anchors);
line("shot.angle", V.angles);
line("shot.view", V.views);
line("shot.move", V.moves);
line("shot.subject", V.subjects);
line("line.who", V.speakers);
line("line.emotion", V.emotions);
line("tale.fixture C", V.tale_fixtures.C.map((s) => `${s.id}=${s.place}/${s.mood}`));
console.log("");
line("runtime", `${V.bands.runtime_s.join("-")} s, ${V.bands.beats.join("-")} beats, about ${V.bands.shot_s} s a shot`);
line("speech", `cast ${V.bands.words_per_s} words/s, narrator ${V.bands.narrator_words_per_s} words/s (a line must fit its beat)`);
line("title card", `<= ${V.bands.title_card.max_chars} chars, on screen ${V.bands.title_card.min_s}-${V.bands.title_card.max_s} s, inside the landing set`);
line("subtitles", `<= ${V.bands.subtitles.max_words} words / ${V.bands.subtitles.max_chars} chars a chunk, <= ${V.bands.subtitles.max_cps} chars/s, >= ${V.bands.subtitles.min_on_s} s on, last word >= ${V.bands.subtitles.tail_s} s before the end`);
