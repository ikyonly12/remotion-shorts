// One tempo per story (library/tempo.json). The pace of a shot = the narrator delivery speed of its lines
// (arc genre x beat emotion, lib/narrators.mjs deliveryFor). Narrator voice, camera speed, character speed,
// cut length, transition length, handheld, breathing and the music bpm all derive from that ONE number,
// so a sad story cannot get a fast whip-pan and a funny one cannot crawl.
import path from "node:path";
import { P } from "./paths.mjs";
import { readJsonOrNull } from "./json.mjs";
import { deliveryFor, GENRES } from "./narrators.mjs";

export const loadTempo = () => readJsonOrNull(path.join(P.library, "tempo.json"));
const lerp = (a, b, t) => a + (b - a) * t;

/** Limits and defaults at a pace (interpolated between the slow and the fast anchor). */
export function tempoAt(pace, T = loadTempo()) {
  const [lo, hi] = T.pace_range;
  const t = Math.min(1, Math.max(0, (pace - lo) / (hi - lo)));
  const out = { pace: +pace.toFixed(3), t: +t.toFixed(3) };
  for (const k of Object.keys(T.slow)) {
    const a = T.slow[k], b = T.fast[k];
    if (typeof a === "number") out[k] = +lerp(a, b, t).toFixed(3);
    else if (Array.isArray(a) && typeof a[0] === "number") out[k] = a.map((x, i) => Math.round(lerp(x, b[i], t)));
  }
  out.eases = t < 0.5 ? T.slow.eases : T.fast.eases;
  return out;
}

export const beatsOfShot = (episode, shot) => (shot.lines ?? []).map((l) => episode.beats[l]).filter(Boolean);

/** Pace of one shot: mean delivery speed of its beats (a silent shot uses the genre's own speed). */
export function shotPace(genre, episode, shot) {
  const bs = beatsOfShot(episode, shot);
  const speeds = bs.length ? bs.map((b) => deliveryFor(genre, b.emotion).speed) : [deliveryFor(genre, undefined).speed];
  return speeds.reduce((a, b) => a + b, 0) / speeds.length;
}

/** Seconds a shot lasts according to the voice timings (hold shots: their hold). */
export function shotSeconds(wordsDoc, shot, nextShot) {
  if (!shot.lines?.length) return shot.hold ?? 0;
  const bs = wordsDoc.beats;
  const a = bs[shot.lines[0]], b = bs[shot.lines[shot.lines.length - 1]];
  const nb = nextShot?.lines?.length ? bs[nextShot.lines[0]] : null;
  return b.end - a.start + (nb ? (nb.start - b.end) * 0.5 : 0.4);
}

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const MOVES = ["push_in", "pull_out", "pan_l", "pan_r", "rise", "drop", "drift", "track", "orbit", "whip"];
export const FRAME_SIZES = { wide: 1.0, medium: 1.3, close: 1.75, insert: 1.0 };
const hasActor = (items, who) => { let f = false; const w = (a) => { for (const it of a ?? []) { if (it.type === "actor" && it.who === who) f = true; if (it.contents) w(it.contents); } }; w(items); return f; };

/** (zoom delta, pan px) the camera of a shot travels. Presets take their size from the tempo (cam_zoom Z, cam_pan P). */
export function cameraTravel(s, L) {
  if (s.locked) return [0, 0];
  const Z = L.cam_zoom, P = L.cam_pan;
  if (s.camera_path?.length) {
    const ks = s.camera_path;
    const zs = ks.map((k) => k.zoom ?? 1), cs = ks.map((k) => k.center ?? [540, 960]);
    let dp = 0; for (const a of cs) for (const b of cs) dp = Math.max(dp, dist(a, b));
    return [Math.max(...zs) - Math.min(...zs), dp];
  }
  if (s.move) {
    const t = { push_in: [Z, 0.3 * P], pull_out: [Z, 0], pan_l: [0.03, P], pan_r: [0.03, P], rise: [0.04, 1.2 * P], drop: [0.04, 1.2 * P], drift: [Z * 0.5, 0.92 * P], track: [Z * 0.4, 0.7 * P], orbit: [0, 1.1 * P], whip: [Z * 0.3, 1.4 * P] }[s.move];
    return t ?? [0, 0];
  }
  if (s.frame_to && s.frame) return [Math.abs((FRAME_SIZES[s.frame_to.size ?? "medium"] ?? 1.3) - (FRAME_SIZES[s.frame.size ?? "medium"] ?? 1.3)) || 0.05, Math.hypot(...(s.frame_to.shift ?? [0, 0]).map((v, i) => v - (s.frame.shift?.[i] ?? 0))) || 40];
  if (s.camera_to) {
    const cam = s.camera ?? {};
    return [Math.abs((s.camera_to.zoom ?? cam.zoom ?? 1) - (cam.zoom ?? 1)), dist(s.camera_to.center ?? cam.center ?? [540, 960], cam.center ?? [540, 960])];
  }
  return [0, 0];
}

/** Every way a storyboard can pull against the story's tempo. Returns problems {code, what, fix}. */
export function checkTempo(arc, episode, board, wordsDoc) {
  const T = loadTempo();
  const probs = [];
  const add = (code, what, fix) => probs.push({ code, what, fix });
  if (!T || !GENRES.includes(arc.genre)) return probs; // the narrator gate reports a missing genre/table
  const G = T.genre[arc.genre];
  const shots = board.shots;
  let total = 0, n = 0, locked = 0;
  shots.forEach((s, i) => {
    const tag = `shot ${i + 1}${s.title ? ` "${s.title}"` : ""}`;
    const pace = shotPace(arc.genre, episode, s);
    const L = tempoAt(pace, T);
    const d = wordsDoc ? shotSeconds(wordsDoc, s, shots[i + 1]) : null;
    const why = `genre ${arc.genre}, pace ${L.pace}`;
    if (d != null) {
      total += d; n++;
      if (d > L.max_shot_s + 0.01 && s.lines?.length) add("T_SHOT_TOO_LONG", `${tag} lasts ${d.toFixed(1)} s but this tempo allows at most ${L.max_shot_s} s (${why})`, "split it into two shots (same subject, new size/angle, camera moving) so the picture keeps the story's pace");
      if (d < L.min_shot_s - 0.01 && s.lines?.length) add("T_SHOT_TOO_SHORT", `${tag} lasts ${d.toFixed(1)} s but this tempo needs at least ${L.min_shot_s} s (${why})`, "merge it with the neighbouring shot: a calm story does not cut this fast");
    }
    const dur = d ?? 3;
    // ---- camera: it MUST move (slow stories move gently), never faster than the tempo allows, framing is automatic
    if (s.move && !MOVES.includes(s.move)) add("T_MOVE", `${tag} move "${s.move}" is unknown`, `one of ${MOVES.join(", ")}`);
    if (s.frame?.on && !hasActor(s.items, s.frame.on)) add("T_FRAME_ON", `${tag} frame.on "${s.frame.on}" is not an actor drawn in the shot`, "frame on an actor that is in the shot");
    if (s.frame?.size && !(s.frame.size in FRAME_SIZES)) add("T_FRAME_SIZE", `${tag} frame.size "${s.frame.size}"`, `one of ${Object.keys(FRAME_SIZES).join(", ")}`);
    const heroDrawn = s.hero && hasActor(s.items, s.hero);
    if (heroDrawn && s.size !== "insert" && !s.frame && !s.locked) add("T_FRAMING_BY_HAND", `${tag} has a hero but no "frame": a hand-typed camera is how framing gets messy`, `use "frame": {"on": "${s.hero}", "size": "wide|medium|close"}: the system puts the head on the upper third with lead room and never crops a face`);
    const [dz, dp] = cameraTravel(s, L);
    if (s.locked) locked++;
    else {
      if (dz < L.min_zoom && dp < L.min_pan) add("T_CAM_STATIC", `${tag} camera barely moves (zoom ${dz.toFixed(2)}, pan ${Math.round(dp)} px); this tempo needs at least ${L.min_zoom} zoom or ${L.min_pan} px (${why})`, `add "move": "push_in" | "pan_l" | "pan_r" | "drift" | "orbit" | "rise" (sizes come from the tempo), or "frame_to"; "locked": true only for a held beat`);
      const span = Math.max(0.05, (s.camera_to ? (s.camera_to.t1 ?? 1) - (s.camera_to.t0 ?? 0) : 1)) * dur;
      const vz = dz / span, vp = dp / span;
      if (vz > L.cam_zoom_per_s * 1.0001) add("T_CAM_ZOOM_FAST", `${tag} camera zooms ${vz.toFixed(2)}/s, this tempo allows ${L.cam_zoom_per_s}/s (${why})`, "a gentler move or a longer shot");
      if (vp > L.cam_pan_px_per_s * 1.0001) add("T_CAM_PAN_FAST", `${tag} camera pans ${Math.round(vp)} px/s, this tempo allows ${L.cam_pan_px_per_s} px/s (${why})`, "a shorter pan or a longer shot");
    }
    if (s.move === "whip" && pace < T.whip_min_pace) add("T_WHIP_SLOW", `${tag} a whip move in a slow passage (pace ${L.pace} < ${T.whip_min_pace})`, "use pan_l / drift / orbit here; whips belong to fast, funny beats");
    for (const k of [s.camera_to?.ease, s.ease, ...(s.camera_path ?? []).map((x) => x.ease)]) if (k && !L.eases.includes(k)) add("T_EASE", `${tag} camera ease "${k}" does not fit this tempo (${why})`, `use one of: ${L.eases.join(", ")}`);
    if (s.handheld != null && s.handheld > L.handheld_max) add("T_HANDHELD", `${tag} handheld ${s.handheld} px shakes more than this tempo allows (${L.handheld_max}) (${why})`, `handheld <= ${L.handheld_max}, or omit it for the tempo default (${L.handheld_default})`);
    const walk = (items) => { for (const it of items ?? []) { visit(it); if (it.contents) walk(it.contents); } };
    const spoken = new Map();
    for (const b of beatsOfShot(episode, s)) if (b.speaker !== "narrator") { if (!spoken.has(b.speaker)) spoken.set(b.speaker, []); spoken.get(b.speaker).push(b.emotion); }
    const visit = (it) => {
      for (const tw of it.tween ?? []) {
        const span = Math.max(0.05, (tw.t1 ?? 1) - (tw.t0 ?? 0)) * dur;
        if (["x", "foot", "y"].includes(tw.prop) && typeof (tw.from ?? it[tw.prop]) === "number") {
          const v = Math.abs(tw.to - (tw.from ?? it[tw.prop])) / span;
          if (v > L.actor_px_per_s * 1.0001) add("T_ACTOR_FAST", `${tag} "${it.id ?? it.who ?? it.type}" moves ${Math.round(v)} px/s, this tempo allows ${L.actor_px_per_s} px/s (${why})`, "a shorter move or a longer t0..t1 window");
        }
        if (tw.ease && !L.eases.includes(tw.ease) && ["x", "foot", "y", "s"].includes(tw.prop)) add("T_EASE", `${tag} "${it.id ?? it.who ?? it.type}" ${tw.prop} ease "${tw.ease}" does not fit this tempo (${why})`, `use one of: ${L.eases.join(", ")}`);
      }
      if (it.type === "actor" && spoken.has(it.who) && !s.contrast) {
        const exprs = [it.expr, ...(it.keys ?? []).map((k) => k.set?.expr)].filter(Boolean);
        for (const emo of spoken.get(it.who)) for (const e of exprs) if ((T.expr_against[emo] ?? []).includes(e)) add("T_EXPR_AGAINST", `${tag}: ${it.who} says a "${emo}" line with face "${e}"`, `change the face (expr) to fit the line, or set "contrast": true on the shot when the clash is the point (the honest-shadow idea)`);
      }
    };
    walk(s.items);
    if (s.transition && s.transition !== "cut" && s.transition_frames != null) {
      const [a, b] = L.dissolve_frames;
      if (s.transition_frames < a - 1 || s.transition_frames > b + 1) add("T_TRANSITION", `${tag} ${s.transition} lasts ${s.transition_frames} frames, this tempo wants ${a}-${b} (${why})`, `transition_frames ${a}-${b}, or omit it for the tempo default`);
    }
    if (s.transition === "whip_l" && pace < T.whip_min_pace) add("T_WHIP_SLOW", `${tag} a whip transition in a slow passage (pace ${L.pace})`, "use slide_l / slide_r / dissolve / zoom_through here");
  });
  if (shots.length > 4 && locked / shots.length > T.locked_max_share + 1e-9) add("T_TOO_MANY_LOCKED", `${locked} of ${shots.length} shots have a locked camera (max ${Math.round(T.locked_max_share * 100)} %)`, "give the others a camera move: the world must move");
  const mood = board.audio?.mood;
  if (mood && !G.moods.includes(mood)) add("T_MUSIC_MOOD", `audio.mood "${mood}" does not fit a ${arc.genre} story`, `use one of: ${G.moods.join(", ")}`);
  if (n && wordsDoc) {
    const mean = total / n;
    if (mean < G.mean_shot_s[0] - 0.05 || mean > G.mean_shot_s[1] + 0.05) add("T_MEAN_SHOT", `mean shot ${mean.toFixed(2)} s, a ${arc.genre} story runs ${G.mean_shot_s[0]}-${G.mean_shot_s[1]} s`, mean > G.mean_shot_s[1] ? "more shots (split long ones)" : "fewer, longer shots");
  }
  return probs;
}

/** What the renderer and mixer need per shot (written into build/timeline.json). */
export function tempoForShot(arc, episode, shot) {
  const T = loadTempo();
  const L = tempoAt(shotPace(arc.genre, episode, shot), T);
  return { pace: L.pace, handheld: L.handheld_default, idle_rate: L.idle_rate, idle_amp: L.idle_amp, ease: L.eases[0], dissolve_frames: Math.round((L.dissolve_frames[0] + L.dissolve_frames[1]) / 2), cam_zoom: L.cam_zoom, cam_pan: L.cam_pan, motes: Math.round(L.motes) };
}

/** The whole story's pace for the music (mean of the shots). */
export function storyBpmMul(arc, episode, shots) {
  const T = loadTempo();
  const p = shots.map((s) => shotPace(arc.genre, episode, s));
  const mean = p.reduce((a, b) => a + b, 0) / Math.max(1, p.length);
  const L = tempoAt(mean, T);
  return { pace: L.pace, bpm_mul: +lerp(T.slow.bpm_mul, T.fast.bpm_mul, L.t).toFixed(3) };
}
