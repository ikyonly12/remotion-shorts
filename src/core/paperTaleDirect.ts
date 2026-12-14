// Paper-world T-C DIRECTOR gates (claude 2026-12-14, from the Timun Mas audit: 126 findings, 26 gate gaps). The old
// gates checked that the data was well formed and the geometry clean; none asked whether the AUDIENCE gets the story.
// These read the director layer every tale brief now carries (tale.direction + shot fn / feel / why) and the words, and
// hold for ANY tale: nothing here names a tale, a place or a character — every word list and number is
// config/paper_tale_world.json direction (language level: Indonesian pronouns and verbs, not a story's).
//   TALE_DIRECTION_MISSING   no direction {logline, theme, question, pov}, or a shot without fn / feel
//   TALE_BEAT_FN_UNKNOWN     a fn that is not a dramatic function of config direction.functions
//   TALE_STRUCTURE           hook first, one climax, something rises before it, only release / resolve after, resolve last
//   TALE_EMOTION_CURVE       the climax is the highest feel (>= climax_feel_min); the end comes down from it
//   TALE_POV                 whose story it is is on the stage: >= pov_share_min of the acted beats, the climax and the end
//   TALE_CLIMAX_TOLD         the climax is acted (mode tale), never only narrated or reacted to
//   TALE_SETUP_PAYOFF        a setup is planted (named in its beat) and paid (its payoff beat SHOWS a change)
//   TALE_SPEAKER_PERSON      a narrator says "aku / -ku" outside quotes: a character's line was moved to the narrator
//   TALE_WORDS_UNSHOWN       a beat says a show-word (lari, lempar, tenggelam, menjadi...) and does not show it
//   TALE_SIZE_WORDS          a card / sub says a size (raksasa...) the cast entry does not have
//   TALE_HOOK_LATE           the first word comes after hook_s
//   TALE_CLIMAX_NO_PAUSE     no silence after the climax's last word
//   TALE_VOICE_UNTIMED       (production) a line without its real spoken length (dur): subtitles would follow a guess
// Reference style (nicomeetsirrens, iky 2026-12-14; config direction open / witness_insert / breath / shot_sizes):
//   TALE_OPEN_FRAME          T-C does not open on the hosts talking (>= 2 host speakers in a leading witness run), or the run is too long
//   TALE_WITNESS_LONG        a later witness insert runs longer than witness_insert.max_s (the story stops for the hosts)
//   TALE_WITNESS_MANY        more than witness_insert.max_n later witness inserts
//   TALE_NO_BREATH           the voice runs on for more than breath.run_max_s with no silence >= breath.long_s
//   TALE_SIZE_MONOTONE       the story shots use too few sizes or too many alike in a row (one medium after another)
// The probe adds TALE_SIZE_LABEL (frame.size vs the subject's height on screen) and TALE_UI_SAFE (cards out of the UI).
import { lineSpan, taleTimeline, TALE_HOST_TRIO, type TaleDoc, type TaleIssue, type TaleShot } from "./paperTale";
import { resolveTale } from "./paperTaleSolve";
import { TALE_WORLD } from "./paperTaleWorld";

/** every code this layer (and its probe twins) can raise: a tale written before the layer existed has none of its data */
export const DIRECTION_CODES = new Set([
  "TALE_DIRECTION_MISSING", "TALE_BEAT_FN_UNKNOWN", "TALE_STRUCTURE", "TALE_EMOTION_CURVE", "TALE_POV", "TALE_CLIMAX_TOLD",
  "TALE_SETUP_PAYOFF", "TALE_SPEAKER_PERSON", "TALE_WORDS_UNSHOWN", "TALE_SIZE_WORDS", "TALE_HOOK_LATE", "TALE_CLIMAX_NO_PAUSE",
  "TALE_VOICE_UNTIMED", "TALE_SIZE_LABEL", "TALE_UI_SAFE", "TALE_OPEN_FRAME", "TALE_WITNESS_LONG", "TALE_WITNESS_MANY",
  "TALE_NO_BREATH", "TALE_SIZE_MONOTONE",
]);

/** words of a text, lower case, quotes removed when asked (a narrator may quote a character) */
export function taleWords(text: string, dropQuoted = false): string[] {
  const t = dropQuoted ? text.replace(/["“][^"”]*["”]/g, " ") : text;
  return t.toLowerCase().replace(/[^a-z0-9\-\s]/g, " ").split(/\s+/).flatMap((w) => [w, ...(w.includes("-") ? w.split("-") : [])]).filter(Boolean);
}
/** is the word a first-person form (aku, saya, kakiku, milikku...) — config direction.first_person / first_person_suffix */
export function firstPerson(w: string): boolean {
  const D = TALE_WORLD.direction;
  if (D.first_person.includes(w)) return true;
  // a possessive suffix on a stem of >= 3 letters (kakiku, rumahku); kuku / buku / saku are stems, not "my"
  return D.first_person_suffix.some((s) => w.length >= s.length + 3 && w.endsWith(s) && !D.first_person.includes(w.slice(0, -s.length)) ? true : false);
}
/** what a shot shows: actions, gaits (moving cues), transforms, env kinds of its tale actors */
export function shotShows(s: TaleShot): { action: Set<string>; gait: Set<string>; transform: Set<string>; env: Set<string> } {
  const mids = s.cast.filter((c) => !TALE_HOST_TRIO.includes(c.who));
  return {
    action: new Set(mids.map((c) => c.action ?? "idle")),
    gait: new Set(mids.filter((c) => c.walk && (c.walk_m ?? 1.2) > 0).map((c) => c.gait ?? "walk")),
    transform: new Set(mids.filter((c) => c.transform).map((c) => c.transform!.to)),
    env: new Set((s.env ?? []).map((e) => e.kind)),
  };
}

export function checkDirection(tIn: TaleDoc, opts: { production?: boolean } = {}): TaleIssue[] {
  const out: TaleIssue[] = [];
  const add = (code: string, msg: string) => out.push({ code, msg });
  const D = TALE_WORLD.direction, t = resolveTale(tIn), d = tIn.direction, shots = t.shots;
  // the episode-1 studio is not a story (no logline, beats or pov): only its lines' real voice lengths are checked
  if (tIn.kind === "studio") {
    if (opts.production) { const n = shots.flatMap((s) => (s.lines ?? []).filter((l) => !(typeof l.dur === "number" && l.dur > 0))).length; if (n) add("TALE_VOICE_UNTIMED", `${n} studio line(s) have no real spoken length (dur) — FIX: the voice's measured length per line`); }
    return out;
  }
  if (!d || !d.logline || !d.theme || !d.question || !d.pov) {
    add("TALE_DIRECTION_MISSING", `no director layer (direction {logline, theme, question, pov}) — FIX: write it before the beats (skill references/DIRECTING.md): what the tale is about, the question the hook asks, whose story it is`);
  }
  const noFn = shots.filter((s) => !s.fn || typeof s.feel !== "number");
  if (noFn.length) add("TALE_DIRECTION_MISSING", `shot(s) ${noFn.map((s) => s.id).join(", ")} have no fn / feel — FIX: every beat names its dramatic job (${D.functions.join(" / ")}) and its intensity 0..1`);
  for (const s of shots) if (s.fn && !D.functions.includes(s.fn)) add("TALE_BEAT_FN_UNKNOWN", `shot ${s.id}: fn "${s.fn}" — FIX: one of ${D.functions.join(", ")}`);
  for (const s of shots) if (typeof s.feel === "number" && (s.feel < 0 || s.feel > 1)) add("TALE_EMOTION_CURVE", `shot ${s.id}: feel ${s.feel} is outside 0..1`);

  // structure: hook first, one climax, a rise before it, only release / resolve after it, resolve last
  const fns = shots.map((s) => s.fn ?? "");
  if (fns.every(Boolean)) {
    const R = D.rank, ci = fns.indexOf("climax"), nClimax = fns.filter((f) => f === "climax").length;
    if (fns[0] !== "hook") add("TALE_STRUCTURE", `the first beat is "${fns[0]}" — FIX: open on the hook: the danger, the wish or the question in the first seconds (a short loses most viewers in 3 s)`);
    if (nClimax !== 1) add("TALE_STRUCTURE", `${nClimax} climax beats — FIX: exactly one climax: the moment the question is answered`);
    if (ci > 0 && !fns.slice(0, ci).some((f) => f === "rise" || f === "inciting")) add("TALE_STRUCTURE", `nothing rises before the climax (shot ${shots[ci].id}) — FIX: an inciting beat and rising beats (each harder than the last) before it`);
    if (ci >= 0) for (let k = ci + 1; k < fns.length; k++) if ((R[fns[k]] ?? 0) < (R.release ?? 5)) add("TALE_STRUCTURE", `shot ${shots[k].id} (${fns[k]}) comes after the climax — FIX: after the climax only release / resolve beats`);
    if (fns[fns.length - 1] !== "resolve") add("TALE_STRUCTURE", `the last beat is "${fns[fns.length - 1]}" — FIX: end on a resolve beat that shows the theme`);
    // the emotion curve: the climax peaks, the end comes down
    const feel = shots.map((s) => s.feel ?? 0);
    if (ci >= 0) {
      const top = Math.max(...feel);
      if (feel[ci] < D.climax_feel_min || feel[ci] < top) add("TALE_EMOTION_CURVE", `the climax (shot ${shots[ci].id}) feels ${feel[ci]} but the peak is ${top} (min ${D.climax_feel_min}) — FIX: the climax is the strongest beat; lower the others or raise it (and act it: size, angle, move, sound follow feel)`);
      if (feel[feel.length - 1] >= feel[ci]) add("TALE_EMOTION_CURVE", `the last beat feels ${feel[feel.length - 1]} >= the climax ${feel[ci]} — FIX: the end comes down from the climax (release, then a calm resolve)`);
      if (shots[ci].mode !== "tale") add("TALE_CLIMAX_TOLD", `the climax (shot ${shots[ci].id}) is ${shots[ci].mode}: the most important moment is told, not shown — FIX: mode "tale", the actors act it`);
      // silence after the climax's last word (the audience breathes)
      const TL = taleTimeline(t), lenS = TL.lens[ci] / t.fps, last = Math.max(0, ...(shots[ci].lines ?? []).map((l) => lineSpan(l)[1]));
      const next = shots[ci + 1], nextAt = next?.lines?.length ? Math.min(...next.lines.map((l) => l.at ?? 0)) : (next ? TL.lens[ci + 1] / t.fps : 0);
      const gap = lenS - last + nextAt;
      if (gap < D.climax_pause_s) add("TALE_CLIMAX_NO_PAUSE", `${gap.toFixed(2)} s of silence after the climax's last word (< ${D.climax_pause_s} s) — FIX: hold the climax (shot frames, or a wordless beat after it), the next word later`);
    }
  }
  // whose story: on the stage in the acted beats, the climax and the end
  if (d?.pov) {
    if (!t.cast[d.pov]) add("TALE_POV", `pov "${d.pov}" is not in cast — FIX: the cast id whose story it is`);
    else {
      const acted = shots.filter((s) => s.mode !== "witness");
      const withPov = acted.filter((s) => s.cast.some((c) => c.who === d.pov && c.layer === "mid"));
      if (acted.length && withPov.length / acted.length < D.pov_share_min) add("TALE_POV", `${d.pov} (pov) is on the stage in ${withPov.length} of ${acted.length} acted beats (< ${D.pov_share_min * 100} %): the audience cannot tell whose story it is — FIX: their beats, their reactions`);
      const ci = fns.indexOf("climax");
      if (ci >= 0 && !shots[ci].cast.some((c) => c.who === d.pov)) add("TALE_POV", `${d.pov} (pov) is not in the climax (shot ${shots[ci].id}) — FIX: the climax is the pov's moment`);
      if (shots.length && !shots[shots.length - 1].cast.some((c) => c.who === d.pov)) add("TALE_POV", `${d.pov} (pov) is not in the last beat — FIX: end on the pov`);
    }
  }
  // setups pay off: named in their setup beat (a line or a set signature), and the payoff beat SHOWS a change
  for (const su of d?.setups ?? []) {
    const a = shots[su.setup - 1], b = shots[su.payoff - 1], what = su.what.toLowerCase();
    if (!a || !b || su.setup >= su.payoff) { add("TALE_SETUP_PAYOFF", `setup "${su.what}": beats ${su.setup} -> ${su.payoff} — FIX: two beats of the tale, the setup before the payoff`); continue; }
    const named = (a.lines ?? []).some((l) => l.text.toLowerCase().includes(what)) || t.set.some((p) => (p.sig ?? "").toLowerCase().includes(what));
    if (!named) add("TALE_SETUP_PAYOFF", `setup "${su.what}" is not planted in beat ${su.setup} (no line or set signature names it) — FIX: show / name it there`);
    const sh = shotShows(b);
    const changed = sh.env.size > 0 || sh.transform.size > 0 || sh.gait.size > 0 || [...sh.action].some((x) => !TALE_WORLD.acting.plain.includes(x));
    if (!changed) add("TALE_SETUP_PAYOFF", `setup "${su.what}" pays off in beat ${su.payoff} but that beat shows no change (no action, move, transform or env) — FIX: show the payoff, do not only say it`);
  }
  // the words: a narrator never speaks as "I"; a show-word said in a beat is shown in that beat
  const narrators = new Set(D.narrators);
  for (const s of shots) {
    for (const l of s.lines ?? []) {
      if (!narrators.has(l.who) || (s.mode === "tale" && s.cast.some((c) => c.who === l.who && c.layer === "mid"))) continue;
      const fp = taleWords(l.text, true).filter(firstPerson);
      if (fp.length) add("TALE_SPEAKER_PERSON", `shot ${s.id}: narrator ${l.who} says "${l.text}" (${fp.join(", ")}): a narrator never speaks as "I" — FIX: give the line back to the character who says it (mode tale) or rewrite it in the third person`);
    }
    const sh = shotShows(s), told = new Set<string>();
    for (const l of s.lines ?? []) for (const w of taleWords(l.text, false)) if (!D.show_skip.includes(w)) for (const stem of Object.keys(D.show_words)) if (w.includes(stem)) told.add(stem);
    for (const stem of told) {
      if (s.said_not_shown?.[stem]) continue;
      const need = D.show_words[stem];
      const ok = (need.gait ?? []).some((g) => sh.gait.has(g)) || (need.action ?? []).some((a) => sh.action.has(a)) || (need.transform ?? []).some((x) => sh.transform.has(x)) || (need.env ?? []).some((e) => sh.env.has(e));
      if (!ok) add("TALE_WORDS_UNSHOWN", `shot ${s.id}: the words say "${stem}" but the beat does not show it (needs ${[...(need.gait ?? []).map((g) => `move gait ${g}`), ...(need.action ?? []).map((a) => `action ${a}`), ...(need.transform ?? []).map((x) => `transform ${x}`), ...(need.env ?? []).map((e) => `env ${e}`)].join(" / ")}) — FIX: show it in this beat, or said_not_shown {"${stem}": "why"} when the word does not mean the act`);
    }
  }
  // sizes the words promise
  for (const [id, c] of Object.entries(t.cast)) {
    const ws = taleWords(`${c.card} ${c.sub}`);
    for (const [w, size] of Object.entries(D.size_words)) if (ws.includes(w) && (c.size ?? "adult") !== size) add("TALE_SIZE_WORDS", `cast ${id} ("${c.card}", "${c.sub}") says "${w}" but its size is ${c.size ?? "adult"} — FIX: cast.${id}.size "${size}" (config direction.sizes)`);
    if (c.size && D.sizes[c.size] === undefined) add("TALE_SIZE_WORDS", `cast ${id}: size "${c.size}" — FIX: one of ${Object.keys(D.sizes).join(", ")}`);
  }
  // the hook: the first word comes quickly
  const first = shots[0]?.lines?.length ? Math.min(...shots[0].lines.map((l) => l.at ?? 0)) : Infinity;
  if (shots.length && first > D.hook_s) add("TALE_HOOK_LATE", `the first word comes at ${Number.isFinite(first) ? first.toFixed(2) + " s" : "never in the first beat"} (> ${D.hook_s} s) — FIX: the hook line at the start of the first beat`);
  // ---- reference style (nicomeetsirrens): the hosts open, short inserts, breathing, varied sizes ----
  const TLs = taleTimeline(t), secOf = (i: number) => TLs.lens[i] / t.fps, hosts = new Set<string>(TALE_HOST_TRIO);
  const runs: [number, number][] = [];
  shots.forEach((s, i) => { if (s.mode !== "witness") return; const r = runs[runs.length - 1]; if (r && r[1] === i - 1) r[1] = i; else runs.push([i, i]); });
  const runS = (r: [number, number]) => { let x = 0; for (let i = r[0]; i <= r[1]; i++) x += secOf(i); return x; };
  if (D.open && shots.length) {
    const op = runs[0]?.[0] === 0 ? runs[0] : null;
    const spk = op ? new Set(shots.slice(op[0], op[1] + 1).flatMap((s) => (s.lines ?? []).map((l) => l.who)).filter((w) => hosts.has(w))) : new Set<string>();
    if (!op || spk.size < D.open.host_speakers_min) add("TALE_OPEN_FRAME", `the tale opens on shot ${shots[0].id} (${shots[0].mode}) with ${spk.size} host(s) speaking — FIX: open T-C like the reference (nicomeetsirrens 0-7 s): a witness shot / run first where >= ${D.open.host_speakers_min} hosts talk (their worry or the question asks the hook), then the lens moves past them into the story and leaves them behind`);
    else if (runS(op) > D.open.max_s) add("TALE_OPEN_FRAME", `the hosts' opener runs ${runS(op).toFixed(1)} s (> ${D.open.max_s} s) — FIX: two or three short lines, then into the story`);
  }
  if (D.witness_insert) {
    const ins = runs.filter((r) => r[0] !== 0);
    for (const r of ins) if (runS(r) > D.witness_insert.max_s) add("TALE_WITNESS_LONG", `witness insert shot(s) ${shots[r[0]].id}-${shots[r[1]].id} run ${runS(r).toFixed(1)} s (> ${D.witness_insert.max_s} s): the story stops while the hosts react — FIX: one short reaction line per insert (reference inserts 1.7 s and 3 s), merge or cut the rest`);
    if (ins.length > D.witness_insert.max_n) add("TALE_WITNESS_MANY", `${ins.length} witness inserts inside the story (> ${D.witness_insert.max_n}) — FIX: the story carries itself; keep the hosts for the opener and at most ${D.witness_insert.max_n} reactions at the turns`);
  }
  if (D.breath) {
    const spans = shots.flatMap((s, i) => (s.lines ?? []).map((l) => { const [a0, a1] = lineSpan(l), o = TLs.starts[i] / t.fps; return [o + a0, o + a1] as [number, number]; })).sort((x, y) => x[0] - y[0]);
    let r0 = spans[0]?.[0] ?? 0, end = r0;
    const flush = (until: number) => { if (end - r0 > D.breath!.run_max_s) add("TALE_NO_BREATH", `the voice runs ${r0.toFixed(1)}-${end.toFixed(1)} s (${(end - r0).toFixed(1)} s) with no silence >= ${D.breath!.long_s} s (max ${D.breath!.run_max_s} s) — FIX: hold_s on a beat at a turn (plan_tale fills config direction.breath.by_fn), a look or a sound in place of a line; reference: a pause every ~6 s`); r0 = until; };
    for (const sp of spans) { if (sp[0] - end >= D.breath.long_s) flush(sp[0]); end = Math.max(end, sp[1]); }
    if (spans.length) flush(end);
  }
  if (D.shot_sizes) {
    const sz = shots.filter((s) => s.mode !== "witness").map((s) => s.frame?.size).filter((x): x is NonNullable<typeof x> => !!x);
    const distinct = new Set(sz).size;
    let run = 0, worst = 0, at = "";
    sz.forEach((z, i) => { run = i && sz[i - 1] === z ? run + 1 : 1; if (run > worst) { worst = run; at = z; } });
    if (sz.length >= D.shot_sizes.distinct_min && distinct < D.shot_sizes.distinct_min) add("TALE_SIZE_MONOTONE", `the story shots use ${distinct} size(s) (${[...new Set(sz)].join(", ")}; min ${D.shot_sizes.distinct_min}) — FIX: wide to place the world, close for the face that feels it, medium between (reference: a punch-in on the emphasis word)`);
    if (worst > D.shot_sizes.run_max) add("TALE_SIZE_MONOTONE", `${worst} "${at}" shots in a row (max ${D.shot_sizes.run_max}) — FIX: change the size on the turns (a close-up on the reaction, a wide when the world changes)`);
  }
  if (opts.production) {
    const untimed = shots.flatMap((s) => (s.lines ?? []).filter((l) => !(typeof l.dur === "number" && l.dur > 0)).map(() => s.id));
    if (untimed.length) add("TALE_VOICE_UNTIMED", `${untimed.length} line(s) have no real spoken length (dur) — FIX: node scripts/paper_sync_lines.mjs --tale <tale.json> --words <words.json> --write after the voice is made: subtitles and shot lengths then follow the voice, not a 0.36 s/word guess`);
  }
  return out;
}
