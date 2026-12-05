// Shared by voice / shots / compile / mix / render: where an episode's files live, how the
// storyboard becomes a painter board (cast and look filled in from the canon), and how
// storyboard x word timings becomes the frame-exact timeline the cloud renderer plays.
import fs from "node:fs";
import path from "node:path";
import { P } from "./paths.mjs";
import { readJsonOrNull, writeJson } from "./json.mjs";
import { loadArc, loadBible, loadWorld, loadEpisode, episodesOf, loadVoice } from "./content.mjs";
import { loadFormat } from "./ops.mjs";
import { checkTempo, tempoForShot, storyBpmMul } from "./tempo.mjs";

export const FPS = 24;
export const TRANSITIONS = ["cut", "dissolve", "paper_wipe", "zoom_through", "slide_l", "slide_r", "whip_l"];
const WHOOSH = ["zoom_through", "slide_l", "slide_r", "whip_l"];
const CONTAINER_ITEMS = ["tin", "rantang", "kotak_bekal"];
export const SFX_KINDS = ["paper", "tick", "chime", "knock", "step", "pop", "rustle", "clink", "whoosh"];

export function epFiles(ep) {
  const d = ep.dir;
  return {
    dir: d,
    episode: path.join(d, "episode.json"),
    storyboard: path.join(d, "storyboard.json"),
    words: path.join(d, "voice", "words.json"),
    beatsDir: path.join(d, "voice", "beats"),
    board: path.join(d, "build", "board.json"),
    previz: path.join(d, "previz"),
    timeline: path.join(d, "build", "timeline.json"),
    master: path.join(d, "audio", "master.m4a"),
    mp4: path.join(P.out, ep.arc ?? path.basename(path.dirname(d)), `${path.basename(d)}.mp4`),
    renderOk: path.join(d, "qa", "render.ok"),
    shotsOk: path.join(d, "qa", "shots.ok"),
  };
}

export const findEpisode = (arcId, n) => episodesOf(arcId).find((e) => e.number === n) ?? null;

/** Voice settings of a CHARACTER (its own voice.json). The narrator is per arc and per beat: lib/narrators.mjs narratorVoice(). */
export function voiceOf(id) {
  return loadVoice(id);
}

function walkItems(items, fn) {
  for (const it of items ?? []) {
    fn(it);
    if (it.contents) walkItems(it.contents, fn);
  }
}

const uiText = (shot) => (shot.ui ?? []).map((c) => (c.parts ?? []).map((p) => (Array.isArray(p) ? p[0] : p)).join("")).join(" ").toLowerCase();

/** The painter board: storyboard + look from the world + cast appearance from the bibles. */
export function resolveBoard(arcId, ep) {
  const f = epFiles(ep);
  const sb = readJsonOrNull(f.storyboard);
  if (!sb) return { error: { code: "NO_STORYBOARD", what: `${path.relative(P.root, f.storyboard)} is missing`, fix: "write storyboard.json: `node studio.mjs explain storyboard`" } };
  const arc = loadArc(arcId);
  const world = loadWorld(arc.world);
  const cast = { ...(sb.cast ?? {}) };
  const need = new Set();
  for (const s of sb.shots ?? []) walkItems(s.items, (it) => { if (it.type === "actor" && it.who) need.add(it.who); });
  for (const id of need) {
    if (cast[id]) continue;
    const b = loadBible(id);
    if (!b) return { error: { code: "CAST_UNKNOWN", what: `item who:"${id}" is neither in storyboard.cast nor a character bible`, fix: `use a character id from content/characters (${arc.lead}, ${(arc.supporting ?? []).join(", ")}) or add the look under storyboard.cast` } };
    cast[id] = b.appearance;
  }
  const episode = loadEpisode(ep);
  const shots = (sb.shots ?? []).map((s, i) => ({
    ...s,
    title: s.title ?? `shot ${i + 1}`,
    caption: s.caption ?? ((s.lines ?? []).map((l) => episode?.beats?.[l]?.line).filter(Boolean).join(" ") || s.title || `shot ${i + 1}`),
  }));
  return { board: { title: sb.title ?? episode?.title ?? path.basename(ep.dir), subtitle: sb.subtitle ?? `${arcId} ep ${ep.number}`, look: sb.look ?? world?.look ?? "paper_diorama", cast, shots, audio: sb.audio ?? {} } };
}

/** Structural checks of the storyboard against the episode (beats, cards, transitions). */
export function checkStoryboard(episode, board) {
  const probs = [];
  const add = (code, what, fix) => probs.push({ code, what, fix });
  const shots = board.shots;
  if (!shots.length) add("SB_EMPTY", "storyboard.shots is empty", "add one shot per camera setup (12-18 for a 30-40 s episode)");
  const seen = [];
  shots.forEach((s, i) => {
    const tag = `shot ${i + 1}${s.title ? ` "${s.title}"` : ""}`;
    if (!Array.isArray(s.items) || !s.items.length) add("SB_SHOT_ITEMS", `${tag} has no items`, "every shot lists the items to draw");
    const lines = s.lines ?? [];
    for (const l of lines) {
      if (!Number.isInteger(l) || l < 0 || l >= episode.beats.length) add("SB_LINE_RANGE", `${tag} lists line ${l} but the episode has beats 0..${episode.beats.length - 1}`, "lines are indexes into episode.json beats");
      seen.push(l);
    }
    if (!lines.length && !(s.hold > 0)) add("SB_SHOT_TIME", `${tag} has neither "lines" nor "hold"`, 'a shot lasts as long as its spoken lines, or give "hold": seconds for a silent shot');
    if (s.transition && !TRANSITIONS.includes(s.transition)) add("SB_TRANSITION", `${tag} transition "${s.transition}"`, `one of ${TRANSITIONS.join(", ")}`);
    for (const x of s.sfx ?? []) if (!SFX_KINDS.includes(x.kind)) add("SB_SFX", `${tag} sfx kind "${x.kind}"`, `one of ${SFX_KINDS.join(", ")}`);
    const speakers = new Set(lines.map((l) => episode.beats[l]?.speaker).filter((x) => x && x !== "narrator"));
    if (speakers.size > 2) add("SB_SPEAKERS", `${tag} has ${speakers.size} different speakers`, "a shot holds at most 2 speakers: cut between them");
    const onScreen = new Set();
    walkItems(s.items, (it) => { if (it.type === "actor" && it.who) onScreen.add(it.who); });
    for (const sp of speakers) if (!onScreen.has(sp)) add("SB_SPEAKER_OFFSCREEN", `${tag}: ${sp} speaks but is not drawn in the shot`, `add an actor item with who:"${sp}" (or move the line to a shot that shows them)`);
  });
  const want = episode.beats.map((_, i) => i);
  if (JSON.stringify(seen) !== JSON.stringify(want)) add("SB_LINES_ORDER", `the shots' "lines" are [${seen.join(",")}] but must be exactly [${want.join(",")}] in order, each once`, "assign every episode beat to exactly one shot, in story order");
  const first = shots[0];
  const last = shots[shots.length - 1];
  if (first && episode.hook?.card && !uiText(first).includes(String(episode.hook.card).toLowerCase())) add("SB_HOOK_CARD", `shot 1 does not show the hook card "${episode.hook.card}"`, "add it to shot 1 `ui` (the first 2 s must carry the hook)");
  if (last && episode.ending?.type === "choice") {
    const d = episode.ending.decision;
    const t = uiText(last);
    for (const o of d.options) if (!t.includes(o.label.toLowerCase())) add("SB_OPTION_CARD", `the last shot does not show option ${o.key} "${o.label}"`, "the final shot's `ui` must show both labels and the CTA, so viewers can vote");
    if (!t.includes(String(d.card).toLowerCase())) add("SB_CTA_CARD", `the last shot does not show the CTA "${d.card}"`, "put it in the last shot's `ui`");
  }
  return probs;
}

/** The channel's opening formula (format `opening`): the world in its container first, the camera dives in, then the lead is introduced. */
export function checkOpening(arc, fmt, episode, board, epNumber) {
  const probs = [];
  const o = fmt?.opening;
  if (!o?.container_first) return probs;
  const add = (code, what, fix) => probs.push({ code, what, fix });
  const [a, b] = board.shots;
  const has = (shot, types) => (shot?.items ?? []).some((i) => types.includes(i.type));
  if (!a || !has(a, CONTAINER_ITEMS)) add("SB_OPEN_WORLD", "shot 1 does not show the character's world in its container", `open every episode on the household container (${CONTAINER_ITEMS.join(" | ")} item with the little world inside), the camera moving: this is the channel's opening`);
  if (!b || b.transition !== o.portal_transition) add("SB_OPEN_PORTAL", `shot 2 must enter the world with transition "${o.portal_transition}" (the camera dives into the container)`, `set "transition": "${o.portal_transition}" and "transition_center": [x, y] (0..1, the container's opening) on shot 2`);
  if (b && b.hero !== arc.lead) add("SB_OPEN_LEAD", `shot 2 introduces "${b.hero ?? "nobody"}", not the lead "${arc.lead}"`, `shot 2 is the lead inside the world: "hero": "${arc.lead}" with a "frame"`);
  if (epNumber === 1) {
    const name = String(loadBible(arc.lead)?.display_name ?? "").toLowerCase();
    const head = episode.beats.slice(0, o.lead_intro_by_beat ?? 4).map((x) => x.line.toLowerCase()).join(" ");
    if (name && !head.includes(name.split(" ")[0])) add("SB_LEAD_INTRO", `day 1 does not name the lead ("${name}") in the first ${o.lead_intro_by_beat ?? 4} beats`, "the narrator introduces who the character is right after the world appears");
  }
  return probs;
}

// ---------------------------------------------------------------- timeline
const SUB_BREAK = /[.!?…]$|,$/;

export function subtitleGroups(words, maxWords = 5) {
  const groups = [];
  const byBeat = new Map();
  for (const w of words) {
    if (!byBeat.has(w.beat)) byBeat.set(w.beat, []);
    byBeat.get(w.beat).push(w);
  }
  for (const ws of byBeat.values()) {
    let cur = [];
    ws.forEach((w, i) => {
      cur.push(w);
      const end = i === ws.length - 1;
      if (end || cur.length >= maxWords || (SUB_BREAK.test(w.w) && cur.length >= 3)) {
        groups.push({ start: cur[0].start, end: cur[cur.length - 1].end, words: cur.map((x) => ({ w: x.w, start: x.start, end: x.end })) });
        cur = [];
      }
    });
  }
  return groups;
}

export function buildTimeline(arcId, ep) {
  const f = epFiles(ep);
  const episode = loadEpisode(ep);
  const wordsDoc = readJsonOrNull(f.words);
  if (!wordsDoc?.beats) return { error: { code: "NO_WORDS", what: "voice/words.json is missing or has no beats", fix: "node studio.mjs voice" } };
  const rb = resolveBoard(arcId, ep);
  if (rb.error) return { error: rb.error };
  const probs = checkStoryboard(episode, rb.board);
  if (probs.length) return { problems: probs };
  const arcDoc = loadArc(arcId);
  const fmtDoc = loadFormat(arcDoc.format);
  const tprobs = [...checkOpening(arcDoc, fmtDoc, episode, rb.board, ep.number), ...checkTempo(arcDoc, episode, rb.board, wordsDoc)];
  if (tprobs.length) return { problems: tprobs };

  // 1) place every shot on the time axis. Spoken shots own the stretch around their lines; a
  //    silent shot ("hold") pushes everything after it (words and beats shift together).
  const shift = new Array(wordsDoc.beats.length).fill(0);
  let t = 0;
  let acc = 0;
  const placed = [];
  const shots = rb.board.shots;
  const tail = wordsDoc.tail ?? 0.8;
  shots.forEach((s, i) => {
    if (s.lines?.length) {
      const b1 = wordsDoc.beats[s.lines[s.lines.length - 1]];
      for (const l of s.lines) shift[l] = acc;
      const nextBeat = shots[i + 1]?.lines?.length ? wordsDoc.beats[shots[i + 1].lines[0]] : null;
      const gap = nextBeat ? nextBeat.start - b1.end : null;
      const end = b1.end + acc + (gap === null ? (shots[i + 1] ? 0.35 : tail) : gap * 0.5);
      placed.push({ i, start: t, end });
      t = end;
    } else {
      placed.push({ i, start: t, end: t + s.hold });
      t += s.hold;
      acc += s.hold;
    }
  });
  const total = Math.ceil((t + 0.05) * FPS / 2) * 2;
  const fmt = loadFormat(loadArc(arcId).format);
  const secs = total / FPS;
  const [lo, hi] = fmt?.duration_s ?? [20, 59];
  if (secs < lo - 3 || secs > hi + 3) {
    return { problems: [{ code: "DURATION_OUT", what: `the episode runs ${secs.toFixed(1)} s but the format asks ${lo}-${hi} s`, fix: secs > hi ? "cut words from episode.json beats (NEVER speed the voice up), then re-run `node studio.mjs voice`" : "add a beat or a silent hold shot" }] };
  }
  const words = wordsDoc.words.map((w) => ({ ...w, start: +(w.start + shift[w.beat]).toFixed(3), end: +(w.end + shift[w.beat]).toFixed(3) }));
  const beats = wordsDoc.beats.map((b) => ({ ...b, start: +(b.start + shift[b.index]).toFixed(3), end: +(b.end + shift[b.index]).toFixed(3) }));

  const tlShots = placed.map((p, k) => {
    const s = shots[p.i];
    const a = k === 0 ? 0 : Math.round(p.start * FPS);
    const b = k === placed.length - 1 ? total : Math.round(p.end * FPS);
    const sfx = (s.sfx ?? []).map((x) => ({ kind: x.kind, t: +(a / FPS + (x.at ?? 0)).toFixed(3), gain: x.gain ?? 1 }));
    if (k > 0 && WHOOSH.includes(s.transition)) sfx.push({ kind: "whoosh", t: +(Math.max(0, a / FPS - 0.12)).toFixed(3), gain: 0.9 });
    const tempo = tempoForShot(arcDoc, episode, s);
    return { index: p.i, a, b, transition: s.transition ?? "cut", transition_frames: s.transition && s.transition !== "cut" ? Math.min(s.transition_frames ?? tempo.dissolve_frames, Math.max(4, b - a - 2)) : 0, sfx, shot: { ...s, tempo } };
  });
  for (let i = 1; i < tlShots.length; i++) tlShots[i].a = Math.max(tlShots[i].a, tlShots[i - 1].b); // contiguous
  const { shots: _drop, ...boardNoShots } = rb.board;
  return {
    timeline: {
      version: 1, fps: FPS, unique_fps: 12, width: 1080, height: 1920, render_scale: rb.board.audio?.render_scale ?? 0.75, crf: 19,
      total_frames: total, duration_s: +(total / FPS).toFixed(3), arc: arcId, episode: ep.number,
      board: boardNoShots, words, beats, subs: subtitleGroups(words),
      sfx: tlShots.flatMap((s) => s.sfx), audio: { mood: episode.canon_updates?.mood ?? "calm", ...rb.board.audio, ...storyBpmMul(arcDoc, episode, shots) },
      shots: tlShots.map(({ sfx, ...s }) => s),
    },
  };
}
