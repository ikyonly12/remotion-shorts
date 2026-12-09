#!/usr/bin/env python3
"""Self-Evolving Learning by Experience Engine for Toon 3D Story Shorts (v3.0).

Automates the closed-loop experience cycle so the skill gets measurably smarter,
more diverse, and more creatively surprising with every produced episode:

  1. Pre-Production Recall (`--mode recall --slug <new-slug>`):
     Reads `experience/{lessons,anti_repetition_ledger,creative_playbook}.json`
     and prints an actionable Pre-Production Intelligence Brief (top weighted lessons,
     forbidden repeats, recommended unused village archetype & time-of-day mood,
     and 2-3 high-priority unused Surprise Creative Devices).

  2. Post-Render Auto-Critic & Auto-Evolution (`--mode learn --slug <slug> --mp4 <file>`):
     Extracts encoding, audio, visual, camera, and world-building metrics from the
     rendered MP4 + `short_qa.py` report + episode source folder, computes a composite
     score (0-100) vs the current Champion Benchmark, automatically updates:
       - `experience/episodes.jsonl`
       - `experience/lessons.json` (auto-weights regressions up, mastered items down)
       - `experience/anti_repetition_ledger.json`
       - `experience/creative_playbook.json` (updates win_rate & use counts)
       - `experience/CHANGELOG.md` (transparent evolution audit log)
     and optionally runs `sync_skill.py --update --sync-global --check`.

     `--mode learn` is the episode CLOSE step, and it enforces the S7 Dimensi 1
     rule (L077): it REFUSES to close an episode whose recorded multimodal
     critique (see `--mode critique`) scores Dimensi 1 "Urban Spatial Logic"
     below 7/10, unless a `spatial_logic` feedback lesson for the episode
     exists in `lessons.json`. A low D1 is a hard block, not a warning.

     S8 (Stage 4, L091–L092): `--mode learn` ALSO learns from QA defects.
     The old L032 exception ("learn does NOT create lessons from QA defects")
     is SUPERSEDED — every QA defect class recorded for the episode
     (`qa/<slug>/defects.json`, `--defects`, or `<qa-dir>/defects.json`)
     MUST end the close as a lesson: a draft lesson for the class is
     PROMOTED to active, an existing active lesson for the class is
     BOOSTED (recurrence +1), and a class with no lesson at all gets one
     CREATED on the spot. No defect class survives the close unrecorded.

  2b. Multimodal Critique Record (`--mode critique --slug <slug> --scores <file.json>`):
     Records the agent's 7-dimension scores from watching the stitched MP4
     (playbook §4) into `experience/critiques/<slug>.json`. Scores file:
     {"dimensions": {"dim1": 8, ..., "dim7": 7}, "notes": {"dim1": "..."},
      "mp4": "out/final/<slug>/<slug>-1080p.mp4"}. Dimensi 1 below 7/10
     saves the record but exits 2 with a hard block: the episode may NOT
     be closed until the finding is recorded via `--mode feedback
     --category spatial_logic` (and fixed in the fix round).

  2c. QA Defect Draft Lessons (`--mode draft-lessons --slug <slug>`):
     The QA-final step (L092, S8b). Reads the episode's QA defects file
     (`qa/<slug>/defects.json`, `--defects`, or `<qa-dir>/defects.json` —
     one entry per defect class, see DEFECTS_FILE_SCHEMA below) and
     proposes one DRAFT lesson per defect class (`"status": "draft"`) in
     `lessons.json`, so a human can review the rule before the close.
     Re-running it is a no-op for classes already covered (draft or
     active). `--mode learn` then promotes the drafts at close; a class
     with no draft still gets its lesson created by learn itself (S8a).

  2d. Gate-Claim Audit (`--mode audit-gates`):
     Verifies every lesson's `enforced_by_gate` claim against the code
     (L093, S8c): a claimed `[TOKEN]` must exist in the claimed script,
     a claimed `--mode` must exist in this file, a `human_feedback:*`
     claim is valid by design. Fictitious claims (the L004/L007 class:
     tags that existed nowhere) are printed as FICTITIOUS and the audit
     exits 1. Run it periodically and after any lesson edit.

  3. Human Feedback Ingestion (`--mode feedback --slug <slug> --category <cat> --note "..."`):
     Records user critiques directly into `episodes.jsonl`, creates or boosts an
     enforceable lesson in `lessons.json`, appends to `CHANGELOG.md`, and syncs.
"""
from __future__ import annotations

import argparse
import datetime
import json
import pathlib
import os
import re
import subprocess
import sys
from typing import Any

REPO = pathlib.Path(__file__).resolve().parent.parent
EXP_DIR = REPO / "experience"
EPISODES_FILE = EXP_DIR / "episodes.jsonl"
LESSONS_FILE = EXP_DIR / "lessons.json"
# Multi-agent (scripts/agent_guard.py, comms/README.md): the plain L### numbering in lessons.json is
# frozen. A new lesson is one file per lesson in lessons.d/<agent>/<L-PFX-nnn_NAME>.json, so two agents
# can never mint the same id or conflict on one shared file. Readers merge both (_load_lessons).
LESSONS_DIR = EXP_DIR / "lessons.d"
OWNERSHIP_FILE = REPO / "config" / "agent_ownership.json"
LEDGER_FILE = EXP_DIR / "anti_repetition_ledger.json"
PLAYBOOK_FILE = EXP_DIR / "creative_playbook.json"
CHANGELOG_FILE = EXP_DIR / "CHANGELOG.md"
CRITIQUES_DIR = EXP_DIR / "critiques"
SYNC_SCRIPT = REPO / ".agents/skills/toon-3d-story-shorts/scripts/sync_skill.py"

# S7 (L077): Dimensi 1 "Urban Spatial Logic" (0-10) below this score is a
# HARD block on closing the episode. Calibration: ep07 scored 9/10, ep08
# 8/10; ep09's gutter (seller standing IN the ditch, bench + cat + plants
# in the water, warung without dry access) would score ~4-5. Below 7
# means spatial-logic defects a viewer would notice — the episode may
# not be closed until the finding is recorded as a spatial_logic
# feedback lesson (and fixed in the fix round).
DIM1_MIN_SCORE = 7.0
DIMENSION_KEYS = [f"dim{i}" for i in range(1, 8)]

# ---------------------------------------------------------------------------
# S8 (Stage 4, L091–L093): QA defect classes become lessons.
#
# A "QA defect class" is a stable code for one KIND of defect, taken from
# a source that already exists — never invented per episode:
#   - a gate violation tag: [SET_KEEPOUT], [SET_PLANT_SURFACE],
#     [WATER_CLIP], [DENSITY_QUOTA], ... (scripts/qa_*.mjs)
#   - a stills-QA / multimodal-critique class: MIRROR_TEXT,
#     OCCLUDED_CHARACTER, BARE_SIDE_WALL, FLOATING_PROP, ...
#   - a QA-final-report class, written down as one of the above.
# The canonical source is the episode's defects file (DEFECTS_FILE_SCHEMA):
#   qa/<slug>/defects.json
#   {"episode": "<slug>", "defects": [
#     {"class": "SET_KEEPOUT", "severity": "high",
#      "detail": "potted plant in the staging corridor at (4.0, -4)",
#      "source": "qa_set_logic"},
#     {"class": "MIRROR_TEXT", "severity": "critical",
#      "detail": "belt 'HARAPAN' reads mirrored in the cutaway",
#      "source": "stills_qa"}]}
# `class` may be written with brackets ("[SET_KEEPOUT]") — they are
# stripped. `source` names the gate script (qa_set_logic, qa_breakdown,
# qa_world_audit, qa_set_novelty, qa_contract, qa_scene_physics,
# qa_camera, qa_occlusion) or "stills_qa" / "critique" / "qa_final".
# Unknown classes are NOT rejected: they become a lesson whose rule is
# the entry's detail (and should be refined via --mode feedback).
# ---------------------------------------------------------------------------
DEFECTS_FILE_SCHEMA = "qa/<slug>/defects.json"

# Gate script short names (defects-file `source`) -> live script path.
DEFECT_SOURCE_SCRIPTS = {
    "qa_set_logic": "scripts/qa_set_logic.mjs",
    "qa_breakdown": "scripts/qa_breakdown.mjs",
    "qa_world_audit": "scripts/qa_world_audit.mjs",
    "qa_set_novelty": "scripts/qa_set_novelty.mjs",
    "qa_contract": "scripts/qa_contract.mjs",
    "qa_scene_physics": "scripts/qa_scene_physics.mjs",
    "qa_camera": "scripts/qa_camera.mjs",
    "qa_occlusion": "scripts/qa_occlusion.mjs",
    "qa_sightline": "scripts/qa_sightline.mjs",
    "qa_stills_checklist": "scripts/qa_stills_checklist.mjs",
    "check_and_render": "scripts/check_and_render.py",
    "learn_from_episode": "scripts/learn_from_episode.py",
}

# class -> (category, default severity, canonical rule). The rule is
# deliberately episode-independent: the same class recurring in a later
# episode BOOSTS this one lesson instead of minting a duplicate.
DEFECT_CLASS_RULES: dict[str, dict[str, str]] = {
    # --- gate violation tags ---
    "SET_KEEPOUT": {"category": "world", "severity": "high",
        "rule": "Never place scatter, plants or furniture inside a keep-out zone — carriageway, gutter lip, staging corridor to the hero lot, or door swing. The surface may be fine; the place is forbidden."},
    "SET_KEEPOUT_COVERAGE": {"category": "world", "severity": "critical",
        "rule": "Every replayed street MUST compute its keep-out zones (road always; gutter when the gutter is on; hero lot + staging when a lot exists) — a street with no zones means the plan or the computation regressed, and scatter has nowhere forbidden."},
    "SET_PLANT_SURFACE": {"category": "world", "severity": "high",
        "rule": "Land plants grow from soil bare, or from a pot on a built surface (terrace / deck / interior floor) — never from water, void, road, plank deck or indoor tile without a pot. Water plants (reed) grow ONLY in water, never on dry land."},
    "SET_FURNITURE_WATER": {"category": "world", "severity": "high",
        "rule": "Furniture (bench / table / chair / stool / crate) NEVER stands in water — a bench in the gutter is a defect, not dressing. Move it onto dry ground."},
    "SET_FURNITURE_VOID": {"category": "world", "severity": "high",
        "rule": "Furniture NEVER stands over a void — there must be a floor under it."},
    "SET_WATER_PROP": {"category": "world", "severity": "high",
        "rule": "No prop stands in episode-declared water unless it is genuinely aquatic (onWater: true)."},
    "SET_VOID_PROP": {"category": "world", "severity": "high",
        "rule": "No prop stands over episode-declared void — there is no floor there."},
    "SET_CHARACTER_GUTTER": {"category": "world", "severity": "critical",
        "rule": "A staged character NEVER stands in the gutter water or on its concrete lip — nobody serves customers or gossips while standing in the ditch."},
    "SET_LOT_ACCESS": {"category": "world", "severity": "critical",
        "rule": "Every hero lot MUST be reachable on dry land from the road — a warung with water between its door and the road cannot be visited. Bridge the crossing, or move the water / the lot."},
    "WATER_CLIP": {"category": "world", "severity": "critical",
        "rule": "No prop may clip the street gutter water — the water zone is data, and anything inside it is a defect, not dressing."},
    "NO_SURFACE": {"category": "world", "severity": "high",
        "rule": "Every placed prop MUST resolve to a registered surface — a prop over nothing is a prop over a void."},
    "VOID_SURFACE": {"category": "world", "severity": "high",
        "rule": "Nothing stands over a void zone — the floor must exist before the prop does."},
    "SURFACE_OVERLAP": {"category": "world", "severity": "medium",
        "rule": "Surface zones must not overlap in contradictory ways — one point, one surface."},
    "DENSITY_QUOTA": {"category": "world", "severity": "high",
        "rule": "Dress only where the script / location justifies it: at most 12 ambient props per location, 20 per episode — a street drowned in clutter reads as hoarding, not lived-in."},
    "ARCH_DIVERSITY": {"category": "world", "severity": "high",
        "rule": "A new episode MUST NOT repeat the village archetype of either of the last 2 episodes, and must mix >= 3 distinct building / structure types."},
    "LIVED_IN_DENSITY": {"category": "world", "severity": "medium",
        "rule": "Every exterior location declares >= 1 ambient prop and the episode >= 6 in total — a lived-in street needs real micro-clutter, not an empty road."},
    "RADIUS_FAKE": {"category": "world", "severity": "high",
        "rule": "Prop hitbox radii MUST be honest — measured from the real bounding box, never a small fake number that lets collisions pass."},
    "WORLD_UNDECLARED_PROP": {"category": "world", "severity": "high",
        "rule": "Every prop visible in world.ts MUST be declared in breakdown.ts — an undeclared prop is invisible to every declaration-based gate."},
    "WORLD_AUDIT_UNREPLAYABLE": {"category": "world", "severity": "critical",
        "rule": "Every street in world.ts MUST be replayable by the world audit — an unreplayable street cannot be checked at all."},
    "STREET_SEED_REPEAT": {"category": "world", "severity": "critical",
        "rule": "The street seed MUST be unique across ALL earlier episodes — a repeated seed IS a repeated street."},
    "SET_HASH_REPEAT": {"category": "world", "severity": "critical",
        "rule": "The set-content hash MUST NOT repeat an earlier episode — same layout + archetype + dressing + cast is the same set, whatever the label says."},
    "DRESSING_COPY": {"category": "world", "severity": "high",
        "rule": "CC0 dressing MUST be generated from the episode seed or placed on new coordinates — never copied block-for-block from an earlier episode."},
    "CAST_OUTFIT_REPEAT": {"category": "world", "severity": "high",
        "rule": "Cast / outfit combinations rotate: a new episode MUST use a combination unused in the last 3 episodes."},
    "LEDGER_REPEAT_BLOCK": {"category": "pipeline", "severity": "critical",
        "rule": "An archetype repeat inside the anti-repetition window is ALWAYS a hard error — voiced or not, never demoted to a warning."},
    # --- L131 camera / framing / occlusion gate classes ---
    "OCCLUSION_FACE": {"category": "camera", "severity": "critical",
        "rule": "No prop, pole, counter, jar or crowd member may cross the speaking character's FACE region (eyes +/-0.11 m, mouth, chin, crown) on any sampled frame (u=0/0.25/0.5/0.75/1) — a pole or jar on a face ray is a hard fail, not a warning. Design check: no tall object on the sightline between the camera and the speaker's face; a counter between lens and speaker must be below the chin line or the camera must shoot over it."},
    "OCCLUSION_MODEL_EMPTY": {"category": "camera", "severity": "critical",
        "rule": "An occlusion gate that cannot replay the episode's street into a non-empty model MUST FAIL [OCCLUSION_MODEL_EMPTY] — never pass on an empty model. A bespoke archetype, a bend layout or a SitePlan the gate cannot parse is a gate failure, not a clean sightline."},
    "CAMERA_OCCLUSION_3D": {"category": "camera", "severity": "critical",
        "rule": "Every sampled camera's centre ray and five face rays must reach the subject through the REAL 3D scene (raycast against all meshes, including the hero set: shelter, counter, jars, kiosk, motors, scoreboard, poles) — any mesh blocking a face ray is a hard fail. A camera walled in by a house (centre ray blocked centimetres from the lens) is a hard fail."},
    "SIGHTLINE_MODEL_EMPTY": {"category": "camera", "severity": "critical",
        "rule": "The real-3D sightline gate MUST FAIL [SIGHTLINE_MODEL_EMPTY] when the episode's geometry model is empty or unreplayable — a sightline audit with no meshes to test against proves nothing."},
    "CAMERA_HEAD_CROP": {"category": "camera", "severity": "high",
        "rule": "The speaking / subject character's WHOLE head box (eyes +/-0.11 m, crown +0.27 m, chin -0.22 m) must stay inside |ndc| <= 0.98 at u=0, 0.5 and 1 on the REAL computed cameras — a distance number never proves this (dist 2.8 shipped with 0% face visible). A 20-degree pose lean can move the drawn head ~0.5 m off the analytic point, so lean crops are caught by stills at u~=0.95, not by projection."},
    "SPEAKER_FRAMING_BOX": {"category": "camera", "severity": "high",
        "rule": "The shot subject's head box — not a single head point and not a distance number — must project inside the frame on the real story cameras at u=0/0.5/1. A point projection passes while the head is half out of frame."},
    "PASSIVE_FRAMING_BOX": {"category": "camera", "severity": "high",
        "rule": "In a two-shot, a passive partner whose head CENTRE is in frame but whose head-box corner is out is half-cropped at the frame edge — a hard fail. A partner fully out of frame is a framing choice, not a defect."},
    "SCRIPT_VISUAL_MATCH_EXTENT": {"category": "camera", "severity": "high",
        "rule": "A sign or board that is a shot's subject must be FULLY in frame — all four board corners (real w/h/postH from the builder, never the breakdown's post radius) inside |ndc| <= 0.96. A board whose centre is in frame but whose corner is out has its text cut at the edge."},
    "STILLS_COVERAGE": {"category": "camera", "severity": "critical",
        "rule": "Every shot gets >= 1 still (mid-shot), and every moving-camera shot gets 3 (u~=0.05 / 0.5 / 0.95) — auto-generated from the story SHOTS table, never a fixed 5-frame default. A cited still must exist in the stills dir and be >= 1080 px wide; a 540 px still hides text and edge crops. Per-shot hero_visible verdicts (whole face, not some pixels) are required before render."},
    "CHECKLIST_BYPASS": {"category": "pipeline", "severity": "critical",
        "rule": "A render MUST NOT be triggered except by scripts/check_and_render.py --stage render after a green stills checklist — the render workflow itself fails any dispatch whose checklist_green input is not true, and every render writes out/qa/<slug>/render_trigger.json (via, run_id, checklist state, timestamp)."},
    "LESSON_UNENFORCED": {"category": "pipeline", "severity": "critical",
        "rule": "Every camera / occlusion / framing lesson MUST name the real enforcing gate script + [TOKEN] and carry the gate_change (commit/file) that implemented it. A lesson enforced only by human stills review is UNENFORCED and fails the gate audit — human review passed 14 defective shots with '0 fail'."},
    # --- stills-QA / multimodal-critique classes ---
    "MIRROR_TEXT": {"category": "world", "severity": "critical",
        "rule": "Text that faces the camera MUST read correctly — verify belt / sign text by high-magnification glyph inspection, never by a small still; a mirrored key phrase is a critical defect."},
    "OCCLUDED_CHARACTER": {"category": "camera", "severity": "high",
        "rule": "A speaking character must NEVER be blocked by another character, prop, sign or foreground object — the camera must see the speaker."},
    "BARE_SIDE_WALL": {"category": "world", "severity": "medium",
        "rule": "A camera must never frame a bare house side — exposed sides are dressed, or the shot is reframed."},
    "FLOATING_PROP": {"category": "world", "severity": "high",
        "rule": "Every prop must be supported — nothing floats, hovers, or hangs without a visible support or a hand holding it."},
    "SCALE_INCONSISTENT": {"category": "world", "severity": "high",
        "rule": "One prop = one definition: the same prop keeps its shape, colour and scale across every shot — no giant phone monuments, no glass that changes form."},
    "GHOST_DISSOLVE": {"category": "camera", "severity": "medium",
        "rule": "A cross-dissolve is short (<= 0.5 s) — a long dissolve leaves a transparent double face that reads as a ghost."},
    "LIPSYNC_MISMATCH": {"category": "acting", "severity": "high",
        "rule": "Mouth movement MUST match the dialogue — a frozen mouth over a minute of speech is a defect, not a style."},
    "STATIC_EXPRESSION": {"category": "acting", "severity": "medium",
        "rule": "Faces move — expressions change with the beat; a character that never changes expression reads as a statue."},
    "PROP_INCONSISTENT": {"category": "world", "severity": "medium",
        "rule": "The same prop keeps its identity across shots — it does not change shape, colour or function between cuts."},
    "LIGHTING_INCONSISTENT": {"category": "world", "severity": "medium",
        "rule": "One story timeline = one lighting mood — the light must not jump noon to dusk and back without a story reason."},
}


# Gate tags (enforced by a scripts/qa_*.mjs gate) vs stills/critique
# classes (enforced by human review). The split decides the
# `enforced_by_gate` claim a defect lesson carries — a gate tag with a
# gate source claims the real script + [TOKEN]; a stills class claims
# human_feedback:stills_qa; anything else claims the defects file
# itself (audit-gates lists it UNKNOWN until a human points it at the
# real gate — never a made-up script claim).
GATE_TAG_CLASSES = frozenset([
    "SET_KEEPOUT", "SET_KEEPOUT_COVERAGE", "SET_PLANT_SURFACE",
    "SET_FURNITURE_WATER", "SET_FURNITURE_VOID", "SET_WATER_PROP",
    "SET_VOID_PROP", "SET_CHARACTER_GUTTER", "SET_LOT_ACCESS",
    "WATER_CLIP", "NO_SURFACE", "VOID_SURFACE", "SURFACE_OVERLAP",
    "DENSITY_QUOTA", "ARCH_DIVERSITY", "LIVED_IN_DENSITY", "RADIUS_FAKE",
    "WORLD_UNDECLARED_PROP", "WORLD_AUDIT_UNREPLAYABLE",
    "STREET_SEED_REPEAT", "SET_HASH_REPEAT", "DRESSING_COPY",
    "CAST_OUTFIT_REPEAT", "LEDGER_REPEAT_BLOCK",
    # --- L131 camera / framing / occlusion gate tokens ---
    "OCCLUSION_FACE", "OCCLUSION_MODEL_EMPTY", "CAMERA_OCCLUSION_3D",
    "SIGHTLINE_MODEL_EMPTY", "CAMERA_HEAD_CROP", "SPEAKER_FRAMING_BOX",
    "PASSIVE_FRAMING_BOX", "SCRIPT_VISUAL_MATCH_EXTENT",
    "STILLS_COVERAGE", "CHECKLIST_BYPASS", "LESSON_UNENFORCED",
])
STILLS_CLASSES = frozenset([
    "MIRROR_TEXT", "OCCLUDED_CHARACTER", "BARE_SIDE_WALL", "FLOATING_PROP",
    "SCALE_INCONSISTENT", "GHOST_DISSOLVE", "LIPSYNC_MISMATCH",
    "STATIC_EXPRESSION", "PROP_INCONSISTENT", "LIGHTING_INCONSISTENT",
])

# L131 (camera/framing/occlusion root-cause fix): defect classes whose
# enforcement is a CAMERA / OCCLUSION / FRAMING gate — never a human
# "look at the stills" claim and never the defects file itself. A
# defect of one of these classes that arrives WITHOUT a gate source is
# recorded as UNENFORCED:<class> so audit-gates fails until a human
# points it at the real gate script + [TOKEN] (and the gate_change that
# implemented it). OCCLUDED_CHARACTER / BARE_SIDE_WALL used to hide
# behind human_feedback:stills_qa while the gates were blind — that is
# how 14 defective shots shipped with "0 fail" QA.
CAMERA_FRAMING_CLASSES = frozenset([
    "OCCLUDED_CHARACTER", "BARE_SIDE_WALL",
    "CAMERA_OCCLUSION", "FRAMING_CROP", "HEAD_CROP", "FACE_OCCLUSION",
    "OCCLUSION_FACE", "CAMERA_HEAD_CROP", "CAMERA_OCCLUSION_3D",
    "SPEAKER_FRAMING_BOX", "PASSIVE_FRAMING_BOX",
    "SCRIPT_VISUAL_MATCH_EXTENT", "OCCLUSION_MODEL_EMPTY",
    "SIGHTLINE_MODEL_EMPTY", "CAMERA_TOO_CLOSE",
])


def _normalize_defect_class(raw: str) -> str:
    """'SET_KEEPOUT', '[SET_KEEPOUT]', 'set_keepout' -> 'SET_KEEPOUT'."""
    return re.sub(r"[^A-Z0-9]+", "_", (raw or "").strip().upper().strip("[]")).strip("_")


def _resolve_defects_file(slug: str, defects_arg: str, qa_dir: str) -> pathlib.Path | None:
    """First existing defects file wins: --defects, then <qa-dir>/defects.json,
    then qa/<slug>/defects.json. None = no defect record for this episode."""
    candidates: list[pathlib.Path] = []
    if defects_arg:
        candidates.append(pathlib.Path(defects_arg))
    if qa_dir:
        candidates.append(pathlib.Path(qa_dir) / "defects.json")
    candidates.append(REPO / "qa" / slug / "defects.json")
    for c in candidates:
        if c.exists():
            return c
    return None


def _load_qa_defects(slug: str, defects_arg: str, qa_dir: str) -> tuple[list[dict[str, Any]], pathlib.Path | None]:
    """Loads the episode's defect classes (deduped by class, first entry
    wins). Returns ([defects], source path) — ([], None) when no defects
    file exists. A malformed file is a hard error: a defect record the
    close step cannot read is worse than no record at all."""
    path = _resolve_defects_file(slug, defects_arg, qa_dir)
    if path is None:
        return [], None
    data = json.loads(path.read_text(encoding="utf-8"))
    raw_list = data.get("defects", []) if isinstance(data, dict) else data
    defects: list[dict[str, Any]] = []
    seen: set[str] = set()
    for entry in raw_list:
        if not isinstance(entry, dict):
            continue
        cls = _normalize_defect_class(entry.get("class") or entry.get("code") or entry.get("tag") or "")
        if not cls or cls in seen:
            continue
        seen.add(cls)
        defects.append({
            "class": cls,
            "severity": str(entry.get("severity") or "high").lower(),
            "detail": str(entry.get("detail") or ""),
            "source": str(entry.get("source") or ""),
        })
    return defects, path


def _next_lesson_number(lessons: list[dict[str, Any]]) -> int:
    nums = [int(m.group(1)) for ls in lessons if (m := re.match(r"L(\d+)_", ls.get("id", "")))]
    return (max(nums) + 1) if nums else 1


def _defect_lesson_id(number: int, cls: str) -> str:
    return f"L{number:03d}_QA_DEFECT_{_normalize_defect_class(cls)}"


def _find_defect_lesson(lessons: list[dict[str, Any]], cls: str) -> dict[str, Any] | None:
    """The lesson for a defect class, if one exists (draft or active —
    a lesson without a `status` field counts as active, as all pre-S8
    lessons do)."""
    for ls in lessons:
        if ls.get("defect_class") == cls:
            return ls
    return None


def _is_active_lesson(ls: dict[str, Any]) -> bool:
    return ls.get("status") not in ("draft", "superseded")


def _defect_enforced_by_gate(cls: str, source: str, slug: str) -> str:
    """The `enforced_by_gate` claim for a defect lesson: the real gate
    script + [TOKEN] when the class is a gate tag, `UNENFORCED:<class>`
    when it is a camera / occlusion / framing class without a gate
    source (L131 — human stills review is NOT an enforcer for these:
    it passed 14 defective shots), `human_feedback:*` when it is a
    stills/critique class (human review is the enforcer), else the
    defects file itself (audit-gates lists it UNKNOWN — a human must
    point it at the real gate)."""
    script = DEFECT_SOURCE_SCRIPTS.get(source)
    if script and cls in GATE_TAG_CLASSES:
        return f"{script} [{cls}]"
    if cls in CAMERA_FRAMING_CLASSES:
        return f"UNENFORCED:{cls}"
    if cls in STILLS_CLASSES:
        return "human_feedback:stills_qa"
    return f"qa/{slug}/defects.json"


def _defect_lesson_fields(cls: str, defect: dict[str, Any]) -> tuple[str, str, str]:
    """(category, severity, rule) for a defect class. Unknown classes get
    their rule from the entry's detail — the class is recorded, and the
    wording is refined later via --mode feedback."""
    known = DEFECT_CLASS_RULES.get(cls)
    if known:
        severity = defect.get("severity") if defect.get("severity") in ("critical", "high", "medium", "low") else known["severity"]
        return known["category"], severity, known["rule"]
    detail = defect.get("detail") or ""
    rule = (f"QA defect class '{cls}': {detail} — fix the root cause and refine this rule via --mode feedback."
            if detail else
            f"QA defect class '{cls}' — recorded by --mode learn from the episode's defects file; fix the root cause and refine this rule via --mode feedback.")
    return "qa_defect", defect.get("severity") or "high", rule


def _new_defect_lesson(lessons_db: dict[str, Any], slug: str, defect: dict[str, Any], status: str) -> dict[str, Any]:
    """Mints the lesson for one defect class (next L-number, draft or
    active). Caller appends it to lessons_db['lessons']."""
    cls = defect["class"]
    category, severity, rule = _defect_lesson_fields(cls, defect)
    lesson: dict[str, Any] = {
        "id": _mint_lesson_id(lessons_db.get("lessons", []), f"QA_DEFECT_{_normalize_defect_class(cls)}"),
        "category": category,
        "severity": severity,
        "weight": 1.0 if severity == "critical" else 0.9,
        "recurrence": 1,
        "origin_episodes": [slug],
        "enforced_by_gate": _defect_enforced_by_gate(cls, defect.get("source", ""), slug),
        "rule": rule,
        "status": status,
        "defect_class": cls,
    }
    if defect.get("detail"):
        lesson["qa_evidence"] = defect["detail"]
    if status == "draft":
        lesson["draft_for_episode"] = slug
    return lesson


def _boost_defect_lesson(ls: dict[str, Any], slug: str) -> None:
    ls["recurrence"] = int(ls.get("recurrence", 1)) + 1
    ls["weight"] = round(min(1.0, float(ls.get("weight", 0.8)) + 0.05), 2)
    if slug not in ls.get("origin_episodes", []):
        ls.setdefault("origin_episodes", []).append(slug)


def _load_json(path: pathlib.Path, default: Any) -> Any:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def _save_json(path: pathlib.Path, obj: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def _agent_id() -> str | None:
    """Who is writing: $AGENT_ID, else `git config agent.id` (per clone)."""
    a = (os.environ.get("AGENT_ID") or "").strip().lower()
    if not a:
        try:
            a = subprocess.run(["git", "config", "agent.id"], cwd=REPO, capture_output=True, text=True).stdout.strip().lower()
        except Exception:
            a = ""
    return a or None


def _agent_prefix(agent: str) -> str:
    try:
        return json.loads(OWNERSHIP_FILE.read_text(encoding="utf-8"))["agents"][agent]["prefix"]
    except Exception:
        return re.sub(r"[^A-Z0-9]", "", agent.upper())[:3] or "AGT"


def _mint_lesson_id(lessons: list[dict[str, Any]], name: str) -> str:
    """A new lesson id. With an agent id: L-<PFX>-<nnn>_<NAME> (per-agent sequence, cannot collide with
    another agent). Without one: the legacy L<nnn>_<NAME> — agent_guard refuses to commit that, so set AGENT_ID."""
    agent = _agent_id()
    if not agent:
        print("[LESSON] WARNING: no AGENT_ID — minting a legacy L### id; the commit hook will refuse it. "
              "Set AGENT_ID=<claude|muse|antigravity|...> and re-run.", file=sys.stderr)
        return f"L{_next_lesson_number(lessons):03d}_{name}"
    pref = _agent_prefix(agent)
    rx = re.compile(rf"^L-{re.escape(pref)}-(\d+)")
    nums = [int(m.group(1)) for ls in lessons if (m := rx.match(str(ls.get("id", ""))))]
    d = LESSONS_DIR / agent
    nums += [int(m.group(1)) for f in (d.glob("*.json") if d.exists() else []) if (m := rx.match(f.stem))]
    return f"L-{pref}-{(max(nums) + 1) if nums else 1:03d}_{name}"


_BASE_LESSON_IDS: set[str] = set()


def _load_lessons(default: dict[str, Any]) -> dict[str, Any]:
    """lessons.json + every experience/lessons.d/<agent>/*.json, as one db. Lessons from a file carry a
    transient `_file` key so _save_lessons writes them back where they came from."""
    db = _load_json(LESSONS_FILE, default)
    db.setdefault("lessons", [])
    _BASE_LESSON_IDS.clear()
    _BASE_LESSON_IDS.update(str(ls.get("id")) for ls in db["lessons"])
    if LESSONS_DIR.exists():
        for f in sorted(LESSONS_DIR.glob("*/*.json")):
            ls = json.loads(f.read_text(encoding="utf-8"))
            ls["_file"] = f.relative_to(EXP_DIR).as_posix()
            db["lessons"].append(ls)
    return db


def _save_lessons(db: dict[str, Any]) -> None:
    """Inverse of _load_lessons: per-agent lessons back to their own files, NEW lessons (minted this run)
    to lessons.d/<agent>/ when an agent id is known, everything else to lessons.json."""
    agent = _agent_id()
    base: list[dict[str, Any]] = []
    for ls in db.get("lessons", []):
        rel = ls.get("_file")
        if rel is None and agent and str(ls.get("id")) not in _BASE_LESSON_IDS:
            rel = f"lessons.d/{agent}/{ls['id']}.json"
        if rel is None:
            base.append(ls)
            continue
        out = {k: v for k, v in ls.items() if k != "_file"}
        _save_json(EXP_DIR / rel, out)
    _save_json(LESSONS_FILE, {**{k: v for k, v in db.items() if k != "lessons"}, "lessons": base})


def _load_episodes() -> list[dict[str, Any]]:
    if not EPISODES_FILE.exists():
        return []
    out = []
    for line in EPISODES_FILE.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line:
            out.append(json.loads(line))
    return out


def _append_changelog(heading: str, bullets: list[str]) -> None:
    CHANGELOG_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not CHANGELOG_FILE.exists():
        CHANGELOG_FILE.write_text("# Learning by Experience — Automatic Skill Evolution Log\n\n", encoding="utf-8")
    ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    block = f"\n## [{ts}] {heading}\n" + "".join(f"- {b}\n" for b in bullets)
    with CHANGELOG_FILE.open("a", encoding="utf-8") as f:
        f.write(block)


def _sync_skill() -> None:
    if SYNC_SCRIPT.exists():
        subprocess.run([sys.executable, str(SYNC_SCRIPT), "--update", "--sync-global", "--check"], check=True)


def _probe_mp4(mp4: pathlib.Path) -> dict[str, Any]:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration,size,bit_rate:stream=codec_type,bit_rate,width,height,nb_frames",
            "-of", "json", str(mp4),
        ],
        text=True,
    )
    data = json.loads(out)
    fmt = data.get("format", {})
    v = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), {})
    size_mb = round(float(fmt.get("size", 0)) / (1024 * 1024), 2)
    video_mbps = round(float(v.get("bit_rate") or fmt.get("bit_rate") or 0) / 1_000_000, 2)
    duration_s = round(float(fmt.get("duration", 0)), 2)
    return {"duration_s": duration_s, "size_mb": size_mb, "video_mbps": video_mbps}


def _parse_qa_report(report_path: pathlib.Path) -> dict[str, Any]:
    if not report_path.exists():
        return {}
    txt = report_path.read_text(encoding="utf-8", errors="ignore")
    m: dict[str, Any] = {}
    if hit := re.search(r"I:\s*(-?[0-9.]+)\s*LUFS", txt):
        m["lufs"] = float(hit.group(1))
    if hit := re.search(r"LRA:\s*([0-9.]+)\s*LU", txt):
        m["lra"] = float(hit.group(1))
    if hit := re.search(r"bands\(low<250/mid/hi\)=([0-9.]+)%", txt):
        m["low_mud_pct"] = float(hit.group(1))
    if hit := re.search(r"dark<28 med=([0-9.]+)%", txt):
        m["dark_crush_med"] = float(hit.group(1))
    if hit := re.search(r"dof_bg_subj\(native\) med=([0-9.-]+)", txt):
        m["dof_bg_subj"] = float(hit.group(1))
    if hit := re.search(r"sat med=([0-9.]+)", txt):
        m["sat_med"] = float(hit.group(1))
    if hit := re.search(r"held\):\s*\d+\s*\(([0-9.]+)%\)", txt):
        m["motion_held_pct"] = float(hit.group(1))
    return m


def _inspect_episode_code(slug: str) -> dict[str, Any]:
    ep_dir = REPO / "src/series" / slug
    info: dict[str, Any] = {
        "shot_count": 0,
        "arch_diversity_score": 0.0,
        "camera_angle_families": 0,
        "uses_cc0_models": False,
        "uses_acting_poses": 0,
    }
    if not ep_dir.exists():
        return info
    story_txt = (ep_dir / "story.ts").read_text(encoding="utf-8", errors="ignore") if (ep_dir / "story.ts").exists() else ""
    world_txt = (ep_dir / "world.ts").read_text(encoding="utf-8", errors="ignore") if (ep_dir / "world.ts").exists() else ""
    bd_txt = (ep_dir / "breakdown.ts").read_text(encoding="utf-8", errors="ignore") if (ep_dir / "breakdown.ts").exists() else ""

    info["shot_count"] = len(re.findall(r"\{\s*id:\s*\d+\s*,\s*a:", story_txt))
    # Detect camera grammar families used (v3.3 includes crashZoom, orbitArc, followTrack, parallaxReveal)
    cam_tokens = [
        ("high_leading", r"corridorPerspectiveShot|high|pitch"),
        ("low_hero", r"lowRevealShot|lowForegroundShot"),
        ("dutch", r"dutchActionShot|dutchReactionShot|rollDeg"),
        ("foreground_frame", r"foregroundFrameShot|parallaxRevealShot"),
        ("ots", r"overShoulderShot"),
        ("macro", r"macroInsertShot"),
        ("crane", r"craneSweepShot"),
        ("whip_pan", r"whipPan|whip_pan|crashZoomShot"),
        ("orbit_arc", r"orbitArcShot"),
        ("follow_track", r"followTrackShot"),
        ("cutaway", r"cutawayBrollShot|cutaway"),
        ("speaker_mcu", r"speakerCloseShot|twoShotDialogue"),
    ]
    fams = [name for name, pat in cam_tokens if re.search(pat, story_txt + "\n" + bd_txt)]
    info["camera_angle_families"] = len(fams)
    info["camera_families_list"] = fams

    # Architecture diversity: modular building types, village street archetypes & bespoke sculpted hero buildings (v3.3)
    arch_hits = set(re.findall(
        r"createVillageStreet|createModularBuilding|createJavaneseWarungSaung|createPBRRoomShell|house_1f_classic|house_2f_kontrakan|house_2f_balkon|house_perumahan_kluster|house_limasan|house_stilt_wood|warung_shophouse|corner_kiosk",
        world_txt,
    ))
    uses_street = "createVillageStreet" in world_txt
    uses_clone_boxes = len(re.findall(r"\bcreatePBRHouse\s*\(", world_txt)) > 2
    base_arch = 0.72 if (uses_street and not uses_clone_boxes) else 0.0
    extra_arch = min(0.28, max(0, len(arch_hits) - (1 if uses_street else 0)) * 0.14)
    info["arch_diversity_score"] = round(min(1.0, base_arch + extra_arch if uses_street else len(arch_hits) / 4.0), 2)
    info["uses_cc0_models"] = bool(re.search(r"placeCC0Model|pickCC0Models|preloadCC0Models|placeGLB|preloadGLBPack|public/models|models/polyhaven", world_txt))
    info["uses_crowd"] = "createVillageCrowd" in world_txt
    info["sign_styles_found"] = sorted(set(re.findall(
        r"spanduk_warung|papan_kayu_cat|papan_kapur|seng_jadul|neon_box|poster_kertas|plat_nomor_rumah",
        world_txt + "\n" + bd_txt,
    )))

    # Expressive acting variety
    poses = set(re.findall(
        r"arms_crossed|lean_work|two_hand_hold|gossip_whisper|shrug|head_scratch|hands_up_shock|facepalm|laugh_bounce|peek_lean|idleBreath",
        world_txt,
    ))
    info["uses_acting_poses"] = len(poses)
    return info


def compute_composite_score(metrics: dict[str, Any]) -> tuple[float, list[str]]:
    """Computes a strict 0-100 quality score balancing audio, visual realism, efficiency, acting, camera & world diversity."""
    score = 0.0
    notes: list[str] = []

    # 1. Audio Broadcast Quality (20 pts)
    lufs = metrics.get("lufs", -20.0)
    lra = metrics.get("lra", 1.0)
    low = metrics.get("low_mud_pct", 40.0)
    a_pts = 0.0
    a_pts += 6.0 if -15.0 <= lufs <= -13.6 else 2.5
    a_pts += 7.0 if 3.2 <= lra <= 5.5 else (4.0 if lra >= 2.5 else 1.0)
    a_pts += 7.0 if low <= 22.0 else (4.0 if low <= 28.0 else 1.0)
    score += a_pts
    if low > 24.0:
        notes.append(f"Audio low-mud elevated ({low:.1f}% > 24%)")

    # 2. Encoding Efficiency / Size Budget (15 pts — punishes 150MB grain bloat!)
    mb = metrics.get("size_mb", 120.0)
    mbps = metrics.get("video_mbps", 15.0)
    e_pts = 15.0 if (mb <= 55.0 and mbps <= 7.2) else (9.0 if mb <= 75.0 else (4.0 if mb <= 110.0 else 1.0))
    score += e_pts
    if mb > 55.0:
        notes.append(f"File size bloated ({mb:.1f} MB > 55 MB target; {mbps:.1f} Mbps)")

    # 3. Visual Grade, Shadow Control & DoF (20 pts)
    dark = metrics.get("dark_crush_med", 20.0)
    dof = metrics.get("dof_bg_subj", 1.0)
    v_pts = 0.0
    v_pts += 10.0 if dark <= 8.0 else (6.0 if dark <= 14.0 else 2.0)
    v_pts += 10.0 if 0.35 <= dof <= 0.72 else (7.0 if dof <= 0.85 else (4.5 if dof <= 0.92 else 1.5))
    score += v_pts
    if dof > 0.75:
        notes.append(f"DoF bokeh separation still mild (native med={dof:.2f} > 0.75)")

    # 4. Camera Grammar Diversity & Pacing (15 pts)
    fams = int(metrics.get("camera_angle_families", 2))
    shots = int(metrics.get("shot_count", 10))
    held = float(metrics.get("motion_held_pct", 10.0))
    c_pts = min(9.0, fams * 1.8) + (3.0 if shots >= 16 else (2.0 if shots >= 12 else 0.5)) + (3.0 if held <= 2.0 else 1.0)
    score += c_pts
    if fams < 4:
        notes.append(f"Low camera angle diversity ({fams} families < 4)")

    # 5. World-Building Architecture Diversity & CC0 Realism (15 pts)
    arch = float(metrics.get("arch_diversity_score", 0.2))
    cc0 = bool(metrics.get("uses_cc0_models", False))
    w_pts = min(10.0, arch * 10.0) + (5.0 if cc0 else 1.0)
    score += w_pts
    if arch < 0.7:
        notes.append(f"Architecture diversity low ({arch:.2f} < 0.70 — avoid hardcoded identical houses)")

    # 6. Character Acting & Zero-Stasis Motion (15 pts)
    poses = int(metrics.get("uses_acting_poses", 0))
    stasis = float(metrics.get("actor_stasis_pct", 50.0))
    act_pts = min(9.0, poses * 1.8) + (6.0 if stasis <= 25.0 else (3.0 if stasis <= 45.0 else 1.0))
    score += act_pts
    if poses < 4:
        notes.append(f"Character acting repertoire sparse ({poses} expressive poses < 4)")

    return round(min(100.0, score), 1), notes


def cmd_recall(slug: str) -> int:
    lessons_db = _load_lessons({"lessons": [], "champion_score": 0})
    ledger = _load_json(LEDGER_FILE, {})
    playbook = _load_json(PLAYBOOK_FILE, {"devices": []})
    episodes = _load_episodes()

    # Anti-repetition window = the last 2 episodes (the same window the
    # gates enforce: an archetype is "used up" only while it is recent).
    # With 5 archetypes and 11 episodes, "never used in history" is
    # exhausted — recommending from all-history would always be empty.
    recent_arch = {e.get("archetype") for e in ledger.get("used_village_archetypes", [])[-2:]}
    avail_arch = [a for a in ledger.get("available_village_archetypes", []) if a not in recent_arch]
    if not avail_arch:
        # S5b (L083): FAIL CLOSED. The old fallback silently recommended
        # ["gang_padat_kota"] — the single most-overused archetype (3x in
        # a row: dangdut, wrapped-audio, gosip) — whenever nothing was
        # "unused". A recall with no recommendable archetype means the
        # archetype catalog is empty or every entry was just used; guessing
        # the most-cliched one is worse than stopping. Fix the catalog
        # (add a new regional archetype) instead of shipping a repeat.
        print(
            "[RECALL FAIL] No village archetype is available: every entry in "
            "`available_village_archetypes` was used in the last 2 episodes, or the "
            "catalog is empty. Refusing to fall back to 'gang_padat_kota' (S5b/L083) — "
            "add a new regional archetype to the ledger catalog first.",
            file=sys.stderr,
        )
        return 1

    used_moods = {
        (e.get("mood") or e.get("time_of_day"))
        for e in ledger.get("used_village_archetypes", [])[-2:]
    }
    next_moods = [m for m in ledger.get("preferred_next_time_moods", []) if m not in used_moods]
    if not next_moods:
        # S8d (L094): FAIL CLOSED, same principle as the archetype
        # fallback (S5b/L083). The old fallback silently recommended
        # ["golden_afternoon"] — the single most-overused mood — whenever
        # nothing was "unused". The window is the last 2 episodes, like
        # archetypes: with 4 preferred moods and 11+ episodes, an
        # all-history window would be exhausted permanently (every
        # preferred mood is already used somewhere in history) and recall
        # would brick itself. A recall with no recommendable mood means
        # the mood catalog needs a new entry; guessing the most-cliched
        # one is worse than stopping.
        print(
            "[RECALL FAIL] No time-of-day mood is available: every entry in "
            "`preferred_next_time_moods` was used in the last 2 episodes. "
            "Refusing to fall back to 'golden_afternoon' (S8d/L094) — add a "
            "new time mood to the ledger catalog first.",
            file=sys.stderr,
        )
        return 1

    # Sort lessons by severity + weight (drafts and superseded lessons
    # are not active rules — a draft is a proposal, a superseded lesson
    # is history — so neither is briefed as a rule to follow).
    sev_rank = {"critical": 3, "high": 2, "medium": 1, "low": 0}
    top_lessons = sorted(
        [ls for ls in lessons_db.get("lessons", []) if _is_active_lesson(ls)],
        key=lambda x: (-sev_rank.get(x.get("severity", "low"), 0), -float(x.get("weight", 0.5))),
    )

    # Pick top 3 high-priority / least-recently-used creative surprise devices (exploration + exploitation!)
    devices = sorted(
        playbook.get("devices", []),
        key=lambda d: (-(float(d.get("priority", 0.5)) * float(d.get("win_rate", 0.8)) / (1.0 + 0.35 * int(d.get("uses", 0))))),
    )

    champ_name = lessons_db.get("champion_episode") or "(none yet — first episode sets benchmark!)"
    used_hooks = ledger.get("used_story_hooks", [])[-5:]
    print("=" * 78)
    print(f"PRE-PRODUCTION INTELLIGENCE BRIEF (Learning by Experience v3.3) -> '{slug}'")
    print(f"Episodes Learned: {len(episodes)} | Champion: {champ_name} ({lessons_db.get('champion_score', 0.0)}/100)")
    print("=" * 78)
    print("\n[1] MANDATORY ANTI-REPETITION SELECTIONS (SELF-CONTAINED IN experience/anti_repetition_ledger.json):")
    print(f"  - Recommended Unused Village Archetypes : {', '.join(avail_arch[:3])}")
    print(f"  - Recommended Unused Time/Weather Moods : {', '.join(next_moods[:3])}")
    print(f"  - Forbidden Story Hooks Already Used    : {', '.join(used_hooks) if used_hooks else '(none yet — clean slate!)'}")

    print("\n[2] TOP ACTIVE WEIGHTED LESSONS (AUTO-EVOLVED FROM PAST EPISODES + FEEDBACK):")
    for ls in top_lessons[:12]:
        print(f"  - [{ls['severity'].upper()} w={ls['weight']:.2f} x{ls.get('recurrence',1)}] {ls['id']}: {ls['rule']}")

    print("\n[3] RECOMMENDED SURPRISE & DELIGHT DEVICES (PICK >= 2 FOR THIS EPISODE):")
    for d in devices[:3]:
        print(f"  - {d['id']} (prio={d['priority']:.2f}, win={d['win_rate']:.2f}, uses={d['uses']}): {d['name']} — {d['description']}")

    print("\n[4] TARGET BENCHMARK TO BEAT:")
    print(f"  - Beat Champion Score > {lessons_db.get('champion_score', 60.0)}/100")
    print("  - Size <= 55 MB (<= 7.0 Mbps) | dark<28 <= 8% | DoF native <= 0.72 | >= 4 camera families | >= 1 cutaway")
    print("=" * 78)
    return 0


def cmd_critique(slug: str, scores_path: pathlib.Path) -> int:
    """Records the 7-dimension multimodal critique (playbook §4) for an episode.

    Scores file schema:
      {"dimensions": {"dim1": 8, "dim2": 7, ..., "dim7": 7},
       "notes": {"dim1": "warung frontage dry, one bare side wall in shot 6"},
       "mp4": "out/final/<slug>/<slug>-1080p.mp4"}
    Returns 0 when Dimensi 1 is at/above the threshold, 2 when it is
    below (the record is still saved — the block is the point, and the
    follow-up must be able to reference the recorded score).
    """
    data = json.loads(scores_path.read_text(encoding="utf-8"))
    dims = data.get("dimensions", {})
    missing = [k for k in DIMENSION_KEYS if k not in dims]
    if missing:
        print(f"[CRITIQUE FAIL] scores file {scores_path} is missing dimensions: {missing} — all 7 dimensions (dim1..dim7) must be scored 0-10.", file=sys.stderr)
        return 2
    bad = [k for k in DIMENSION_KEYS if not isinstance(dims[k], (int, float)) or not 0 <= float(dims[k]) <= 10]
    if bad:
        print(f"[CRITIQUE FAIL] dimensions must be numbers 0-10, bad: {bad}", file=sys.stderr)
        return 2
    notes = data.get("notes", {})
    record = {
        "episode_id": slug,
        "date": datetime.date.today().isoformat(),
        "mp4": data.get("mp4", ""),
        "dimensions": {k: float(dims[k]) for k in DIMENSION_KEYS},
        "notes": {k: str(v) for k, v in notes.items() if k in DIMENSION_KEYS},
        "dim1_blocked": float(dims["dim1"]) < DIM1_MIN_SCORE,
    }
    CRITIQUES_DIR.mkdir(parents=True, exist_ok=True)
    _save_json(CRITIQUES_DIR / f"{slug}.json", record)
    dim1 = float(dims["dim1"])
    print(f"[CRITIQUE RECORDED] '{slug}': " + ", ".join(f"{k}={dims[k]}" for k in DIMENSION_KEYS) + f" -> {CRITIQUES_DIR / f'{slug}.json'}")
    if dim1 < DIM1_MIN_SCORE:
        print(
            f"[DIM1 BLOCK] Dimensi 1 'Urban Spatial Logic' = {dim1}/10 < {DIM1_MIN_SCORE} — this episode may NOT be closed. "
            f"Record the finding before closing:\n"
            f"  python scripts/learn_from_episode.py --mode feedback --slug {slug} --category spatial_logic "
            f"--note \"<what is spatially wrong, where, and the fix>\" --severity high --auto-sync\n"
            f"(--mode learn will refuse until that lesson exists.)",
            file=sys.stderr,
        )
        return 2
    print(f"[DIM1 OK] Dimensi 1 = {dim1}/10 (>= {DIM1_MIN_SCORE}) — episode may be closed by --mode learn.")
    return 0


def _dim1_close_check(slug: str) -> tuple[bool, str]:
    """S7 close gate (L077): is this episode allowed to be closed?

    Returns (True, note) when the recorded Dimensi 1 is at/above the
    threshold, or below it but resolved by a `spatial_logic` feedback
    lesson for this episode; (False, reason) otherwise. A missing
    critique record fails closed — an unscored episode cannot prove its
    spatial logic is sound.
    """
    critique_path = CRITIQUES_DIR / f"{slug}.json"
    if not critique_path.exists():
        return False, (
            f"No multimodal critique recorded for '{slug}' ({critique_path} missing) — "
            f"watch the stitched MP4 (playbook §4) and record all 7 dimension scores first:\n"
            f"  python scripts/learn_from_episode.py --mode critique --slug {slug} --scores <scores.json>\n"
            f"(--mode learn is the episode CLOSE step and requires the critique record.)"
        )
    critique = _load_json(critique_path, {})
    dim1 = float(critique.get("dimensions", {}).get("dim1", 0))
    if dim1 >= DIM1_MIN_SCORE:
        return True, f"Dimensi 1 = {dim1}/10 (>= {DIM1_MIN_SCORE})"
    lessons_db = _load_lessons({"lessons": []})
    resolving = [
        ls["id"] for ls in lessons_db.get("lessons", [])
        if ls.get("category") == "spatial_logic" and slug in (ls.get("origin_episodes") or [])
    ]
    if resolving:
        return True, f"Dimensi 1 = {dim1}/10 (< {DIM1_MIN_SCORE}) but resolved by feedback lesson(s): {', '.join(resolving)}"
    return False, (
        f"Dimensi 1 'Urban Spatial Logic' = {dim1}/10 < {DIM1_MIN_SCORE} for '{slug}' and no "
        f"`spatial_logic` feedback lesson exists for this episode — the episode may NOT be closed. "
        f"Record the finding (and fix it in the fix round) first:\n"
        f"  python scripts/learn_from_episode.py --mode feedback --slug {slug} --category spatial_logic "
        f"--note \"<what is spatially wrong, where, and the fix>\" --severity high --auto-sync"
    )


def _episode_fingerprint(slug: str) -> dict[str, Any]:
    """Runs the set-novelty gate's --fingerprint for one episode (Stage 3,
    S5c): street seed/layout, dressing triples, cast outfits, set hash.
    Tahap 4 (L142): also runs qa_floor_plan.mjs --fingerprint and merges
    the floor-plan fingerprint (hero lot side+z-bucket, vista, staging
    zone, axis, feature) under `floor_plan` — the durable denah record
    the next episode's plan_site avoids even when the episode folder
    lives on another machine. Returns {} when the episode has no
    breakdown/world to fingerprint (non-street episode) — the caller
    records what it can, never a fake. A failed floor-plan probe only
    drops the `floor_plan` key, never the whole entry.
    """
    ep_dir = REPO / "src" / "series" / slug
    bd = ep_dir / "breakdown.ts"
    world = ep_dir / "world.ts"
    if not bd.exists() or not world.exists():
        return {}
    try:
        out = subprocess.check_output(
            ["node", "scripts/qa_set_novelty.mjs", "--fingerprint", str(bd), str(world)],
            text=True, stderr=subprocess.DEVNULL, cwd=str(REPO),
        )
        fp = json.loads(out)
    except (subprocess.CalledProcessError, json.JSONDecodeError, OSError):
        return {}
    try:
        out = subprocess.check_output(
            ["node", "scripts/qa_floor_plan.mjs", "--fingerprint", slug],
            text=True, stderr=subprocess.DEVNULL, cwd=str(REPO),
        )
        floor_fp = json.loads(out)
    except (subprocess.CalledProcessError, json.JSONDecodeError, OSError):
        floor_fp = None
    if floor_fp:
        fp["floor_plan"] = floor_fp
    return fp


def cmd_learn(
    slug: str,
    mp4: pathlib.Path,
    qa_dir: pathlib.Path,
    archetype: str,
    time_mood: str,
    surprises: list[str],
    auto_sync: bool,
    defects_arg: str = "",
) -> int:
    # S7 (L077): the close gate runs FIRST, before any writes — a
    # blocked episode must not get a composite score, a ledger entry,
    # or a changelog line pretending it closed cleanly.
    dim1_ok, dim1_note = _dim1_close_check(slug)
    if not dim1_ok:
        print(f"[LEARN BLOCKED] {dim1_note}", file=sys.stderr)
        return 1
    metrics = {}
    if mp4.exists():
        metrics.update(_probe_mp4(mp4))
    # The short_qa report lives under <qa-dir>/mp4_qa/report.md (the
    # mp4_qa stage writes it there); fall back to <qa-dir>/report.md for
    # older layouts. Reading a missing path used to silently return {}
    # and score the episode on default metrics (kurma-di-pintu-pak-rt
    # scored a misleading 57.0 that way: low-mud 40.0% / DoF 1.00 defaults
    # instead of the measured 17.3% / 0.78).
    qa_report = qa_dir / "mp4_qa" / "report.md"
    if not qa_report.exists():
        qa_report = qa_dir / "report.md"
    metrics.update(_parse_qa_report(qa_report))
    metrics.update(_inspect_episode_code(slug))

    score, weaknesses = compute_composite_score(metrics)
    lessons_db = _load_lessons({"schema_version": "3.0.0", "lessons": [], "champion_score": 0.0})
    ledger = _load_json(LEDGER_FILE, {})
    playbook = _load_json(PLAYBOOK_FILE, {"devices": []})

    prev_champ = float(lessons_db.get("champion_score", 0.0))
    beat_champ = score > prev_champ
    changelog_bullets = [
        f"Evaluated `{slug}`: Composite **{score}/100** (vs Champion `{lessons_db.get('champion_episode')}` `{prev_champ}/100` -> {'NEW CHAMPION!' if beat_champ else 'BELOW CHAMPION'})",
        f"Metrics: size={metrics.get('size_mb')}MB ({metrics.get('video_mbps')}Mbps), LRA={metrics.get('lra')}, dark={metrics.get('dark_crush_med')}%, DoF={metrics.get('dof_bg_subj')}, camFams={metrics.get('camera_angle_families')}, archDiv={metrics.get('arch_diversity_score')}",
        f"Multimodal critique Dimensi 1: {dim1_note}",
    ]

    # S8a (L091): learn from QA defects — the L032 exception is gone.
    # Every defect class recorded for this episode MUST end the close as
    # a lesson: promote its draft, boost its active lesson, or create
    # one on the spot. A class with no draft is created with a warning
    # (QA final should run --mode draft-lessons first so the rule is
    # reviewed before close) — but it is NEVER dropped silently.
    defects, defects_path = _load_qa_defects(slug, defects_arg, qa_dir)
    if defects_path is None:
        changelog_bullets.append(
            "QA defects: no defects file found (qa/<slug>/defects.json, --defects, or <qa-dir>/defects.json) — "
            "no defect lessons created; QA final must write the file."
        )
        print("[LEARN DEFECTS] No defects file found — no defect lessons created (QA final must write qa/<slug>/defects.json).")
    else:
        promoted = created = boosted = 0
        for defect in defects:
            cls = defect["class"]
            existing = _find_defect_lesson(lessons_db.get("lessons", []), cls)
            if existing and _is_active_lesson(existing):
                _boost_defect_lesson(existing, slug)
                boosted += 1
                changelog_bullets.append(f"Boosted defect lesson `{existing['id']}` (class {cls}) -> w={existing['weight']} (recurrence x{existing['recurrence']})")
            elif existing:  # a draft: promote it to an active lesson
                existing["status"] = "active"
                existing.pop("draft_for_episode", None)
                if slug not in existing.get("origin_episodes", []):
                    existing.setdefault("origin_episodes", []).append(slug)
                promoted += 1
                changelog_bullets.append(f"Promoted draft defect lesson `{existing['id']}` (class {cls}) to active")
            else:  # no lesson at all: create one now (S8a guarantee)
                lesson = _new_defect_lesson(lessons_db, slug, defect, "active")
                lessons_db.setdefault("lessons", []).append(lesson)
                created += 1
                changelog_bullets.append(
                    f"Created defect lesson `{lesson['id']}` (class {cls}) at close — NO draft existed; "
                    f"QA final should run --mode draft-lessons first so defects are reviewed before close"
                )
        print(f"[LEARN DEFECTS] {defects_path}: {len(defects)} defect class(es) — {promoted} promoted, {created} created, {boosted} boosted.")


    # Auto-update champion & lesson weights
    if beat_champ:
        lessons_db["champion_episode"] = slug
        lessons_db["champion_score"] = score

    # Boost or ease lesson weights automatically based on objective outcome
    for ls in lessons_db.get("lessons", []):
        lid = ls["id"]
        regressed = (
            (lid == "L002_ZERO_TEMPORAL_GRAIN_SIZE_CAP" and metrics.get("size_mb", 0) > 55.0)
            or (lid == "L004_NON_REPETITIVE_VILLAGE_ARCHETYPE" and metrics.get("arch_diversity_score", 0) < 0.7)
            or (lid == "L005_CHARACTER_ACTING_ZERO_STASIS" and metrics.get("uses_acting_poses", 0) < 4)
            or (lid == "L006_DYNAMIC_CAMERA_GRAMMAR_AND_CUTAWAY" and metrics.get("camera_angle_families", 0) < 4)
            or (lid == "L008_AUDIO_SPECTRUM_AND_DOF_PRECISION" and metrics.get("dof_bg_subj", 1.0) > 0.75)
        )
        if regressed:
            ls["weight"] = round(min(1.0, float(ls.get("weight", 0.8)) + 0.05), 2)
            ls["recurrence"] = int(ls.get("recurrence", 1)) + 1
            if slug not in ls.get("origin_episodes", []):
                ls.setdefault("origin_episodes", []).append(slug)
            changelog_bullets.append(f"Boosted lesson `{lid}` -> w={ls['weight']} (recurrence x{ls['recurrence']})")

    lessons_db["updated_at"] = datetime.date.today().isoformat()
    _save_lessons(lessons_db)

    # Update Anti-Repetition Ledger (self-contained so anti-repetition works even when old src/series/* folders are deleted!)
    # Stage 3 (S5c): the entry now records the SET FINGERPRINT, not just
    # the label — street seed/layout, dressing triples, cast outfits and
    # the content hash, so the next episode's novelty gate compares
    # content against content.
    fp = _episode_fingerprint(slug)
    ledger.setdefault("used_village_archetypes", []).append({
        "episode": slug,
        "archetype": archetype,
        "time_of_day": time_mood,
        "mood": time_mood,  # Stage 3 (S5c): canonical fingerprint field (the novelty gate reads `mood`; `time_of_day` is kept for check_and_render.py compat)
        "sign_styles": metrics.get("sign_styles_found", []),
        "uses_crowd": bool(metrics.get("uses_crowd", False)),
        "street_seed": fp.get("street_seed"),
        "street_layout": fp.get("street_layout"),
        "street_length_m": fp.get("street_length_m"),
        "street_alley_width_m": fp.get("street_alley_width_m"),
        "street_gutter": fp.get("street_gutter", False),
        "hero_lot": fp.get("hero_lot"),
        # Tahap 4 (L142): the floor-plan fingerprint (hero side+z-bucket,
        # vista, staging zone, axis, feature) — the durable denah record
        # the next plan_site roll avoids. None when the probe could not
        # fingerprint this episode (same None-tolerant pattern as the
        # street_seed / site fields above).
        "floor_plan": fp.get("floor_plan"),
        "set_hash": fp.get("set_hash"),
        "dressing": fp.get("dressing", []),
        "cast": fp.get("cast", []),
        # L124: the site-plan morphology (typology / layout / edges / dominant house DNA / signatures) so the next episode's
        # novelty gate compares WORLD SHAPE against WORLD SHAPE, not just labels.
        **({"site": fp["site"]} if fp.get("site") else {}),
    })
    if time_mood and time_mood not in ledger.get("used_time_moods", []):
        ledger.setdefault("used_time_moods", []).append(time_mood)
    if slug not in ledger.get("used_story_hooks", []):
        ledger.setdefault("used_story_hooks", []).append(slug)
    _save_json(LEDGER_FILE, ledger)

    # Update Creative Playbook win rates (exponential moving update based on beating champion)
    for dev in playbook.get("devices", []):
        if dev["id"] in surprises:
            dev["uses"] = int(dev.get("uses", 0)) + 1
            dev["last_used_episode"] = slug
            outcome = 1.0 if beat_champ else 0.65
            old_wr = float(dev.get("win_rate", 0.85))
            dev["win_rate"] = round(old_wr * 0.7 + outcome * 0.3, 3)
            changelog_bullets.append(f"Playbook `{dev['id']}` uses={dev['uses']}, win_rate -> {dev['win_rate']}")
    _save_json(PLAYBOOK_FILE, playbook)

    # Append immutable record to episodes.jsonl
    rec = {
        "episode_id": slug,
        "date": datetime.date.today().isoformat(),
        "engine_version": "3.0.0",
        "village_archetype": archetype,
        "time_mood": time_mood,
        "metrics": metrics,
        "composite_score": score,
        "auto_weaknesses": weaknesses,
        "human_feedback": [],
        "surprise_devices_used": surprises,
    }
    with EPISODES_FILE.open("a", encoding="utf-8") as f:
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")

    if weaknesses:
        changelog_bullets.append("Weaknesses detected: " + "; ".join(weaknesses))
    _append_changelog(f"Auto-Learn from Episode `{slug}`", changelog_bullets)

    if auto_sync:
        _sync_skill()

    print(f"[LEARN PASS] Episode '{slug}' scored {score}/100 ({'NEW CHAMPION' if beat_champ else f'vs champ {prev_champ}'}). Weaknesses: {weaknesses or 'none'}")
    print(
        "[NEXT MANDATORY STEP — MULTIMODAL MP4 CRITIQUE (v3.3, S7/L077)]:\n"
        f"  Open & watch '{mp4}' directly with your multimodal video+audio reader (NOT only static grids!) and inspect:\n"
        "  1) Urban Spatial Logic & Varied Architecture (zero mid-road buildings, diverse plaster/perumahan/balcony facades, open garden gaps)\n"
        "  2) 2D-Welded Handheld Props & Zero-Floating (ALL buckets/megaphones/lanterns/tools drawn 2D on hands, zero 3D floating socket props!)\n"
        "  3) Visible Sunlight, God-Rays & Crisp Shadows (luminous golden/senja light shafts + warm flare + painterly wispy clouds, not dark overcast!)\n"
        "  4) Zero Green-White Signboards (zero plang_rt_rw/classic_enamel; authentic wood/banner/chalk/blue-number plates & illustrated art)\n"
        "  5) 2D-3D Acting, Crowd Diversity & Continuity (bodyBack when moving away, run/squash animation, varied cast size + village crowds, state/clock sync)\n"
        "  6) Audio Realism & Commercial Safety (real CC0 recordings for real_world sounds, comedic_gag allowed, Voice DSP on megaphones/phones)\n"
        "  7) Camera Grammar v3.3, Transitions & Subtitles (crashZoom/orbitArc/followTrack/parallaxReveal, Rule B cross-dissolve on location/subject change, hard cut only on same-subject size/angle change with camera movement, clean subtitles)\n"
        "  Then RECORD the scores BEFORE closing the episode:\n"
        f"    python scripts/learn_from_episode.py --mode critique --slug {slug} --scores <scores.json>\n"
        f"  (scores.json: {{\"dimensions\": {{\"dim1\": 8, ..., \"dim7\": 7}}, \"notes\": {{\"dim1\": \"...\"}}, \"mp4\": \"{mp4}\"}})\n"
        f"  Dimensi 1 < {DIM1_MIN_SCORE}/10 BLOCKS the close: --mode learn refuses until a --mode feedback --category spatial_logic lesson for this episode exists."
    )
    return 0


def cmd_feedback(slug: str, category: str, note: str, severity: str, auto_sync: bool) -> int:
    lessons_db = _load_lessons({"schema_version": "3.0.0", "lessons": []})
    slug_id = re.sub(r"[^A-Z0-9]+", "_", f"L_FB_{category}_{note[:24]}".upper()).strip("_")
    if _agent_id():
        slug_id = _mint_lesson_id(lessons_db.get("lessons", []), slug_id[2:])  # L-PFX-nnn_FB_<category>_<note>
    lessons_db.setdefault("lessons", []).append({
        "id": slug_id,
        "category": category,
        "severity": severity,
        "weight": 1.0 if severity == "critical" else 0.9,
        "recurrence": 1,
        "origin_episodes": [slug],
        "enforced_by_gate": f"human_feedback:{category}",
        "rule": note,
    })
    lessons_db["updated_at"] = datetime.date.today().isoformat()
    _save_lessons(lessons_db)
    _append_changelog(f"Human Feedback Ingested (`{slug}` / {category})", [f"[{severity.upper()}] {note} -> `{slug_id}`"])
    if auto_sync:
        _sync_skill()
    print(f"[FEEDBACK LEARNED] Added {slug_id} ({severity}) and logged to experience/CHANGELOG.md")
    if category == "spatial_logic":
        print(f"[DIM1] This spatial_logic lesson resolves the Dimensi 1 close block for '{slug}' — --mode learn may now close the episode (after the fix round).")
    return 0


def cmd_draft_lessons(slug: str, defects_arg: str, qa_dir: str, auto_sync: bool) -> int:
    """S8b (L092): the QA-final step. Proposes one DRAFT lesson per QA
    defect class so a human can review the rule before the close.
    Classes already covered by a draft or active lesson are skipped
    (re-running is a no-op). `--mode learn` promotes the drafts at
    close; a class with no draft still gets its lesson created by learn
    itself, so this step is the review point, not a second gate."""
    defects, path = _load_qa_defects(slug, defects_arg, qa_dir)
    if path is None:
        print(
            f"[DRAFT LESSONS] No defects file found for '{slug}' "
            f"(looked for --defects, <qa-dir>/defects.json, qa/{slug}/defects.json) — "
            f"nothing to draft. QA final must write {DEFECTS_FILE_SCHEMA} first.",
        )
        return 0
    lessons_db = _load_lessons({"schema_version": "3.0.0", "lessons": []})
    created: list[str] = []
    skipped: list[str] = []
    for defect in defects:
        existing = _find_defect_lesson(lessons_db.get("lessons", []), defect["class"])
        if existing:
            skipped.append(f"{defect['class']} (already covered by {existing['id']}, status {existing.get('status', 'active')})")
            print(f"[DRAFT SKIP] {defect['class']} already covered by {existing['id']} ({existing.get('status', 'active')}) — no duplicate draft.")
            continue
        lesson = _new_defect_lesson(lessons_db, slug, defect, "draft")
        lessons_db.setdefault("lessons", []).append(lesson)
        created.append(lesson["id"])
        print(f"[DRAFT LESSON] {lesson['id']} ({lesson['severity']}) — {lesson['rule'][:110]}")
    lessons_db["updated_at"] = datetime.date.today().isoformat()
    _save_lessons(lessons_db)
    _append_changelog(
        f"QA Defect Draft Lessons (`{slug}`)",
        [f"Drafted {len(created)} lesson(s) from {path}: {', '.join(created) or '(none)' }"]
        + ([f"Skipped (already covered): {'; '.join(skipped)}"] if skipped else []),
    )
    if auto_sync:
        _sync_skill()
    print(f"[DRAFT LESSONS DONE] {len(created)} draft(s) created, {len(skipped)} skipped — review them in experience/lessons.json, then close with --mode learn (it promotes the drafts).")
    return 0


def _verify_gate_claim(claim: str) -> tuple[str, str]:
    """Verifies one `enforced_by_gate` claim against the code (S8c/L093).

    Returns (verdict, detail); verdicts:
      VALID      — every claimed file exists and every claimed token /
                   identifier is found in at least one referenced file
                   (code or doc — a contract tag like [HORIZON_CORRIDOR]
                   lives in L1, its enforcement in the code).
      UNENFORCED — L131: `human_feedback:*` or stills-QA / human-review
                   enforcement. Human review is NOT a gate: it passed 14
                   defective shots with "0 fail" (hampir-menang), so a
                   lesson enforced only by a human is an unenforced
                   lesson and FAILS the audit until it names a real gate
                   script + [TOKEN] and the gate_change that built it.
      VALID_DOC  — a documentation reference whose file exists (not
                   code-verifiable, but not fictitious).
      NO_CLAIM   — the lesson claims no gate at all.
      FICTITIOUS — a claimed file / token / --mode does not exist.
      UNKNOWN    — no file / mode / human-feedback pattern to check.
    """
    if "human_feedback:" in claim:
        return ("UNENFORCED", "human enforcement only (feedback lesson) — no code gate; point the lesson at the real gate script + [TOKEN]")
    if re.search(r"stills QA|cloud still|coordinator brief|human review", claim, re.IGNORECASE):
        return ("UNENFORCED", "human enforcement only (stills QA / review) — no code gate; point the lesson at the real gate script + [TOKEN]")
    m = re.search(r"learn_from_episode\.py\s+--mode\s+([a-z-]+)", claim)
    if m:
        mode = m.group(1)
        if mode in {"recall", "learn", "feedback", "critique", "draft-lessons", "audit-gates"}:
            return ("VALID", f"--mode {mode} exists in learn_from_episode.py")
        return ("FICTITIOUS", f"--mode {mode} does not exist in learn_from_episode.py")
    skill_root = REPO / ".agents/skills/toon-3d-story-shorts"

    def _resolve_file(name: str) -> pathlib.Path | None:
        """A claimed file, wherever it lives: live scripts/ and src/,
        or the skill package's scripts/ (sync_skill.py)."""
        for cand in (REPO / name, REPO / "scripts" / name, REPO / "src/core" / name,
                     skill_root / "scripts" / name):
            if cand.exists():
                return cand
        return None

    files = re.findall(r"((?:scripts|src)/[A-Za-z0-9_./-]+\.(?:mjs|py|ts))", claim)
    resolved: dict[str, pathlib.Path] = {}
    for f in files:
        p = _resolve_file(f)
        if p is None:
            return ("FICTITIOUS", f"{f} does not exist")
        resolved[f] = p
    for bare in re.findall(r"\b([A-Za-z0-9_-]+\.(?:mjs|py|ts))\b", claim):
        if bare in resolved:
            continue
        p = _resolve_file(bare)
        if p is not None:
            resolved[bare] = p
    docs = re.findall(r"([A-Za-z0-9_./-]+\.md)\b", claim)
    doc_paths: list[pathlib.Path] = []
    for d in docs:
        base = d.split("/")[-1]
        for cand in (REPO / d, skill_root / d, skill_root / "references" / base):
            if cand.exists():
                doc_paths.append(cand)
                break
        else:
            return ("FICTITIOUS", f"{d} does not exist")
    tokens: list[str] = []
    for bracket in re.findall(r"\[([A-Z][A-Z0-9_:]*)\]", claim):
        # "[V3_CRAFT_HARD_GATE:ACTING_VARIETY]" names TWO tokens: the
        # gate family and the sub-gate — both must exist.
        tokens.extend(t for t in bracket.split(":") if t)
    # Identifiers named right after a file path ("file.ts:funcName",
    # "file.mjs checkFoo") — but only CODE-like ones (camelCase or
    # snake_case): plain prose after a path ("horizon.ts footprint
    # guard") is not an identifier.
    idents: list[str] = []
    for f in list(resolved):
        for mm in re.finditer(re.escape(f) + r"[:\s]+([A-Za-z_][A-Za-z0-9_]*)", claim):
            tok = mm.group(1)
            if (re.search(r"[A-Z]", tok) or "_" in tok) and tok not in tokens and tok not in idents:
                idents.append(tok)
    if resolved or doc_paths:
        need = tokens + idents
        if need:
            haystacks = [p.read_text(encoding="utf-8", errors="ignore") for p in list(resolved.values()) + doc_paths]
            # A token is satisfied when found in ANY referenced file:
            # a claim cites several enforcement points, and a token
            # belongs to one of them (e.g. [SUPPORT_INSIDE] lives in
            # propContract.ts, not in qa_breakdown.mjs — both cited).
            missing = [t for t in need if not any(t in h for h in haystacks)]
            if missing:
                return ("FICTITIOUS", f"no referenced file contains {', '.join(missing)}")
        return ("VALID", f"{', '.join(resolved) or '(doc only)'}" + (f" + {', '.join(need)}" if need else ""))
    if docs:
        return ("VALID_DOC", "documentation reference (not code-verifiable)")
    return ("UNKNOWN", "no file / mode / human-feedback pattern found — review manually")


def cmd_audit_gates() -> int:
    """S8c (L093), tightened by L131: audits every lesson's
    `enforced_by_gate` claim. Prints one line per lesson + a summary.
    Exit 1 when any claim is FICTITIOUS (a gate that exists nowhere),
    UNENFORCED (human-only enforcement — no code gate), or
    NEEDS_GATE_CHANGE (the claim names a gate script but the lesson
    carries no `gate_change` — the lesson may be playbook text only,
    which is how 22+ lessons produced 0 lines of gate code).
    UNKNOWN claims are listed for manual review but do not fail the run."""
    lessons_db = _load_lessons({"lessons": []})
    verdicts: dict[str, int] = {}
    failures: list[tuple[str, str, str, str]] = []
    for ls in lessons_db.get("lessons", []):
        claim = (ls.get("enforced_by_gate") or "").strip()
        if not claim:
            verdict, detail = "NO_CLAIM", "no enforced_by_gate claim — nothing to verify"
        else:
            verdict, detail = _verify_gate_claim(claim)
        # L131: a claim that names a gate script must carry the
        # gate_change (commit and/or file) that implemented the
        # enforcement — otherwise the lesson is unverified text.
        if verdict == "VALID" and not ls.get("gate_change"):
            names_script = bool(
                re.search(r"(?:scripts|src)/[A-Za-z0-9_./-]+\.(?:mjs|py|ts)", claim)
                or re.search(r"\b[A-Za-z0-9_-]+\.(?:mjs|py|ts)\b", claim)
            )
            if names_script:
                verdict, detail = (
                    "NEEDS_GATE_CHANGE",
                    "names a gate script but carries no gate_change (commit/file) — add the commit that implemented the enforcement",
                )
        verdicts[verdict] = verdicts.get(verdict, 0) + 1
        mark = {"VALID": "ok", "NON_CODE": "ok", "VALID_DOC": "ok", "NO_CLAIM": "--",
                "FICTITIOUS": "FAIL", "UNKNOWN": "??", "UNENFORCED": "FAIL",
                "NEEDS_GATE_CHANGE": "FAIL"}.get(verdict, "??")
        print(f"[{mark}] {ls['id']}: {verdict} — {detail}  (claim: {claim[:100] or '(none)'})")
        if verdict in ("FICTITIOUS", "UNENFORCED", "NEEDS_GATE_CHANGE"):
            failures.append((ls["id"], verdict, claim, detail))
    total = sum(verdicts.values())
    print(
        f"[GATE AUDIT] {total} lesson(s): "
        + ", ".join(f"{k}={v}" for k, v in sorted(verdicts.items()))
    )
    if failures:
        print("[GATE AUDIT FAIL] Lessons without a verified code gate (fix the claim, implement the gate, or record the gate_change):", file=sys.stderr)
        for lid, verdict, claim, detail in failures:
            print(f"  - {lid} [{verdict}]: {detail} (claim: {claim[:100]})", file=sys.stderr)
        return 1
    print("[GATE AUDIT PASS] Every lesson names a verified code gate with its gate_change.")
    return 0


def cmd_recall_concise(slug: str) -> int:
    """Compact <40-line memory recall + declarative episode quickstart for low-token episode builds."""
    ledger = _load_json(EXP_DIR / "anti_repetition_ledger.json", {})
    lessons_db = _load_lessons({"lessons": []})
    recent_archs = [e.get("archetype") for e in (ledger.get("used_village_archetypes") or [])[-3:] if e.get("archetype")]
    recent_seeds = [e.get("seed") for e in (ledger.get("used_village_archetypes") or [])[-3:] if e.get("seed") is not None]
    recent_themes = [e.get("theme") for e in (ledger.get("used_story_themes") or [])[-3:] if e.get("theme")]
    active = [ls for ls in lessons_db.get("lessons", []) if _is_active_lesson(ls)]
    top = sorted(
        active,
        key=lambda x: ({"critical": 3, "high": 2, "medium": 1, "low": 0}.get(x.get("severity", "medium"), 1), x.get("hits", 1)),
        reverse=True,
    )[:8]
    print(f"=== CONCISE EPISODE RECALL: {slug} ===")
    print(f"Blocked recent archetypes (last 2): {recent_archs[-2:] or ['none']}")
    print(f"Blocked recent seeds: {recent_seeds[-3:] or ['none']}")
    print(f"Recent themes (avoid repeat): {recent_themes[-2:] or ['none']}")
    print("Top Active Guardrails:")
    for ls in top:
        rule = str(ls.get("rule") or ls.get("title") or "").strip().splitlines()[0][:110]
        print(f"  - [{ls.get('id')}] ({ls.get('severity', 'med')}) {rule}")
    print("Declarative Build Flow (Schema v4):")
    print(f"  1. node scripts/plan_episode.mjs --channel cerita.kampung --slug {slug}")
    print(f"  2. node scripts/plan_site.mjs --slug {slug} --brief \"<lokasi/cerita>\"")
    print(f"  3. Author src/series/{slug}/episode.spec.json (episodeSchema.ts)")
    print(f"  4. node scripts/compile_episode.mjs src/series/{slug}/episode.spec.json")
    print(f"  5. python scripts/check_and_render.py --slug {slug} --comp <Comp> --stage preflight")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Self-Evolving Learning by Experience Engine (v3.0)")
    ap.add_argument("--mode", choices=["recall", "learn", "feedback", "critique", "draft-lessons", "audit-gates"], required=True)
    ap.add_argument("--slug", default="")
    ap.add_argument("--concise", action="store_true", help="Emit a compact <40-line action recall + declarative schema guide")
    ap.add_argument("--mp4", default="")
    ap.add_argument("--qa-dir", default="")
    ap.add_argument("--defects", default="", help="Path to the episode's QA defects file (JSON, see DEFECTS_FILE_SCHEMA in this script). Overrides <qa-dir>/defects.json and qa/<slug>/defects.json.")
    ap.add_argument("--archetype", default="unknown")
    ap.add_argument("--time-mood", default="golden_afternoon")
    ap.add_argument("--surprises", default="", help="Comma-separated creative_playbook device IDs")
    ap.add_argument("--category", default="general")
    ap.add_argument("--severity", default="high", choices=["critical", "high", "medium", "low"])
    ap.add_argument("--note", default="")
    ap.add_argument("--scores", default="", help="Path to the 7-dimension critique scores JSON (for --mode critique)")
    ap.add_argument("--auto-sync", action="store_true")
    args = ap.parse_args()

    if args.mode == "audit-gates":
        return cmd_audit_gates()
    if not args.slug:
        print(f"[{args.mode.upper()} FAIL] --slug <slug> is required for --mode {args.mode}", file=sys.stderr)
        return 2
    if args.mode == "recall":
        return cmd_recall_concise(args.slug) if args.concise else cmd_recall(args.slug)
    if args.mode == "draft-lessons":
        return cmd_draft_lessons(args.slug, args.defects, args.qa_dir, args.auto_sync)
    if args.mode == "critique":
        if not args.scores:
            print("[CRITIQUE FAIL] --mode critique requires --scores <scores.json>", file=sys.stderr)
            return 2
        return cmd_critique(args.slug, pathlib.Path(args.scores))
    if args.mode == "learn":
        surprises = [s.strip() for s in args.surprises.split(",") if s.strip()]
        return cmd_learn(
            args.slug,
            pathlib.Path(args.mp4) if args.mp4 else pathlib.Path("__missing__"),
            pathlib.Path(args.qa_dir) if args.qa_dir else pathlib.Path("__missing__"),
            args.archetype,
            args.time_mood,
            surprises,
            args.auto_sync,
            args.defects,
        )
    return cmd_feedback(args.slug, args.category, args.note, args.severity, args.auto_sync)


if __name__ == "__main__":
    sys.exit(main())
