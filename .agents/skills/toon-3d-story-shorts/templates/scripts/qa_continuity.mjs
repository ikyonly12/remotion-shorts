#!/usr/bin/env node
/**
 * qa_continuity.mjs — engine-independent continuity gate (style-lab references/CONTINUITY_RULES.md).
 * Checks a NORMALIZED BOARD (data, never pixels). Each style supplies an adapter; this file ships the adapter for the
 * paper-world 3D scene graph (scene.json: places, cast, props, beats, shots).
 *
 *   CONT_CAST_ON_SCREEN  every speaker / named character of a beat is drawn in one of its shots, or declared off_screen
 *   CONT_VEHICLE_RIDER   a moving vehicle has its rider seated (cast mode "ride" with rides=<vehicle>)
 *   CONT_SCENE_TIME      inside one place time only moves forward (day -> night); going back needs a time transition
 *   CONT_PROP_STATE      a prop keeps its state until a declared event changes it
 *   CONT_COSTUME         a character keeps the same costume unless a costume_change is declared
 *   CONT_SCREEN_DIR      a travelling character keeps its screen direction across consecutive shots of one place
 *   CONT_PLACE_CHANGE    a change of place uses a transition built for it (never a hard cut)
 *   CONT_LOOP            a looping piece ends on the opening composition (place, cast, camera)
 *
 *   node scripts/qa_continuity.mjs [scene.json]   (default: src/lab/paperworld/scene.json)   exit 1 on findings
 *   node scripts/qa_continuity.mjs --self-test     one broken variant per rule must fail with its own CODE
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const PLACE_TRANSITIONS = ["dissolve", "push_through", "card", "wipe_object", "scale_change", "gunungan", "loop", "none"];
// gunungan: the wayang tree of life closes one scene and opens the next (place AND time may change behind it)
export const TIME_TRANSITIONS = ["push_through", "card", "dissolve_time", "gunungan", "loop"];
const TIME_ORDER = { dawn: 0, day: 1, dusk: 2, night: 3 };

// ------------------------------------------------------------------ adapter: paper-world scene.json -> board
export function adaptPaperScene(scene) {
  const shots = scene.shots.map((s) => {
    const cam = s.camera?.from;
    let right = null;
    if (cam) {
      const fx = cam.look[0] - cam.pos[0], fz = cam.look[2] - cam.pos[2];
      const n = Math.hypot(fx, fz) || 1;
      right = [-fz / n, fx / n]; // camera right on the ground plane
    }
    return {
      id: s.id, place: s.place, time: s.time, transition: s.transition ?? "cut", loop_of: s.loop_of ?? null,
      camera: s.camera,
      cast: (s.cast ?? []).map((c) => {
        let screen_dir = null;
        if (c.mode === "walk" && right) {
          const d = Math.sin(c.yaw) * right[0] + Math.cos(c.yaw) * right[1];
          screen_dir = Math.abs(d) < 0.35 ? (c.facing === "away" ? "away" : "toward") : d > 0 ? "R" : "L";
        }
        return { who: c.who, costume: c.costume ?? "default", mode: c.mode, rides: c.rides ?? null, pos: c.pos, screen_dir };
      }),
      props: s.props ?? [], events: s.events ?? [], vehicles: s.vehicles ?? [],
      off_screen: s.off_screen ?? [], costume_change: s.costume_change ?? [],
    };
  });
  return { loop: !!scene.loop, beats: scene.beats ?? [], props: scene.props ?? [], shots };
}

// ------------------------------------------------------------------ rules (board only)
export function checkBoard(b) {
  const out = [];
  const F = (code, where, what, fix) => out.push({ code, where, what, fix });
  const byId = new Map(b.shots.map((s) => [s.id, s]));
  // CONT_CAST_ON_SCREEN
  for (const beat of b.beats) {
    const need = new Set([...(beat.names ?? []), ...(beat.speaker && beat.speaker !== "narrator" ? [beat.speaker] : [])]);
    for (const who of need) {
      const shown = (beat.shots ?? []).some((id) => byId.get(id)?.cast.some((c) => c.who === who) || byId.get(id)?.off_screen.some((o) => o.who === who && o.why));
      if (!shown) F("CONT_CAST_ON_SCREEN", `beat ${beat.id}`, `"${who}" speaks or is named but is in none of shots ${beat.shots?.join(",")}`, `draw ${who} in one of those shots, or declare off_screen [{who, why}]`);
    }
  }
  // CONT_VEHICLE_RIDER
  for (const s of b.shots) for (const v of s.vehicles) {
    if (v.moving && !s.cast.some((c) => c.mode === "ride" && c.rides === v.id)) F("CONT_VEHICLE_RIDER", `shot ${s.id}`, `vehicle "${v.id}" moves with nobody riding it`, `seat ${v.rider ?? "<who>"} on ${v.id} (mode ride, rides ${v.id}) or stop the vehicle`);
  }
  // CONT_SCENE_TIME
  const lastTime = new Map();
  for (const s of b.shots) {
    const prev = lastTime.get(s.place);
    if (prev != null && TIME_ORDER[s.time] < TIME_ORDER[prev] && !TIME_TRANSITIONS.includes(s.transition)) F("CONT_SCENE_TIME", `shot ${s.id}`, `${s.place} goes back from ${prev} to ${s.time} with transition "${s.transition}"`, `use a time transition (${TIME_TRANSITIONS.join("|")}) or keep ${prev}`);
    lastTime.set(s.place, s.time);
  }
  // CONT_PROP_STATE
  const state = new Map(b.props.map((p) => [p.id, p.initial]));
  for (const s of b.shots) {
    for (const e of s.events) state.set(e.prop, e.to);
    for (const p of s.props) {
      const known = state.get(p.id);
      if (known != null && known !== p.state) F("CONT_PROP_STATE", `shot ${s.id}`, `prop "${p.id}" is "${p.state}" but was "${known}" with no event`, `declare events: [{at, prop: "${p.id}", to: "${p.state}"}] or keep "${known}"`);
      state.set(p.id, p.state);
    }
  }
  // CONT_COSTUME
  const costume = new Map();
  for (const s of b.shots) {
    for (const ch of s.costume_change) if (ch.why) costume.set(ch.who, ch.to);
    for (const c of s.cast) {
      const k = costume.get(c.who);
      if (k != null && k !== c.costume) F("CONT_COSTUME", `shot ${s.id}`, `"${c.who}" wears "${c.costume}", earlier "${k}"`, `declare costume_change [{who, to, why}] or keep "${k}"`);
      if (k == null) costume.set(c.who, c.costume);
    }
  }
  // CONT_SCREEN_DIR + CONT_PLACE_CHANGE
  for (let i = 1; i < b.shots.length; i++) {
    const a = b.shots[i - 1], s = b.shots[i];
    if (a.place !== s.place && !PLACE_TRANSITIONS.includes(s.transition)) F("CONT_PLACE_CHANGE", `shot ${s.id}`, `place ${a.place} -> ${s.place} with transition "${s.transition}"`, `use ${PLACE_TRANSITIONS.filter((t) => t !== "none").join("|")}`);
    if (a.place === s.place) for (const c of s.cast) {
      const pc = a.cast.find((x) => x.who === c.who);
      if (pc && ["L", "R"].includes(pc.screen_dir) && ["L", "R"].includes(c.screen_dir) && pc.screen_dir !== c.screen_dir) F("CONT_SCREEN_DIR", `shot ${a.id}->${s.id}`, `"${c.who}" walks screen-${pc.screen_dir} then screen-${c.screen_dir}`, "flip the facing / camera side, or insert a neutral (toward/away) shot");
    }
  }
  // CONT_LOOP
  if (b.loop) {
    const first = b.shots[0], last = b.shots[b.shots.length - 1];
    const near = (p, q) => p && q && p.every((x, i) => Math.abs(x - q[i]) < 0.05);
    const sameCast = first.cast.length === last.cast.length && first.cast.every((c) => last.cast.some((d) => d.who === c.who && near(c.pos, d.pos)));
    if (last.loop_of !== first.id || last.place !== first.place || !sameCast || !near(last.camera?.to?.pos, first.camera?.from?.pos) || !near(last.camera?.to?.look, first.camera?.from?.look))
      F("CONT_LOOP", `shot ${last.id}`, "loop does not end on the opening composition (loop_of, place, cast positions, camera end = opening camera start)", `end shot ${last.id} on shot ${first.id}'s place, cast and camera.from`);
  }
  return out;
}

// ------------------------------------------------------------------ CLI
const loadScene = (p) => JSON.parse(fs.readFileSync(path.resolve(ROOT, p), "utf8"));

function selfTest() {
  const base = loadScene("src/lab/paperworld/scene.json");
  const C = (o) => JSON.parse(JSON.stringify(o));
  const cases = [
    ["CONT_CAST_ON_SCREEN", (s) => { s.shots[0].cast = [{ ...s.shots[0].cast[0], who: "someone_else" }]; s.shots[1].cast = [{ ...s.shots[1].cast[0], who: "someone_else" }]; }],
    ["CONT_VEHICLE_RIDER", (s) => { s.shots[1].vehicles = [{ id: "bike", moving: true, rider: "kid" }]; }],
    ["CONT_SCENE_TIME", (s) => { s.shots[5].transition = "dissolve"; }],
    ["CONT_PROP_STATE", (s) => { s.shots[2].events = []; }],
    ["CONT_COSTUME", (s) => { s.shots[3].cast[0].costume = "raincoat"; }],
    ["CONT_SCREEN_DIR", (s) => { s.shots[0].cast[0] = { ...s.shots[0].cast[0], mode: "walk", yaw: 1.57 }; s.shots[1].cast[0] = { ...s.shots[1].cast[0], mode: "walk", yaw: -1.57, facing: undefined }; s.shots[1].camera = C(s.shots[0].camera); }],
    ["CONT_PLACE_CHANGE", (s) => { s.shots[2].transition = "cut"; }],
    ["CONT_LOOP", (s) => { s.shots[6].camera.to.pos = [3, 3, 3]; }],
  ];
  let bad = 0;
  for (const [code, mutate] of cases) {
    const s = C(base);
    mutate(s);
    const got = checkBoard(adaptPaperScene(s)).map((f) => f.code);
    const ok = got.includes(code);
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${code} <- ${got.join(",") || "(nothing)"}`);
  }
  // declared exceptions must pass
  const okCases = [
    ["off_screen declared", (s) => { s.shots[0].cast = [{ ...s.shots[0].cast[0], who: "x" }]; s.shots[1].cast = [{ ...s.shots[1].cast[0], who: "x" }]; s.shots[1].off_screen = [{ who: "kid", why: "inside the house, heard only" }]; s.shots[6].cast = [{ ...s.shots[6].cast[0], who: "x" }]; }],
    ["rider seated", (s) => { s.shots[1].vehicles = [{ id: "bike", moving: true }]; s.shots[1].cast[0].mode = "ride"; s.shots[1].cast[0].rides = "bike"; }],
    ["costume change declared", (s) => { s.shots[3].cast[0].costume = "raincoat"; s.shots[3].costume_change = [{ who: "kid", to: "raincoat", why: "rain" }]; for (const k of [4, 5, 6]) s.shots[k].cast[0].costume = "raincoat"; }],
  ];
  for (const [name, mutate] of okCases) {
    const s = C(base);
    mutate(s);
    const got = checkBoard(adaptPaperScene(s)).map((f) => f.code);
    if (got.length) bad++;
    console.log(`${got.length ? "FAIL" : "ok  "} exception "${name}" passes <- ${got.join(",") || "(clean)"}`);
  }
  const clean = checkBoard(adaptPaperScene(base));
  if (clean.length) { bad++; console.log("FAIL clean fixture:", clean); } else console.log("ok   clean fixture passes");
  console.log(bad ? `[CONTINUITY SELF-TEST FAIL] ${bad}` : `[CONTINUITY SELF-TEST PASS] ${cases.length} broken + ${okCases.length} declared + 1 clean`);
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--self-test")) selfTest();
  else {
    const file = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "src/lab/paperworld/scene.json";
    const f = checkBoard(adaptPaperScene(loadScene(file)));
    for (const x of f) console.log(`${x.code} ${x.where}: ${x.what}\n  FIX: ${x.fix}`);
    console.log(f.length ? `[CONTINUITY FAIL] ${f.length} finding(s) in ${file}` : `[CONTINUITY PASS] ${file}: 8 rules`);
    process.exit(f.length ? 1 : 0);
  }
}
