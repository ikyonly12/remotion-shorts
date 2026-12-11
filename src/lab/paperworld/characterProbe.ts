// T0 probe of the paper CAST (MASTER_PLAN phase 6, no WebGL): builds every proposed variant of every character with the
// REAL engine (src/core/paperCharacter.ts) and frames it in the 3/4 close-up the reference uses for character beats
// (config/paper_characters.json "probe"), then runs the shared frame probe (src/core/paperFrameProbe.ts) on it.
// Bundled and run by scripts/qa_paper_character.mjs (also --self-test, --sheet).
import * as THREE from "three";
import { createPaperKit, resolvePaperLook } from "../../core/paperWorld";
import { type FrameStats, type SceneBands, checkRigs, checkShotFrames, probeFrame, tagRole } from "../../core/paperFrameProbe";
import {
  type ActionDef, type CastDoc, type CharPose, type Character, type DialogueWord, type V3, type Variant, CAST, buildCharacter, buildVariantSheet, dialogueFace, dialoguePose, faceAtlas, projectCharacterPolys, proposeVariants, selectedVariant, validateCast,
} from "../../core/paperCharacter";
import fixtureJson from "./dialogue_fixture.json";

export type Issue = { code: string; msg: string; where?: string; frame?: number; finding?: string[] };
/** MASTER_PLAN findings each cast code answers (the phase verdict reads them) */
export const CAST_FINDINGS: Record<string, string[]> = {
  PAPER_CHAR_SCHEMA: ["D5"], PAPER_GENDER_CUE: ["D5"], PAPER_VARIANT_COUNT: ["D8"], PAPER_VARIANT_TOO_SIMILAR: ["D8"], PAPER_CAST_SELECTED_UNKNOWN: ["D8"],
  PAPER_CAST_UNSELECTED: ["D8"], PAPER_ACTION_LOOP_POP: ["D3"], PAPER_CAST_NONDETERMINISTIC: ["D5"], PAPER_FACE_PRINT_LOW: ["D1"],
  PAPER_LIP_FROZEN: ["D1", "D3"], PAPER_LIP_LEAK: ["D1", "D3"], PAPER_EXPRESSION_MISMATCH: ["D1"], PAPER_EMOTION_UNMAPPED: ["D1"], PAPER_JAW_INVERTED: ["D1"],
};
export { CAST, proposeVariants, validateCast };

/** the probe-frame findings a character close-up owns (composition / light / world life belong to the scene gates) */
const CLOSEUP_CODES = new Set(["PAPER_CAST_TOO_SMALL", "PAPER_FACE_AWAY", "PAPER_FACE_UNREADABLE", "PAPER_FACE_BLANK", "PAPER_HERO_FACETED", "PAPER_CAST_STATIC", "PAPER_STRAY_CARD"]);

let KIT: ReturnType<typeof createPaperKit> | null = null;
const kit = () => (KIT ??= createPaperKit(resolvePaperLook()));

/** 3/4 close-up of one character: camera az/el from the face direction, distance so the body fills frame_h_share */
export function closeupCamera(ch: Character, doc: CastDoc = CAST): THREE.PerspectiveCamera {
  const p = doc.probe;
  const cam = new THREE.PerspectiveCamera(p.fov, 1080 / 1920, 0.01, 200);
  ch.root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(ch.root);
  const c = box.getCenter(new THREE.Vector3()), h = Math.max(1e-3, box.max.y - box.min.y);
  const dist = h / p.frame_h_share / (2 * Math.tan(THREE.MathUtils.degToRad(p.fov / 2)));
  const az = THREE.MathUtils.degToRad(p.az_deg), el = THREE.MathUtils.degToRad(p.el_deg);
  cam.position.set(c.x + Math.sin(az) * Math.cos(el) * dist, c.y + Math.sin(el) * dist, c.z + Math.cos(az) * Math.cos(el) * dist);
  cam.lookAt(c);
  cam.updateProjectionMatrix();
  return cam;
}

/** one variant x one action: sampled frames over the action loop -> close-up issues */
export function probeAction(charId: string, v: Variant, action: string, b: SceneBands, doc: CastDoc = CAST, tamper?: (ch: Character) => void): { issues: Issue[]; stats: FrameStats[] } {
  const ch = buildCharacter(kit(), charId, { variant: v, sheet: true }, doc);
  tamper?.(ch);
  const scene = new THREE.Scene();
  scene.add(tagRole(ch.root, "lead"));
  const a = doc.actions[ch.plan][action];
  ch.pose({ action, t: 0 });
  const cam = closeupCamera(ch, doc);   // framed once at the loop start: the lens holds while the character acts
  const stats: FrameStats[] = [];
  const n = doc.probe.samples;
  for (let i = 0; i < n; i++) {
    const t = (a.loop_s * i) / n;
    ch.pose({ action, t, blink: false });
    tamper?.(ch);
    stats.push(probeFrame(scene, cam, Math.round(t * doc.probe.fps), b));
  }
  const where = `${v.id} ${action}`;
  const issues: Issue[] = checkShotFrames(stats, b, { shot: where, subjectShot: false, leadShot: true, night: false })
    .filter((x) => CLOSEUP_CODES.has(x.code) && (x.code !== "PAPER_CAST_STATIC" || a.acting))
    .map((x) => ({ code: x.code, msg: x.msg, where, frame: x.frame, finding: x.finding }));
  // the printed face must hold its detail at the close-up: atlas cell >= the head's pixel height
  // (measured on the face card itself: hair, hats and braids around it carry no print)
  let headPx = 0;
  for (let i = 0; i < n; i++) {
    ch.pose({ action, t: (a.loop_s * i) / n, blink: false });
    tamper?.(ch);
    ch.root.updateMatrixWorld(true);
    const f = ch.head.getObjectByName("face");
    if (!f) continue;
    const bx = new THREE.Box3().setFromObject(f), ys: number[] = [];
    for (const x of [bx.min.x, bx.max.x]) for (const y of [bx.min.y, bx.max.y]) for (const z of [bx.min.z, bx.max.z]) ys.push(new THREE.Vector3(x, y, z).project(cam).y);
    headPx = Math.max(headPx, ((Math.max(...ys) - Math.min(...ys)) / 2) * 1920);
  }
  if (headPx > doc.face_print.cell_px) issues.push({ code: "PAPER_FACE_PRINT_LOW", where, msg: `${where}: the printed face is ${headPx.toFixed(0)} px tall at the close-up but a face cell is ${doc.face_print.cell_px} px: the print blurs — FIX: face_print.cell_px >= ${Math.ceil(headPx / 128) * 128}` });
  ch.pose({ action, t: 0 });
  issues.push(...checkRigs(scene, b, 0).map((x) => ({ code: x.code, msg: `${where}: ${x.msg}`, where, finding: x.finding })));
  return { issues, stats };
}

/** stable fingerprint of a built rig (names, joint count, mesh count, rounded bounds): the same data builds the same rig */
export function rigFingerprint(ch: Character): string {
  ch.root.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(ch.root);
  let meshes = 0;
  const names: string[] = [];
  ch.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) meshes++; if (o.name) names.push(o.name); });
  return JSON.stringify({ meshes, names, joints: Object.keys(ch.joints).length, b: [b.min.toArray(), b.max.toArray()].flat().map((x) => +x.toFixed(4)) });
}

/** the whole cast gate: schema, determinism, every variant x every action in the close-up */
export function runCast(b: SceneBands, doc: CastDoc = CAST, opts: { actions?: "acting" | "all" } = {}): { issues: Issue[]; rows: { id: string; action: string; facing: number; headH: number; leadH: number; moving: number }[] } {
  const issues: Issue[] = validateCast(doc).map((x) => ({ code: x.code, msg: `${x.where}: ${x.msg}`, where: x.where }));
  const rows: { id: string; action: string; facing: number; headH: number; leadH: number; moving: number }[] = [];
  const tag = () => { for (const i of issues) i.finding ??= CAST_FINDINGS[i.code]; return { issues, rows }; };
  if (issues.some((x) => x.code === "PAPER_CHAR_SCHEMA")) return tag();
  for (const id of Object.keys(doc.characters)) {
    const vars = proposeVariants(id, doc);
    if (JSON.stringify(vars.map((v) => v.picks)) !== JSON.stringify(proposeVariants(id, doc).map((v) => v.picks))) issues.push({ code: "PAPER_CAST_NONDETERMINISTIC", where: id, msg: `${id}: two proposals of the same data differ` });
    for (const v of vars) {
      const f1 = rigFingerprint(buildCharacter(kit(), id, { variant: v, sheet: true }, doc)), f2 = rigFingerprint(buildCharacter(kit(), id, { variant: v, sheet: true }, doc));
      if (f1 !== f2) issues.push({ code: "PAPER_CAST_NONDETERMINISTIC", where: v.id, msg: `${v.id}: two builds of the same variant differ` });
      const plan = doc.characters[id].plan;
      for (const [action, a] of Object.entries(doc.actions[plan])) {
        if (opts.actions !== "all" && !a.acting && action !== "idle") continue;
        const r = probeAction(id, v, action, b, doc);
        issues.push(...r.issues);
        const lim = r.stats.map((s) => s.limbs);
        const moving = Object.keys(lim[0] ?? {}).filter((k) => [0, 1, 2].some((c) => Math.max(...lim.map((l) => l[k]?.[c] ?? 0)) - Math.min(...lim.map((l) => l[k]?.[c] ?? 0)) >= b.cast_limb_rad)).length;
        rows.push({ id: v.id, action, facing: Math.min(...r.stats.map((s) => s.facing ?? 1)), headH: Math.min(...r.stats.map((s) => s.headH ?? 0)), leadH: Math.min(...r.stats.map((s) => s.leadH ?? 0)), moving });
      }
    }
  }
  // scenes may only build the user's pick: an unselected character fails loudly (principle 6, user decision 2026-12-11)
  for (const id of Object.keys(doc.characters)) {
    try { buildCharacter(kit(), id, {}, doc); } catch (e) {
      const m = (e as Error).message, code = /\[(PAPER_[A-Z_]+)\]/.exec(m)?.[1] ?? "PAPER_CHAR_SCHEMA";
      issues.push({ code, where: id, msg: m });
    }
  }
  return tag();
}

// ---------------------------------------------------------------- dialogue: lips follow the speaker's words, face the line's emotion
export const DIALOGUE_FIXTURE: DialogueWord[] = (fixtureJson as { words: DialogueWord[] }).words;
export type DialogueRow = { id: string; words: number; speakingFrames: number; openShare: number; mouths: string[]; expressions: string[] };
/**
 * Every cast member with a pick, posed through dialoguePose() at probe fps over a words.json track (the gate fixture or
 * an episode's voice/words.json). `tamper` edits the pose fields (self-tests).
 */
/** a hinged jaw (bird "beak_lo") must swing DOWN when the mouth opens, never up over the eyes */
export function jawCheck(ch: Character, doc: CastDoc = CAST, tamper?: (ch: Character) => void): Issue[] {
  const jaw = ch.root.getObjectByName("beak_lo");
  if (!jaw) return [];
  const fp = doc.face_print, mouths = Object.keys(fp.mouths);
  const widest = mouths.reduce((a, m) => (fp.mouths[m].open > fp.mouths[a].open ? m : a), mouths[0]);
  const low = (mouth: string) => { ch.pose({ action: "idle", t: 0, mouth, talking: false, blink: false }); tamper?.(ch); ch.root.updateMatrixWorld(true); return new THREE.Box3().setFromObject(jaw); };
  const shut = low(doc.dialogue.rest_mouth), open = low(widest);
  if (open.min.y < shut.min.y - 1e-4) return [];
  return [{ code: "PAPER_JAW_INVERTED", where: ch.id, msg: `${ch.id}: the lower jaw rises when the mouth opens ("${widest}": lowest point ${open.min.y.toFixed(3)} vs shut ${shut.min.y.toFixed(3)}): it swings up over the face — FIX: open the hinge downward`, finding: CAST_FINDINGS.PAPER_JAW_INVERTED }];
}
export function runDialogue(words: readonly DialogueWord[] = DIALOGUE_FIXTURE, doc: CastDoc = CAST, tamper?: (p: CharPose, id: string) => void): { issues: Issue[]; rows: DialogueRow[] } {
  const issues: Issue[] = [], rows: DialogueRow[] = [];
  const d = doc.dialogue, fps = doc.probe.fps, rest = d.rest_mouth;
  const end = Math.max(0, ...words.map((w) => w.e)) + d.line_hold_s + 0.5;
  const cast = Object.keys(doc.characters).filter((id) => doc.selected[id]);
  for (const emo of new Set(words.filter((w) => w.speaker && cast.includes(w.speaker) && w.emotion !== undefined).map((w) => w.emotion!)))
    if (!d.emotion[emo]) issues.push({ code: "PAPER_EMOTION_UNMAPPED", where: `dialogue.emotion.${emo}`, msg: `line emotion "${emo}" has no face in config dialogue.emotion: it would play as "${d.fallback}" — FIX: map it to an expression (and vowel_mouth if the voice is loud / hushed)` });
  for (const id of cast) {
    const mine = words.filter((w) => w.speaker === id);
    if (!mine.length) continue;
    const ch = buildCharacter(kit(), id, {}, doc);
    issues.push(...jawCheck(ch, doc));
    const frames: { t: number; mouth: string; expression: string; f: ReturnType<typeof dialogueFace> }[] = [];
    for (let i = 0; i <= Math.ceil(end * fps); i++) {
      const t = i / fps, f = dialogueFace(t, words, id, doc);
      const p: CharPose = { action: "idle", t, blink: false, ...dialoguePose(t, words, id, doc) };
      tamper?.(p, id);
      const r = ch.pose(p);
      frames.push({ t, mouth: r.mouth, expression: r.expression, f });
    }
    const leak = frames.filter((x) => !x.f.speaking && x.mouth !== rest);
    if (leak.length) issues.push({ code: "PAPER_LIP_LEAK", where: id, frame: Math.round(leak[0].t * fps), msg: `${id}: the mouth moves on ${leak.length} frame(s) where ${id} says nothing (first f${Math.round(leak[0].t * fps)}): another speaker's or the narrator's words drive it — FIX: pose with dialoguePose(t, words, "${id}")` });
    let frozen = 0, firstFrozen = "";
    for (const w of mine) {
      if (w.e - w.s < 2 * d.syllable_s || !/[\p{L}\p{N}]/u.test(w.word)) continue;
      const inW = frames.filter((x) => x.t >= w.s && x.t <= w.e);
      if (new Set(inW.map((x) => x.mouth)).size < 2 || !inW.some((x) => x.mouth !== rest)) { frozen++; firstFrozen ||= `"${w.word}" @ ${w.s.toFixed(2)} s`; }
    }
    if (frozen) issues.push({ code: "PAPER_LIP_FROZEN", where: id, msg: `${id}: the mouth does not open and close on ${frozen} spoken word(s) (first ${firstFrozen}) — FIX: explicit mouth from dialoguePose (not a fixed action mouth / talk cycle)` });
    const wrong = frames.filter((x) => x.f.inLine && x.f.expression && x.expression !== x.f.expression);
    if (wrong.length) issues.push({ code: "PAPER_EXPRESSION_MISMATCH", where: id, frame: Math.round(wrong[0].t * fps), msg: `${id}: on ${wrong.length} frame(s) of a spoken line the face shows "${wrong[0].expression}" instead of "${wrong[0].f.expression}" (line emotion "${wrong[0].f.emotion}") — FIX: pass dialoguePose's expression to pose()` });
    const speaking = frames.filter((x) => x.f.speaking);
    rows.push({ id, words: mine.length, speakingFrames: speaking.length, openShare: speaking.length ? speaking.filter((x) => x.mouth !== rest).length / speaking.length : 0, mouths: [...new Set(speaking.map((x) => x.mouth))], expressions: [...new Set(frames.filter((x) => x.f.inLine).map((x) => x.expression))] });
  }
  for (const i of issues) i.finding ??= CAST_FINDINGS[i.code];
  return { issues, rows };
}

// ---------------------------------------------------------------- variant sheet (flat vector preview, not a still)
export type SheetPanel = { char: string; id: string; letter: string; labels: string[]; picks: Record<string, string>; polys: ReturnType<typeof projectCharacterPolys> };
export function sheetPanels(charId: string, W: number, H: number, doc: CastDoc = CAST, pose = { action: "idle", t: 0.4 }): SheetPanel[] {
  const sh = buildVariantSheet(kit(), charId, pose, doc);
  return sh.chars.map((ch, i) => {
    const v = sh.variants[i];
    ch.root.position.set(0, 0, 0);
    ch.pose({ ...pose, blink: false });
    const s = doc.sheet;
    const cam = closeupCamera(ch, { ...doc, probe: { ...doc.probe, az_deg: s.az_deg, el_deg: s.el_deg } });
    return { char: charId, id: v.id, letter: v.letter, labels: v.labels, picks: v.picks, polys: projectCharacterPolys(ch.root, cam, W, H) };
  });
}
/** the picked variant (config "selected") in every action of its plan, posed at the key that moves furthest from the action's
 *  first key: the action board iky checks before the travel scene uses the cast (flat preview, not a still) */
export function actionPanels(charId: string, W: number, H: number, doc: CastDoc = CAST): SheetPanel[] {
  const v = selectedVariant(charId, doc);
  const plan = doc.characters[charId].plan;
  const acts = Object.entries(doc.actions[plan]).filter(([k]) => !k.startsWith("_")) as [string, ActionDef][];
  const s = doc.sheet;
  return acts.map(([name, a]) => {
    const k0 = a.keys[0].j;
    const spread = (j: Record<string, V3>) => Object.entries(j).reduce((sum, [n, r]) => sum + r.reduce((q, x, i) => q + Math.abs(x - ((k0[n] ?? [0, 0, 0])[i] ?? 0)), 0), 0);
    const inner = a.keys.length > 2 ? a.keys.slice(1, -1) : a.keys.slice(-1);
    const peak = inner.reduce((best, k) => (spread(k.j) > spread(best.j) ? k : best), inner[0]);
    const ch = buildCharacter(kit(), charId, { variant: v }, doc);
    ch.pose({ action: name, t: Math.min(peak.t, 0.999) * a.loop_s, blink: false });
    const cam = closeupCamera(ch, { ...doc, probe: { ...doc.probe, az_deg: s.az_deg, el_deg: s.el_deg, frame_h_share: doc.probe.frame_h_share * 0.8 } });
    return { char: charId, id: `${v.id} · ${name}`, letter: v.letter, labels: [`${a.expression}${a.mouth ? " / " + a.mouth : ""}${a.talking ? " / talking" : ""}`, `key t = ${peak.t}`], picks: v.picks, polys: projectCharacterPolys(ch.root, cam, W, H) };
  });
}
/** the picked variant's head, front 3/4, at every expression with a speaking mouth, labelled with the line emotions
 *  (config dialogue.emotion) that play it: the board iky checks emotion -> face on (flat preview, not a still) */
export function facePanels(charId: string, W: number, H: number, doc: CastDoc = CAST): SheetPanel[] {
  const v = selectedVariant(charId, doc);
  const s = doc.sheet, mouth = doc.dialogue.vowel_mouth.a;
  const byExpr = new Map<string, string[]>();
  for (const [emo, m] of Object.entries(doc.dialogue.emotion)) byExpr.set(m.expression, [...(byExpr.get(m.expression) ?? []), emo]);
  return Object.keys(doc.face_print.expressions).filter((e) => e !== "blink").map((expression) => {
    const ch = buildCharacter(kit(), charId, { variant: v }, doc);
    ch.pose({ action: "idle", t: 0, expression, mouth, talking: false, blink: false });
    ch.root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(ch.head);
    const c = box.getCenter(new THREE.Vector3()), h = Math.max(1e-3, box.max.y - box.min.y);
    const cam = new THREE.PerspectiveCamera(doc.probe.fov, W / H, 0.01, 200);
    const dist = h / 0.7 / (2 * Math.tan(THREE.MathUtils.degToRad(doc.probe.fov / 2)));
    const az = THREE.MathUtils.degToRad(s.az_deg), el = THREE.MathUtils.degToRad(s.el_deg);
    cam.position.set(c.x + Math.sin(az) * Math.cos(el) * dist, c.y + Math.sin(el) * dist, c.z + Math.cos(az) * Math.cos(el) * dist);
    cam.lookAt(c);
    cam.updateProjectionMatrix();
    return { char: charId, id: expression, letter: v.letter, labels: [(byExpr.get(expression) ?? ["(no line emotion)"]).join(", ")], picks: v.picks, polys: projectCharacterPolys(ch.root, cam, W, H) };
  });
}
/** one face cell per expression x mouth of a variant (vector, for the sheet's expression strip) */
export function faceStrip(charId: string, letter: string, doc: CastDoc = CAST) {
  const v = proposeVariants(charId, doc).find((x) => x.letter === letter)!;
  faceAtlas(v.spec, doc.face_print);   // builds (and caches) the atlas: the same numbers the renderer prints
  return { spec: v.spec, expressions: Object.keys(doc.face_print.expressions), mouths: Object.keys(doc.face_print.mouths) };
}

// ---------------------------------------------------------------- self-test: broken inputs must each raise their code
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
export function selfTest(b: SceneBands): { name: string; want: string; got: string[] }[] {
  const out: { name: string; want: string; got: string[] }[] = [];
  const codes = (iss: { code: string }[]) => [...new Set(iss.map((x) => x.code))];
  const docCase = (name: string, want: string, edit: (d: CastDoc) => void) => {
    const d = clone(CAST);
    edit(d);
    let got: string[];
    try { got = codes(validateCast(d)); } catch (e) { got = [/\[(PAPER_[A-Z_]+)\]/.exec((e as Error).message)?.[1] ?? "THREW"]; }
    out.push({ name, want, got });
  };
  docCase("unknown joint", "PAPER_CHAR_SCHEMA", (d) => { d.actions.biped.wave.keys[1].j.tail = [0, 0, 1]; });
  docCase("bad colour", "PAPER_CHAR_SCHEMA", (d) => { d.characters.kirana.base.colors.skin = "peach"; });
  docCase("unknown hair", "PAPER_CHAR_SCHEMA", (d) => { d.characters.kirana.axes.hair.options[0].patch.hair = "mohawk"; });
  docCase("girl, short cut", "PAPER_GENDER_CUE", (d) => { d.characters.kirana.axes.hair.options[0].patch.hair = "short"; });
  docCase("near-twin variants", "PAPER_VARIANT_TOO_SIMILAR", (d) => { d.proposal.min_distance = 0.99; });
  docCase("too few options", "PAPER_VARIANT_COUNT", (d) => { d.characters.bangau.axes = { paper: { ...d.characters.bangau.axes.paper, options: d.characters.bangau.axes.paper.options.slice(0, 2) } }; });
  docCase("unknown pick", "PAPER_CAST_SELECTED_UNKNOWN", (d) => { d.selected.kancil = "kancil-Z"; });
  docCase("loop pops", "PAPER_ACTION_LOOP_POP", (d) => { const k = d.actions.biped.wave.keys; k[k.length - 1].j = { ...k[k.length - 1].j, shoulder_r: [0, 0, 0.5] }; });
  docCase("no acting action", "PAPER_CHAR_SCHEMA", (d) => { for (const a of Object.values(d.actions.bird)) a.acting = false; });
  docCase("unknown motif", "PAPER_CHAR_SCHEMA", (d) => { d.characters.kancil.axes.wear.options[1].patch.motif = "plaid_99"; });
  // rig-level cases (built, framed and probed like the real gate)
  const v = proposeVariants("kirana")[0], acting = "wave";
  const rigCase = (name: string, want: string, tamper: (ch: Character) => void, action = acting, doc = CAST) => out.push({ name, want, got: codes(probeAction("kirana", v, action, b, doc, tamper).issues) });
  rigCase("face turned away", "PAPER_FACE_AWAY", (ch) => { ch.head.rotation.y = Math.PI; });
  rigCase("face not printed", "PAPER_FACE_BLANK", (ch) => { ch.head.traverse((o) => { if (o.name === "face") o.name = "decal"; }); });
  rigCase("faceted head", "PAPER_HERO_FACETED", (ch) => { const d = ch.head.getObjectByName("headdisc") as THREE.Mesh; (d.geometry as unknown as { parameters: { options: { curveSegments: number } } }).parameters.options.curveSegments = 12; });
  rigCase("frozen action", "PAPER_CAST_STATIC", (ch) => { for (const g of Object.values(ch.joints)) g.rotation.set(0, 0, 0); });
  rigCase("loose part", "PAPER_PART_DETACHED", (ch) => { ch.head.position.x = 3; });
  const low = clone(CAST); low.face_print.cell_px = 64;
  rigCase("face print too small", "PAPER_FACE_PRINT_LOW", () => {}, acting, low);
  // a scene build of an unpicked character must refuse
  const un = clone(CAST); un.selected.kirana = null;
  let got: string[] = [];
  try { buildCharacter(kit(), "kirana", {}, un); } catch (e) { got = [/\[(PAPER_[A-Z_]+)\]/.exec((e as Error).message)?.[1] ?? "THREW"]; }
  out.push({ name: "unpicked in a scene", want: "PAPER_CAST_UNSELECTED", got });
  // dialogue: lips and face against the fixture
  const dlg = (name: string, want: string, tamper?: (p: CharPose, id: string) => void, words: readonly DialogueWord[] = DIALOGUE_FIXTURE) => out.push({ name, want, got: codes(runDialogue(words, CAST, tamper).issues) });
  dlg("mouth shut while talking", "PAPER_LIP_FROZEN", (p) => { p.mouth = CAST.dialogue.rest_mouth; });
  dlg("mouth on someone else's words", "PAPER_LIP_LEAK", (p, id) => { const other = Object.keys(CAST.characters).find((x) => x !== id)!; Object.assign(p, dialoguePose(p.t, DIALOGUE_FIXTURE, other)); });
  dlg("talk cycle ignores the words", "PAPER_LIP_LEAK", (p) => { p.talking = true; });
  dlg("face ignores the emotion", "PAPER_EXPRESSION_MISMATCH", (p) => { delete p.expression; });
  dlg("emotion with no face", "PAPER_EMOTION_UNMAPPED", undefined, DIALOGUE_FIXTURE.map((w) => (w.speaker === "kancil" ? { ...w, emotion: "grumpy_unknown" } : w)));
  const bird = Object.keys(CAST.characters).find((id) => CAST.characters[id].plan === "bird")!;
  out.push({ name: "jaw opens upward", want: "PAPER_JAW_INVERTED", got: codes(jawCheck(buildCharacter(kit(), bird, { variant: proposeVariants(bird)[0], sheet: true }), CAST, (ch) => { const j = ch.root.getObjectByName("beak_lo")!; j.rotation.x = -j.rotation.x; })) });
  docCase("emotion -> unknown face", "PAPER_CHAR_SCHEMA", (d) => { d.dialogue.emotion.angry.expression = "furious"; });
  docCase("atlas over GPU limit", "PAPER_CHAR_SCHEMA", (d) => { d.face_print.max_atlas_px = 2048; });
  return out;
}
