// Episode structure metrics + template similarity (static analysis of src/series/<slug>, no rendering).
// Shared by scripts/audit_repetition.mjs, scripts/qa_story_variety.mjs and scripts/plan_episode.mjs.
import fs from "node:fs";
import path from "node:path";

export const CAM_FNS = [
  "crashZoomShot", "orbitArcShot", "followTrackShot", "parallaxRevealShot", "rackFocusDof",
  "craneSweepShot", "macroInsertShot", "dutchReactionShot", "lowRevealShot", "speakerCloseShot",
  "twoShotDialogue", "cutawayBrollShot", "fullCam", "driftCam", "overShoulderShot", "whipPanMix",
];

const read = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "");
export const readJson = (p) => { try { return JSON.parse(read(p)); } catch { return null; } };
export const isNarratorKey = (s) => /^narr?ator$/.test(s);

export const cosine = (a, b) => {
  let d = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na && nb ? d / Math.sqrt(na * nb) : 0;
};
export const jaccard = (A, B) => {
  const a = new Set(A), b = new Set(B);
  const inter = [...a].filter((x) => b.has(x)).length;
  const uni = new Set([...a, ...b]).size;
  return uni ? inter / uni : 0;
};

/** Measure one episode folder. Returns null when it has no story.ts or voice/lines.json (not measurable yet). */
export function measureEpisode(seriesDir, slug) {
  const dir = path.join(seriesDir, slug);
  const story = read(path.join(dir, "story.ts"));
  const lines = readJson(path.join(dir, "voice", "lines.json"));
  if (!story || !lines) return null;

  const total = Number((story.match(/export const TOTAL\s*=\s*(\d+)/) || [])[1] || 0);
  const shots = [];
  const re = /\{\s*id:\s*(\d+)\s*,\s*a:\s*(\d+)\s*,\s*b:\s*(\d+|TOTAL(?:_FRAMES)?)[^}]*?scene:\s*"([^"]+)"/g;
  for (let m; (m = re.exec(story)); ) {
    shots.push({ id: +m[1], a: +m[2], b: /^\d+$/.test(m[3]) ? +m[3] : total, scene: m[4] });
  }
  const dur = total || (shots.length ? shots[shots.length - 1].b : 0);
  const sceneFrames = {};
  for (const s of shots) sceneFrames[s.scene] = (sceneFrames[s.scene] || 0) + (s.b - s.a);
  const sceneNames = Object.keys(sceneFrames).sort((x, y) => sceneFrames[y] - sceneFrames[x]);
  const isCut = (n) => /cutaway/i.test(n);
  const cutShots = shots.filter((s) => isCut(s.scene));
  const cutFrames = cutShots.reduce((n, s) => n + (s.b - s.a), 0);
  const nonCutScenes = sceneNames.filter((n) => !isCut(n));
  // a cutaway "run" = consecutive shots in cutaway scenes (3 shots in a row = 1 cutaway block)
  let cutawayBlocks = 0;
  for (let i = 0; i < shots.length; i++) if (isCut(shots[i].scene) && (i === 0 || !isCut(shots[i - 1].scene))) cutawayBlocks++;

  const cam = CAM_FNS.map((f) => (story.match(new RegExp(`\\b${f}\\b`, "g")) || []).length);
  const camCalls = cam.map((n) => Math.max(0, n - 1));

  const speakers = {};
  const speeds = [];
  for (const l of lines.lines) {
    speakers[l.speaker] = l.voice || lines.default_voice;
    if (l.voice_settings?.speed) speeds.push(l.voice_settings.speed);
  }
  const roles = Object.keys(speakers).filter((s) => !isNarratorKey(s));
  const narratorKey = Object.keys(speakers).find(isNarratorKey);
  const words = lines.lines.map((l) => l.text).join(" ").split(/\s+/).filter(Boolean);

  return {
    slug,
    beats: lines.lines.length,
    words: words.length,
    shots: shots.length,
    durationS: dur ? +(dur / 30).toFixed(1) : null,
    meanShotS: shots.length && dur ? +(dur / 30 / shots.length).toFixed(2) : null,
    wordsPerS: dur ? +(words.length / (dur / 30)).toFixed(2) : null,
    scenes: sceneNames.length,
    locations: nonCutScenes.length,
    dominantScene: sceneNames[0] ?? null,
    dominantShare: dur ? +((sceneFrames[sceneNames[0]] || 0) / dur).toFixed(2) : null,
    cutawayShots: cutShots.length,
    cutawayBlocks,
    cutawayShare: dur ? +(cutFrames / dur).toFixed(2) : 0,
    cutawayStart: cutShots.length && dur ? +(cutShots[0].a / dur).toFixed(2) : null,
    camCalls,
    narratorVoice: narratorKey ? speakers[narratorKey] : null,
    hasNarrator: Boolean(narratorKey),
    roleVoices: roles.map((r) => speakers[r]),
    roles,
    avgSpeed: speeds.length ? +(speeds.reduce((a, b) => a + b, 0) / speeds.length).toFixed(2) : null,
    hookWords: lines.lines[0]?.text?.split(/\s+/).slice(0, 3).join(" ") ?? "",
  };
}

/** 0..1: how much two episodes share one TEMPLATE (shape), independent of topic. >= 0.60 = "same video, new topic". */
export function templateSimilarity(a, b) {
  const near = (x, y, tol) => (x != null && y != null && Math.abs(x - y) <= tol ? 1 : 0);
  const parts = {
    beats: near(a.beats, b.beats, 1),
    shots: near(a.shots, b.shots, 1),
    runtime: near(a.durationS, b.durationS, 6),
    cutawayPos: near(a.cutawayStart, b.cutawayStart, 0.12),
    oneLocation: a.dominantShare >= 0.7 && b.dominantShare >= 0.7 ? 1 : 0,
    camera: a.camCalls.some(Boolean) && b.camCalls.some(Boolean) ? cosine(a.camCalls, b.camCalls) : 0,
    narrator: a.narratorVoice && a.narratorVoice === b.narratorVoice ? 1 : 0,
    roleVoices: jaccard(a.roleVoices, b.roleVoices),
    roles: jaccard(a.roles, b.roles),
    speed: near(a.avgSpeed, b.avgSpeed, 0.03),
  };
  const w = { beats: 2, shots: 2, runtime: 1, cutawayPos: 1.5, oneLocation: 1.5, camera: 2, narrator: 1, roleVoices: 1.5, roles: 1, speed: 0.5 };
  let s = 0, ws = 0;
  for (const k of Object.keys(parts)) { s += parts[k] * w[k]; ws += w[k]; }
  return { score: +(s / ws).toFixed(2), parts };
}
