#!/usr/bin/env node
/**
 * Structured Stills QA Checklist (Stage 2, S7 — L075).
 *
 * Replaces the free-text stills review (L1 §6) with a machine-trackable
 * checklist: one checklist per episode, one section per location, each
 * check a concrete "must see / must NOT see" statement derived from the
 * audit defect classes (water in front of the hero lot, plants on the
 * wrong surface, furniture on water/void, blocked characters, lot
 * access, mirrored/unreadable text, hero-prop consistency).
 *
 *   node scripts/qa_stills_checklist.mjs init --breakdown <bd.ts> --story <story.ts> --slug <slug> --out out/qa/<slug>/stills_checklist.json
 *   node scripts/qa_stills_checklist.mjs check out/qa/<slug>/stills_checklist.json
 *
 * `init` generates the checklist from the episode's own breakdown
 * (locations + beats) — the reviewer then fills one verdict per check
 * after looking at the cloud stills. `check` validates the filled
 * checklist and exits 1 unless it is COMPLETE (every check has a
 * verdict + the still frame it was verified on; every `fail` carries a
 * note) and GREEN (no `fail` verdicts). `check_and_render.py` runs
 * `init` in the stills stage and `check` as a hard gate in the render
 * stage — an episode cannot reach the 20-shard render with an
 * unreviewed or failing stills checklist.
 *
 * Verdicts are `pass` / `fail` / `n/a` (L-MUS-020). `n/a` is NOT a
 * pass and NOT a fail: it means the check does not apply to this
 * location (e.g. an outdoor-only check on an enclosed interior) and
 * requires a note saying why. An `n/a` verdict needs NO still frame
 * (--stills-dir verification is waived for it) and does NOT block
 * GREEN. Never mark `n/a` to dodge a real defect — a check that
 * applies but fails is a `fail`, not an `n/a`.
 *
 * Classification (L-MUS-020 [CHECKLIST_GEN_INTERIOR_OUTDOOR]): `kindForLocation` checks INTERIOR
 * before `balai` — "Aula Balai Desa" and "Ruang Rapat" are enclosed
 * interiors, not outdoor compounds, and a teras filmed as an enclosed
 * room (table + walls) is interior too. Kind `balai` is the genuinely
 * outdoor compound (yard / halaman) and gets a compound-appropriate
 * subset of the outdoor checks, NOT the full OUTDOOR_CHECKS.
 * Self-test: `node scripts/qa_stills_checklist.mjs --self-test`.
 *
 * A `fail` verdict is a FINDING, not a formality: after the single fix
 * round, the reviewer re-stills the affected shots and updates the
 * verdicts to `pass` with the new frame numbers. The comparison-frame
 * verdict works the same way: `fail` means "too similar to the previous
 * episode" and blocks until the set is re-dressed (or the user
 * explicitly accepts the similarity, recorded in the note with the
 * verdict changed to `pass` — the note preserves the audit trail).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTsModule } from "./qa_world_audit.mjs";

// ---- per-location check table (L1 §6A) ----
// P4–P7 stills checks (Tahap 4, L147–L151): the checklist is the enforcer
// where no static gate exists — `check` hard-gates the render (complete +
// green, every cited still file exists and is >= 1080 px wide), and the
// render stage refuses to run without it (L140 [CHECKLIST_BYPASS]).
// Check-id -> audit token map (the bracket tokens are what
// learn_from_episode.py --mode audit-gates verifies):
//   [DEPTH_FOREGROUND] foreground_prop, [DEPTH_LAYERS] depth_layers,
//   [PROP_REAL_CONTENT] hero_prop_real_content, [NO_VISIBLE_TWINS] no_visible_twins,
//   [LIGHT_PAIR_IN_FRAME] light_pair_in_frame.
const COMMON_CHECKS = [
  { id: "text_readable", must: "see", text: "All text / signs in frame read correctly — not mirrored, not cut at the frame edge." },
  { id: "hero_visible", must: "see", text: "Speaking / hero character's WHOLE FACE visible — both eyes + mouth + chin, head not cropped at the frame edge, face not covered by any prop, sign, wall, or crowd member. A single visible eye or a half-face does NOT pass (hampir-menang: 6 of 7 'pass' verdicts were wrong on this lax reading). Per-shot verdicts below enforce this per shot, not per location." },
  { id: "hero_prop_consistent", must: "see", text: "Hero prop (if any in this location) has the same shape / colour / scale as in the other shots." },
  { id: "hero_prop_real_content", must: "see", text: "Hero prop (scoreboard, warung note, phone screen, queue list, price board, gang sign) shows REAL readable story content — numbers / words / screen text that support the story. Empty, placeholder ('lorem', 'XXX', 'TODO', 'TEXT HERE'), or scribble lines = FAIL (P5, L147; lint [SIGN_EMPTY_TEXT] / [SIGN_PLACEHOLDER_TEXT] in qa_site_plan.mjs)." },
  { id: "no_visible_twins", must: "not-see", text: "No two villagers / crowd members with the same outfit+hair+pose standing side by side; no two same-kind objects (motorbikes, carts, chairs) with identical position, rotation and colour (P6, L148)." },
  { id: "foreground_prop", must: "see", text: "Every shot in this location (except a cutaway chamber) has a foreground element (prop / character / object edge within ~2.5 m of the camera) readable in frame — not just the subject (P4, L151)." },
  { id: "depth_layers", must: "see", text: "At least 3 depth layers read in the stills of this location (except a cutaway chamber): foreground + midground (subject + surroundings) + background (houses / vista / far-field / sky). A single flat wall as the whole background = FAIL (P4, L151)." },
  { id: "light_pair_in_frame", must: "see", text: "In the establishing / wide shot of this location, at least one of the plan's motivated light pair is visible in frame — the warm source (lamp / torch / petromak flame) and/or the cool source (mist / dusk sky / moon on water) — not just a variable name in world.ts (P7, L149; [SITE_LIGHT_MISSING] in qa_site_plan.mjs). If this location has no light pair in its plan, mark n/a with a note saying so (never pass — a pass claims the pair is visible)." },
  { id: "narrator_mouth_closed", must: "not-see", text: "During any narrator voiceover line or breath gap between dialogue words, NO on-screen character has an open/talking mouth (all non-speaking mouths strictly closed 'dash')." },
  { id: "narration_action_visible", must: "see", text: "Every physical verb spoken in narration/dialogue (e.g. kicking air, looking down at kickstand, dismounting, pointing at victim) is explicitly performed on screen in that beat's frame (no empty bike or teleported standing pose)." },
  { id: "gender_matches_voice", must: "see", text: "Every speaking character LOOKS like the gender of their voice and the script (L123): a woman shows visible hair, lashes, blush/lips or earrings (never a hat + bean that reads male); a man has no feminine cues. If the face and the voice model disagree, FAIL." },
];
const OUTDOOR_CHECKS = [
  { id: "no_water_frontage", must: "not-see", text: "No water / gutter in front of the hero lot / warung door — the lot frontage is dry ground." },
  { id: "no_plant_wrong_surface", must: "not-see", text: "No plant growing from water, road, plank deck, or indoor tile — plants grow from soil or pots only." },
  { id: "no_furniture_on_water", must: "not-see", text: "No bench / table / chair / crate standing in water or over a void." },
  { id: "lot_access", must: "see", text: "Dry-land path from the road to the hero lot is visible and unobstructed (no water between road and lot door)." },
  { id: "no_character_in_gutter", must: "not-see", text: "No character standing in, or balancing on the lip of, the gutter." },
  { id: "far_background_silhouettes", must: "see", text: "Beyond the stage, EVERY outdoor shot shows recognisable story-fitting silhouettes in the far background (roofs, palms, bamboo, poles, minaret, saung, stilt houses ... per the horizon farField theme) — not a bare fog wall, a lone lollipop tree or an empty ground edge (L122)." },
  { id: "site_reads_as_its_own_place", must: "see", text: "The street reads as THIS story's place (typology in SITE_PLAN.md): its edge scenery (sawah / kali / lapangan / tembok / rel / kebun) is visible in the shot, not just a house row on both sides (L124)." },
  { id: "houses_differ_from_each_other", must: "see", text: "Neighbouring houses differ in roof form, wall material, height/size, facade and add-ons (tangki, antena, jemuran, kanopi ...) and some stand set back behind a fence/yard — no row of look-alike houses (L124)." },
  { id: "signatures_visible", must: "see", text: "At least one of the SITE_PLAN signature set pieces (sig_*) is visible in an establishing shot (L124)." },
  { id: "no_giant_foliage_on_stage", must: "not-see", text: "No tree / foliage / dark mass dominating the frame behind or over the stage that the breakdown did not declare (horizon trees must stay outside the stage disc)." },
];
const KIND_CHECKS = {
  warung: [
    ...OUTDOOR_CHECKS,
    { id: "warung_sign_full", must: "see", text: "Warung sign fully in frame, name reads correctly, nothing covers a letter." },
  ],
  gang: [
    ...OUTDOOR_CHECKS,
    { id: "no_bare_side_wall", must: "not-see", text: "No single blank plaster side wall covering >~25% of the frame." },
  ],
  // L-MUS-020: kind "balai" is the genuinely OUTDOOR compound (yard /
  // halaman around the balai building) — it gets a compound-appropriate
  // subset of OUTDOOR_CHECKS, NOT the full set. Dropped vs OUTDOOR:
  //   lot_access — a street-front concept (road -> lot door); a yard
  //     has no filmed road and no lot door to reach.
  //   houses_differ_from_each_other — a single-building yard has no
  //     neighbouring houses to compare.
  // Kept: the water/plant/furniture/gutter negatives (a yard can still
  // fail them), far_background_silhouettes, site_reads_as_its_own_place,
  // signatures_visible, no_giant_foliage_on_stage.
  // (The old KIND_CHECKS.teras entry (= [...OUTDOOR_CHECKS]) is gone:
  // a teras filmed as an enclosed room is kind "interior" now.)
  balai: [
    { id: "no_water_frontage", must: "not-see", text: "No water / gutter in front of the hero lot / warung door — the lot frontage is dry ground." },
    { id: "no_plant_wrong_surface", must: "not-see", text: "No plant growing from water, road, plank deck, or indoor tile — plants grow from soil or pots only." },
    { id: "no_furniture_on_water", must: "not-see", text: "No bench / table / chair / crate standing in water or over a void." },
    { id: "no_character_in_gutter", must: "not-see", text: "No character standing in, or balancing on the lip of, the gutter." },
    { id: "far_background_silhouettes", must: "see", text: "Beyond the stage, EVERY outdoor shot shows recognisable story-fitting silhouettes in the far background (roofs, palms, bamboo, poles, minaret, saung, stilt houses ... per the horizon farField theme) — not a bare fog wall, a lone lollipop tree or an empty ground edge (L122)." },
    { id: "site_reads_as_its_own_place", must: "see", text: "The street reads as THIS story's place (typology in SITE_PLAN.md): its edge scenery (sawah / kali / lapangan / tembok / rel / kebun) is visible in the shot, not just a house row on both sides (L124)." },
    { id: "signatures_visible", must: "see", text: "At least one of the SITE_PLAN signature set pieces (sig_*) is visible in an establishing shot (L124)." },
    { id: "no_giant_foliage_on_stage", must: "not-see", text: "No tree / foliage / dark mass dominating the frame behind or over the stage that the breakdown did not declare (horizon trees must stay outside the stage disc)." },
  ],
  cutaway: [
    { id: "cutaway_top_not_empty", must: "see", text: "Top of the 9:16 frame is used — no more than ~15% empty headroom." },
    { id: "cutaway_labels_readable", must: "see", text: "Cutaway labels / graph values are legible; data bars are visibly stepped." },
    { id: "cutaway_no_floating", must: "not-see", text: "No floating objects without support (balls, frames, hoses that connect to nothing)." },
    { id: "cutaway_backdrop_layers", must: "see", text: "A real backdrop reads behind the mechanism (sky / gradient / layers / diorama wall) — never an empty void; foreground + midground + background layers read (L152)." },
    { id: "cutaway_mechanism_moves", must: "see", text: "The mechanism visibly changes state between two stills of the cutaway (beam tips / meter climbs / light cascades / price flips) — not just a pulsing glow (L156)." },
    { id: "cutaway_brain_detail", must: "see", text: "If the rig shows a brain/organ, its surface detail (gyri/folds) is visible and contrasting in the still — never a bare smooth ball; brain-less rigs mark N/A (L155)." },
  ],
  interior: [
    { id: "interior_ceiling", must: "see", text: "Enclosed interior has a solid ceiling, trim / wainscoting, and real window openings when looking out." },
  ],
  generic: [],
};

function kindForLocation(loc) {
  const hay = `${loc.id ?? ""} ${loc.name ?? ""}`.toLowerCase();
  if (/warung|kedai|kopi/.test(hay)) return "warung";
  if (/cutaway|diorama/.test(hay)) return "cutaway";
  // L-MUS-020 [CHECKLIST_GEN_INTERIOR_OUTDOOR]: INTERIOR before balai — the old order checked "balai"
  // first, so "Aula Balai Desa" and "Ruang Rapat" (both enclosed
  // interiors) were classified as outdoor kind "balai" and got 10
  // outdoor checks each (19 false FAILs in tiba-tiba-desember R2).
  // "aula" is an interior token now; a teras filmed as an enclosed
  // room (table + walls, e.g. teras_balai) is interior too. A genuinely
  // open-air teras would be misclassified by the "teras" token — if
  // that ever happens, the interior_ceiling check will fail on it and
  // the kind should be revisited, not the token silently dropped.
  if (/aula|kamar|ruang|interior|dapur|bedroom|teras/.test(hay)) return "interior";
  if (/balai/.test(hay)) return "balai";
  if (/gang|jalan|street|pos_ronda|ronda/.test(hay)) return "gang";
  return "generic";
}

function compactPrompt(text, maxLen = 96) {
  const s = String(text ?? "").replace(/\s+/g, " ").trim();
  return s.length <= maxLen ? s : `${s.slice(0, maxLen - 3)}...`;
}

function cmdInit(args) {
  const breakdownPath = args["--breakdown"];
  const storyPath = args["--story"];
  const outPath = args["--out"];
  const compact = Boolean(args["--compact"]);
  assert.ok(breakdownPath && outPath, "Usage: qa_stills_checklist.mjs init --breakdown <bd.ts> [--story <story.ts>] [--slug <slug>] [--compact] --out <checklist.json>");
  const bdMod = loadTsModule(breakdownPath);
  const breakdown = bdMod.STORY_BREAKDOWN || bdMod.BREAKDOWN;
  assert.ok(breakdown, `Expected ${breakdownPath} to export STORY_BREAKDOWN or BREAKDOWN`);
  const slug = args["--slug"] ?? path.basename(path.dirname(path.resolve(breakdownPath)));

  const beatsByLocation = new Map();
  for (const b of breakdown.beats ?? []) {
    if (!beatsByLocation.has(b.locationId)) beatsByLocation.set(b.locationId, []);
    beatsByLocation.get(b.locationId).push(b.id);
  }

  const locations = [];
  for (const loc of breakdown.locations ?? []) {
    const kind = kindForLocation(loc);
    const checks = [...COMMON_CHECKS, ...(KIND_CHECKS[kind] ?? [])].map((c) => ({
      ...c,
      text: compact ? compactPrompt(c.text) : c.text,
      verdict: null,
      frame: null,
      note: "",
    }));
    locations.push({ id: loc.id, name: loc.name ?? "", kind, beats: beatsByLocation.get(loc.id) ?? [], checks });
  }

  // Callback beat (L076): the beat whose label says "callback" — its
  // shots must be in the stills grid, or the payoff is never reviewed.
  let callback = { beat: null, label: null, covered: false, frame: null };
  const cbBeat = (breakdown.beats ?? []).find((b) => /callback/i.test(b.label ?? ""));
  if (cbBeat) {
    callback = { beat: cbBeat.id, label: cbBeat.label, covered: false, frame: null };
  }

  // L131 (task F): per-SHOT hero/subject checks. The old checklist only
  // had per-LOCATION checks, so a location could "pass" while 6 of its 7
  // shots were defective (hampir-menang: 14 defective shots, 5 clean —
  // a location verdict cannot express that). Every shot gets exactly one
  // check, verified on a still FROM THAT SHOT (frame inside [a..b]):
  //   actor subject  -> hero_visible: WHOLE face (both eyes + mouth +
  //     chin), head not cropped at the frame edge, face not covered.
  //   sign/prop subject -> subject_visible: the whole board/prop in
  //     frame, text not cut at the edge (hampir-menang S6 shipped
  //     "HAMPIR MENANG: 4[7]" under a location-level pass).
  const shots = [];
  if (storyPath) {
    try {
      const storyMod = loadTsModule(storyPath);
      const storyShots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : [];
      const actorIds = new Set();
      for (const b of breakdown.beats ?? []) {
        if (b.speakingActor?.id) actorIds.add(b.speakingActor.id);
        for (const pa of b.passiveActors ?? []) if (pa.id) actorIds.add(pa.id);
      }
      const propKinds = new Map();
      for (const loc of breakdown.locations ?? []) {
        for (const pr of [...(loc.heroProps ?? []), ...(loc.ambientProps ?? [])]) propKinds.set(pr.id, pr.kind);
      }
      for (const sh of storyShots) {
        const isActor = actorIds.has(sh.subject);
        const kind = propKinds.get(sh.subject);
        const shotChecks = [
          isActor
            ? { id: "hero_visible", must: "see", text: compact ? `S${sh.id} (f${sh.a}-${sh.b}, '${sh.subject}'): full face visible, no crop/occlusion.` : `Shot ${sh.id} (f ${sh.a}–${sh.b}, subject '${sh.subject}'): WHOLE face visible in a still from THIS shot — both eyes + mouth + chin, head not cropped at the frame edge, face not covered by any prop, sign, wall, or crowd member.`, verdict: null, frame: null, note: "" }
            : { id: "subject_visible", must: "see", text: compact ? `S${sh.id} (f${sh.a}-${sh.b}, '${sh.subject}'): full prop/board visible & legible.` : `Shot ${sh.id} (f ${sh.a}–${sh.b}, subject '${sh.subject}'${kind ? `, kind ${kind}` : ""}): the subject is FULLY in frame in a still from THIS shot — whole board/prop/scene visible, text not cut at the frame edge, nothing covering the subject.`, verdict: null, frame: null, note: "" },
        ];
        // L-MUS-009: riding shots get a second per-shot check — the rider's
        // hands must be ON the handlebar grips, not dangling (mau-uduk-gak
        // S10 f601/655/708, S2 f59). Riding subjects are named <actor>_moto
        // (or carry a ride mode on the shot).
        const riding = /_moto$/.test(sh.subject ?? "") || sh.mode === "ride_moto" || sh.mode === "ride_bike";
        if (riding) {
          shotChecks.push({ id: "rider_hands_on_grips", must: "see", text: compact ? `S${sh.id}: both hands on handlebar grips.` : `Shot ${sh.id} (f ${sh.a}–${sh.b}, subject '${sh.subject}'): the rider's BOTH hands are visibly ON the handlebar grips — fingers at the bar ends, arms reaching forward to the grips. Dangling arms / hands at hip height / "no-hands freestyle" = FAIL (L-MUS-009; the [RIDER_GRIP] gate in qa_rider_grip.mjs enforces this in code — this check is the human-eye confirmation on the still).`, verdict: null, frame: null, note: "" });
        }
        // L-MUS-010: wide outdoor shots get a pole-tip check — a utility
        // pole standing just outside the frame leaves only its black
        // crossarm tips peeking in at the top edge (mau-uduk-gak f758
        // top-right; at u=0.94 the same pole is FULLY in frame in s_796,
        // so the framing was checked at one u only). A pole is either
        // fully in frame or fully out — never a lone tip at the edge.
        const wideOutdoor = /street|bend|lapangan|gang|jalan/.test(sh.scene ?? "") && (sh.light === "day" || sh.light === "golden");
        if (wideOutdoor) {
          shotChecks.push({ id: "no_pole_tip_at_edge", must: "not-see", text: compact ? `S${sh.id}: no cut-off utility pole/cable tip at edge.` : `Shot ${sh.id} (f ${sh.a}–${sh.b}, subject '${sh.subject}'): NO pole / crossarm / cable tip cut off at the frame edge — every pole in or near the frame is either FULLY visible (pole + crossarm + base) or FULLY out of frame. A lone black stick/tip peeking in at the top edge = FAIL (L-MUS-010; mau-uduk-gak f758 top-right). Check BOTH the mid-shot still and a u≈0.05/u≈0.95 still — the pole may enter the frame as the camera moves.`, verdict: null, frame: null, note: "" });
        }
        shots.push({
          id: sh.id, a: sh.a, b: sh.b, subject: sh.subject ?? "",
          checks: shotChecks,
        });
      }
    } catch (e) {
      console.warn(`[STILLS CHECKLIST WARN] Per-shot checks skipped: could not load story.ts (${e.message}) — location checks only.`);
    }
  }

  const checklist = {
    slug,
    ...(compact ? { compact: true } : {}),
    generated_from: { breakdown: breakdownPath, story: storyPath ?? null, generated_at: new Date().toISOString() },
    locations,
    shots,
    grid: {
      comparison: { required: true, verdict: null, frame: null, prev_episode: null, note: "1 comparison frame vs the previous episode (same location if possible): verdict pass = set/characters/dressing read as different, fail = too similar (cliche) — note what repeats." },
    },
    callback,
  };
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(path.resolve(outPath), JSON.stringify(checklist, null, 2) + "\n", "utf8");
  const total = locations.reduce((n, l) => n + l.checks.length, 0);
  console.log(
    `[STILLS CHECKLIST] [STILLS_COVERAGE] Generated ${outPath} for '${slug}': ${locations.length} location(s), ${total} location checks, ${shots.length} per-shot check(s)${callback.beat ? `, callback beat ${callback.beat}` : ", no callback beat found"} — fill one verdict + frame per check after reviewing the cloud stills.`,
  );
  return 0;
}

// L131: a cited frame number is not proof — the still file must exist
// in --stills-dir AND be >= 1080 px wide (the old check trusted the
// number alone, so a 540 px still or a missing file passed). JPEG SOF
// (and PNG IHDR) parsing, no dependencies.
function stillDims(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let off = 2;
  while (off + 9 < buf.length) {
    if (buf[off] !== 0xff) return null;
    const marker = buf[off + 1];
    const len = buf.readUInt16BE(off + 2);
    if (marker >= 0xc0 && marker <= 0xc3 && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { h: buf.readUInt16BE(off + 5), w: buf.readUInt16BE(off + 7) };
    }
    off += 2 + len;
  }
  return null;
}

function cmdCheck(args) {
  const file = args._[0];
  assert.ok(file, "Usage: qa_stills_checklist.mjs check <checklist.json> [--stills-dir <dir>]");
  const data = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));
  const problems = [];
  const fails = [];
  // --stills-dir: index stills by frame number (files are <frame>.jpg).
  let stillsByFrame = null;
  const stillsDir = args["--stills-dir"];
  if (stillsDir) {
    stillsByFrame = new Map();
    for (const f of fs.readdirSync(path.resolve(stillsDir))) {
      const m = f.match(/^(?:s_)?(\d+)\.(?:jpg|jpeg|png)$/i); // L131 fix 2026-12-05: render-stills names files s_<frame>.jpg (render-still.mjs prefix "s_"); the old ^(\d+)\. regex matched 0/55 stills, so --stills-dir verification could never pass.
      if (m) stillsByFrame.set(Number(m[1]), path.join(path.resolve(stillsDir), f));
    }
  }
  const verifyFrame = (frame, where) => {
    if (!stillsByFrame) return;
    const fp = stillsByFrame.get(frame);
    if (!fp) {
      problems.push(`${where}: cited frame f=${frame} has NO still file in ${stillsDir} — re-run render-stills with this frame, then re-review`);
      return;
    }
    const dims = stillDims(fp);
    if (!dims) {
      problems.push(`${where}: still ${path.basename(fp)} is unreadable (not a JPEG/PNG) — re-render the still`);
    } else if (dims.w < 1080) {
      problems.push(`${where}: still ${path.basename(fp)} is only ${dims.w}x${dims.h} — stills must be >= 1080 px wide (540 px stills hid the S16 belt misreading and the S6 board clip)`);
    }
  };
  // L-MUS-020: verdict "n/a" — the check does not apply to this location.
  // It needs a note saying why (mandatory), needs NO still frame, and
  // does not block GREEN. It counts as "filled" for completeness.
  const isNA = (c) => c.verdict === "n/a";
  for (const loc of data.locations ?? []) {
    for (const c of loc.checks ?? []) {
      if (c.verdict !== "pass" && c.verdict !== "fail" && !isNA(c)) {
        problems.push(`[${loc.id}] ${c.id}: no verdict (fill pass/fail/n-a after reviewing the stills)`);
      } else if (isNA(c)) {
        if (!(c.note ?? "").trim()) {
          problems.push(`[${loc.id}] ${c.id}: verdict 'n/a' without a note saying why the check does not apply`);
        }
        // No frame required, no stills-dir verification for n/a.
      } else if (!Number.isInteger(c.frame) || c.frame < 0) {
        problems.push(`[${loc.id}] ${c.id}: verdict '${c.verdict}' without the still frame it was verified on`);
      } else if (c.verdict === "fail" && !(c.note ?? "").trim()) {
        problems.push(`[${loc.id}] ${c.id}: verdict 'fail' without a note describing the defect`);
      }
      if (c.verdict === "fail") fails.push(`[${loc.id}] ${c.id} (f=${c.frame}): ${c.note}`);
    }
  }
  // L131: per-shot verdicts — the frame MUST lie inside the shot's own
  // range (a still from another shot proves nothing about this shot).
  // L-MUS-020: "n/a" is accepted here too (note mandatory, no frame,
  // no range check, counts as filled).
  let shotTotal = 0;
  let shotDone = 0;
  let shotNa = 0;
  for (const sh of data.shots ?? []) {
    for (const c of sh.checks ?? []) {
      shotTotal += 1;
      if (c.verdict !== "pass" && c.verdict !== "fail" && !isNA(c)) {
        problems.push(`[shot ${sh.id}] ${c.id}: no verdict (fill pass/fail/n-a after reviewing a still from THIS shot, f ${sh.a}–${sh.b})`);
      } else if (isNA(c)) {
        if (!(c.note ?? "").trim()) {
          problems.push(`[shot ${sh.id}] ${c.id}: verdict 'n/a' without a note saying why the check does not apply`);
        }
        shotNa += 1;
      } else if (!Number.isInteger(c.frame) || c.frame < 0) {
        problems.push(`[shot ${sh.id}] ${c.id}: verdict '${c.verdict}' without the still frame it was verified on`);
      } else if (c.frame < sh.a || c.frame > sh.b) {
        problems.push(`[shot ${sh.id}] ${c.id}: cited frame f=${c.frame} is OUTSIDE this shot's range f ${sh.a}–${sh.b} — verify on a still from this shot, not another one`);
      } else {
        verifyFrame(c.frame, `[shot ${sh.id}] ${c.id}`);
      }
      if (c.verdict === "fail" && !(c.note ?? "").trim()) {
        problems.push(`[shot ${sh.id}] ${c.id}: verdict 'fail' without a note describing the defect`);
      }
      if (c.verdict === "pass" || c.verdict === "fail" || isNA(c)) shotDone += 1;
      if (c.verdict === "fail") fails.push(`[shot ${sh.id}] ${c.id} (f=${c.frame}): ${c.note}`);
    }
  }
  // The location-level cited frames get the same file/resolution proof.
  // L-MUS-020: n/a checks are skipped here even if they carry a frame
  // (a carried R2 frame is an audit trail, not a verification claim).
  if (stillsByFrame) {
    for (const loc of data.locations ?? []) {
      for (const c of loc.checks ?? []) {
        if (!isNA(c) && Number.isInteger(c.frame) && c.frame >= 0) verifyFrame(c.frame, `[${loc.id}] ${c.id}`);
      }
    }
    if (Number.isInteger(data.grid?.comparison?.frame)) verifyFrame(data.grid.comparison.frame, "[grid] comparison frame");
    if (Number.isInteger(data.callback?.frame)) verifyFrame(data.callback.frame, "[callback]");
  }
  const cmp = data.grid?.comparison;
  if (cmp?.required) {
    if (cmp.verdict !== "pass" && cmp.verdict !== "fail") {
      problems.push("[grid] comparison frame: no verdict — review the 1 comparison frame vs the previous episode");
    } else if (!Number.isInteger(cmp.frame) || cmp.frame < 0) {
      problems.push("[grid] comparison frame: verdict without the frame number of the comparison still");
    } else if (cmp.verdict === "fail" && !(cmp.note ?? "").trim()) {
      problems.push("[grid] comparison frame: verdict 'fail' (too similar) without a note naming what repeats");
    }
    if (cmp.verdict === "fail") fails.push(`[grid] comparison frame (f=${cmp.frame}): too similar to previous episode — ${cmp.note}`);
  }
  const cb = data.callback;
  if (cb?.beat !== null && cb?.beat !== undefined) {
    if (!cb.covered || !Number.isInteger(cb.frame) || cb.frame < 0) {
      problems.push(`[callback] beat ${cb.beat} ("${cb.label}"): not covered — the grid must include a still from the callback beat (frame required)`);
    }
  }
  const total = (data.locations ?? []).reduce((n, l) => n + (l.checks ?? []).length, 0);
  const done = (data.locations ?? []).reduce((n, l) => n + (l.checks ?? []).filter((c) => c.verdict === "pass" || c.verdict === "fail" || isNA(c)).length, 0);
  const na = (data.locations ?? []).reduce((n, l) => n + (l.checks ?? []).filter((c) => isNA(c)).length, 0);
  if (problems.length) {
    console.error(`[STILLS CHECKLIST INCOMPLETE] ${file}: ${done}/${total} location checks (${na} n/a) + ${shotDone}/${shotTotal} per-shot checks (${shotNa} n/a) filled, ${problems.length} problem(s):\n  - ${problems.join("\n  - ")}`);
    return 1;
  }
  if (fails.length) {
    console.error(`[STILLS CHECKLIST FAIL] ${file}: ${done}/${total} location checks (${na} n/a) + ${shotDone}/${shotTotal} per-shot checks (${shotNa} n/a) filled, but ${fails.length} FAIL verdict(s) — fix round required, then re-still and update the verdicts:\n  - ${fails.join("\n  - ")}`);
    return 1;
  }
  console.log(`[STILLS CHECKLIST PASS] ${file}: ${done}/${total} location checks (${na} n/a) + ${shotDone}/${shotTotal} per-shot checks (${shotNa} n/a) pass, comparison frame reviewed, callback beat covered.`);
  return 0;
}

// L-MUS-020: --self-test — proves the generator fix without a render:
// kind classification (interior before balai, teras = interior, balai =
// outdoor compound), init emitting the right kinds for
// tiba-tiba-desember (when present), and check accepting/rejecting "n/a"
// correctly. Run: node scripts/qa_stills_checklist.mjs --self-test
function cmdSelfTest() {
  const failures = [];
  const check = (label, cond) => {
    console.log(`  [self-test] ${cond ? "PASS" : "FAIL"} ${label}`);
    if (!cond) failures.push(label);
  };
  // 1. kindForLocation.
  check("Aula Balai Desa -> interior", kindForLocation({ id: "balai_desa", name: "Aula Balai Desa" }) === "interior");
  check("Ruang Rapat -> interior", kindForLocation({ id: "ruang_rapat", name: "Ruang Rapat" }) === "interior");
  check("Teras Balai -> interior", kindForLocation({ id: "teras_balai", name: "Teras Balai" }) === "interior");
  check("Halaman Balai -> balai", kindForLocation({ id: "halaman_balai", name: "Halaman Balai" }) === "balai");
  check("Balai Desa (bare) -> balai", kindForLocation({ id: "balai", name: "Balai Desa" }) === "balai");
  check("Warung Kopi -> warung", kindForLocation({ id: "warung_kopi", name: "Warung Kopi" }) === "warung");
  check("Gang Sempit -> gang", kindForLocation({ id: "gang_sempit", name: "Gang Sempit" }) === "gang");
  check("balai kind has 8 checks (no lot_access, no houses_differ)", KIND_CHECKS.balai.length === 8 && !KIND_CHECKS.balai.some((c) => c.id === "lot_access" || c.id === "houses_differ_from_each_other"));
  check("no KIND_CHECKS.teras entry", !("teras" in KIND_CHECKS));
  check("interior kind has interior_ceiling", KIND_CHECKS.interior.some((c) => c.id === "interior_ceiling"));
  // 2. init on the real episode emits the right kinds (skipped if the
  // episode is not in this checkout — the template copy is generic).
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const bdPath = path.join(root, "src/series/tiba-tiba-desember/breakdown.ts");
  const storyPath = path.join(root, "src/series/tiba-tiba-desember/story.ts");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qa-checklist-selftest-"));
  try {
    if (fs.existsSync(bdPath)) {
      const outPath = path.join(tmp, "init.json");
      const rc = cmdInit({ "--breakdown": bdPath, "--story": storyPath, "--slug": "tiba-tiba-desember", "--out": outPath });
      check("init exits 0 on tiba-tiba-desember", rc === 0);
      const gen = JSON.parse(fs.readFileSync(outPath, "utf8"));
      const kindOf = (id) => gen.locations.find((l) => l.id === id)?.kind;
      check("init: balai_desa -> interior", kindOf("balai_desa") === "interior");
      check("init: ruang_rapat -> interior", kindOf("ruang_rapat") === "interior");
      check("init: teras_balai -> interior", kindOf("teras_balai") === "interior");
      check("init: halaman_balai -> balai", kindOf("halaman_balai") === "balai");
      check("init: interior locations carry interior_ceiling, no outdoor checks", gen.locations.filter((l) => l.kind === "interior").every((l) => l.checks.some((c) => c.id === "interior_ceiling") && !l.checks.some((c) => c.id === "lot_access")));
      check("init: halaman_balai carries no lot_access/houses_differ", !gen.locations.find((l) => l.id === "halaman_balai").checks.some((c) => c.id === "lot_access" || c.id === "houses_differ_from_each_other"));
      const compactOut = path.join(tmp, "init-compact.json");
      check("init --compact exits 0", cmdInit({ "--breakdown": bdPath, "--story": storyPath, "--slug": "tiba-tiba-desember", "--compact": true, "--out": compactOut }) === 0);
      const compactGen = JSON.parse(fs.readFileSync(compactOut, "utf8"));
      check("init --compact preserves shots & shrinks byte size", compactGen.compact === true && compactGen.shots.length === gen.shots.length && fs.statSync(compactOut).size < fs.statSync(outPath).size);
    } else {
      console.log("  [self-test] SKIP init-on-episode (tiba-tiba-desember not in this checkout)");
    }
    // 3. check accepts n/a (note mandatory, no frame) as GREEN.
    const mk = (locChecks, shotChecks) => ({
      slug: "selftest", generated_from: {}, locations: [{ id: "loc_a", name: "Loc A", kind: "interior", beats: [], checks: locChecks }],
      shots: [{ id: 1, a: 0, b: 100, subject: "hero", checks: shotChecks }],
      grid: { comparison: { required: true, verdict: "pass", frame: 50, prev_episode: "prev", note: "different" } },
      callback: { beat: 1, label: "Callback", covered: true, frame: 50 },
    });
    const pass = (id, frame = 50) => ({ id, must: "see", text: "t", verdict: "pass", frame, note: "" });
    const na = (id, note) => ({ id, must: "see", text: "t", verdict: "n/a", frame: null, note });
    const write = (obj) => { const f = path.join(tmp, `c${Math.random().toString(36).slice(2)}.json`); fs.writeFileSync(f, JSON.stringify(obj), "utf8"); return f; };
    check("check: n/a with note + no frame is GREEN (exit 0)", cmdCheck({ _: [write(mk([pass("text_readable"), na("lot_access", "check does not apply to an interior")], [pass("hero_visible")]))] }) === 0);
    check("check: n/a without a note is INCOMPLETE (exit 1)", cmdCheck({ _: [write(mk([pass("text_readable"), na("lot_access", "")], [pass("hero_visible")]))] }) === 1);
    check("check: null verdict is INCOMPLETE (exit 1)", cmdCheck({ _: [write(mk([{ id: "text_readable", must: "see", text: "t", verdict: null, frame: null, note: "" }], [pass("hero_visible")]))] }) === 1);
    check("check: fail verdict still blocks GREEN (exit 1)", cmdCheck({ _: [write(mk([{ id: "text_readable", must: "see", text: "t", verdict: "fail", frame: 50, note: "cut" }], [pass("hero_visible")]))] }) === 1);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  if (failures.length) {
    console.error(`[STILLS CHECKLIST SELF-TEST FAIL] ${failures.length} failure(s): ${failures.join("; ")}`);
    return 1;
  }
  console.log("[STILLS CHECKLIST SELF-TEST PASS] kind classification + init kinds + n/a verdict handling verified.");
  return 0;
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      args[argv[i]] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
    } else {
      args._.push(argv[i]);
    }
  }
  return args;
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  const [cmd, ...rest] = process.argv.slice(2);
  const args = parseArgs(rest);
  if (cmd === "init") process.exitCode = cmdInit(args);
  else if (cmd === "check") process.exitCode = cmdCheck(args);
  else if (cmd === "--self-test" || cmd === "self-test") process.exitCode = cmdSelfTest();
  else {
    console.error("Usage: qa_stills_checklist.mjs init --breakdown <bd.ts> [--story <story.ts>] [--slug <slug>] --out <checklist.json> | check <checklist.json> | --self-test");
    process.exitCode = 2;
  }
}
