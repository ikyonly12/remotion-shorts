// GATE tempo: one tempo per story. The narrator, camera, characters, cuts, transitions and music all follow the
// same pace (library/tempo.json, derived from the arc genre x beat emotion), so nothing pulls against the rest.
//  - library/tempo.json is complete and its pace range equals the narrator's slowest/fastest delivery
//  - slow limits are really slower than fast limits (camera, actors, cuts, bpm), every genre has a band + moods
//  - every episode that has a storyboard + voice timings passes checkTempo (camera speed, actor speed, shot length,
//    eases, handheld, transitions, music mood, faces against the line)
import { Report } from "../lib/report.mjs";
import { arcs, episodesOf, loadEpisode } from "../lib/content.mjs";
import { loadDelivery, GENRES } from "../lib/narrators.mjs";
import { loadTempo, checkTempo } from "../lib/tempo.mjs";
import { resolveBoard, epFiles } from "../lib/storyboard.mjs";
import { readJsonOrNull } from "../lib/json.mjs";

const NUM = ["cam_zoom_per_s", "cam_pan_px_per_s", "actor_px_per_s", "handheld_default", "handheld_max", "idle_rate", "idle_amp", "min_shot_s", "max_shot_s", "bpm_mul"];

export function run() {
  const r = new Report("tempo");
  const T = loadTempo();
  const f = "library/tempo.json";
  if (!T) { r.fail("TEMPO_MISSING", f, "file is missing", "restore it from git"); return r; }
  const d = loadDelivery();
  const sp = Object.values(d?.profiles ?? {}).map((p) => p.speed);
  if (sp.length && (T.pace_range?.[0] !== Math.min(...sp) || T.pace_range?.[1] !== Math.max(...sp))) r.fail("TEMPO_RANGE", f, `pace_range ${JSON.stringify(T.pace_range)} differs from the narrator's slowest/fastest delivery [${Math.min(...sp)}, ${Math.max(...sp)}]`, "pace_range must equal the min and max speed in library/voices/delivery.json: they are one scale");
  for (const k of NUM) {
    if (typeof T.slow?.[k] !== "number" || typeof T.fast?.[k] !== "number") { r.fail("TEMPO_FIELD", f, `slow/fast "${k}" missing or not a number`, "restore it"); continue; }
    const wantFastBigger = !["min_shot_s", "max_shot_s"].includes(k);
    if (wantFastBigger ? !(T.fast[k] > T.slow[k]) : !(T.fast[k] < T.slow[k])) r.fail("TEMPO_ORDER", f, `"${k}": slow ${T.slow[k]} vs fast ${T.fast[k]} is the wrong way round`, wantFastBigger ? "fast must be bigger than slow" : "fast shots are shorter than slow ones");
  }
  for (const g of GENRES) {
    const G = T.genre?.[g];
    if (!G || !Array.isArray(G.mean_shot_s) || !G.moods?.length) r.fail("TEMPO_GENRE", f, `genre "${g}" has no mean_shot_s band or moods`, "add it under \"genre\"");
  }
  const mean = (g) => (T.genre?.[g]?.mean_shot_s ?? [0, 0]).reduce((a, b) => a + b, 0) / 2;
  if (!(mean("haru") > mean("lucu") && mean("lucu") >= mean("konyol"))) r.fail("TEMPO_BANDS", f, "shot-length bands must run haru > lucu >= konyol", "sad stories cut slowly, silly ones fast");

  for (const arc of arcs().filter((x) => x.status !== "draft")) {
    for (const ep of episodesOf(arc.id)) {
      const files = epFiles(ep);
      const words = readJsonOrNull(files.words);
      const rb = resolveBoard(arc.id, ep);
      if (rb.error || !words) continue; // not at the shots stage yet
      const episode = loadEpisode(ep);
      for (const p of checkTempo(arc, episode, rb.board, words)) r.fail(p.code, `${arc.id} ep ${ep.number}`, p.what, p.fix);
    }
  }
  return r;
}
