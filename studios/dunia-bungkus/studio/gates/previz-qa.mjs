// GATE previz-qa: the painter's QA codes are real and cannot silently disappear.
//  - every code in REQUIRED is raised by previz/qa.py AND explained in studio/explain/previz.md
//  - the regression fixture (previz/fixtures/bad_board.json) still declares a shot for each code it can trigger
//  - the frame rate is ONE number: storyboard.mjs FPS, render verification and the docs agree (24)
import fs from "node:fs";
import path from "node:path";
import { P } from "../lib/paths.mjs";
import { Report } from "../lib/report.mjs";
import { FPS } from "../lib/storyboard.mjs";

const REQUIRED = ["FOCUS_MISS", "LOOK_OVEREXPOSED", "TEXT_OVERFLOW", "UI_TEXT_TOO_LONG", "TEXT_LEGIBLE", "FACE_OCCLUDED", "HERO_SIZE"];
const FIXTURE_CODES = ["FOCUS_MISS", "TEXT_OVERFLOW", "FACE_OCCLUDED", "HAND_HIDDEN", "UI_SAFE_ZONE"];

export function run() {
  const r = new Report("previz-qa");
  const read = (...p) => fs.readFileSync(path.join(P.root, ...p), "utf8");
  const qa = read("previz", "qa.py");
  const doc = read("studio", "explain", "previz.md");
  const fx = read("previz", "fixtures", "bad_board.json");
  for (const c of REQUIRED) {
    if (!new RegExp(String.raw`fail\(\s*'${c}'`).test(qa)) r.fail("QA_CODE_MISSING", "previz/qa.py", `${c} is never raised`, `restore the check: fail('${c}', ...)`);
    if (!doc.includes(c)) r.fail("QA_CODE_UNDOCUMENTED", "studio/explain/previz.md", `${c} has no entry in "QA codes and what to change"`, "add one line saying what to change");
  }
  for (const c of FIXTURE_CODES) if (!fx.includes(`expect ${c}`) && !fx.includes(c)) r.fail("QA_FIXTURE_GAP", "previz/fixtures/bad_board.json", `no shot is meant to trigger ${c}`, `add a shot whose caption says "expect ${c}"`);
  const rig = read("previz", "rig.py");   // a face is never shadowed by its own hair/hat, and head parts are shielded from glow as one unit
  if (!/shadow_clip/.test(rig) || !/pt\.shield\s*=\s*not pt\.mask_only/.test(rig)) r.fail("FACE_SHADOW_GUARD", "previz/rig.py", "head parts no longer keep their shadow off the face / are no longer shielded together", "restore ScenePainter.clip (shadow_clip) and pt.shield in draw_head");
  if (FPS !== 24) r.fail("FPS_DRIFT", "studio/lib/storyboard.mjs", `FPS is ${FPS}, the studio frame rate is 24`, "set FPS = 24 (and unique_fps 12)");
  const rv = read("studio", "commands", "render.mjs");
  if (!/24\) > 0\.01/.test(rv)) r.fail("FPS_DRIFT", "studio/commands/render.mjs", "render verification does not check 24 fps", "verify() must compare the stream fps with 24");
  if (!read("studio", "explain", "render.md").includes("24 fps")) r.fail("FPS_DRIFT", "studio/explain/render.md", 'does not say "24 fps"', "update the doc");
  return r;
}
