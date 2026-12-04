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

  2b. Multimodal Critique Record (`--mode critique --slug <slug> --scores <file.json>`):
     Records the agent's 7-dimension scores from watching the stitched MP4
     (playbook §4) into `experience/critiques/<slug>.json`. Scores file:
     {"dimensions": {"dim1": 8, ..., "dim7": 7}, "notes": {"dim1": "..."},
      "mp4": "out/final/<slug>/<slug>-1080p.mp4"}. Dimensi 1 below 7/10
     saves the record but exits 2 with a hard block: the episode may NOT
     be closed until the finding is recorded via `--mode feedback
     --category spatial_logic` (and fixed in the fix round).

  3. Human Feedback Ingestion (`--mode feedback --slug <slug> --category <cat> --note "..."`):
     Records user critiques directly into `episodes.jsonl`, creates or boosts an
     enforceable lesson in `lessons.json`, appends to `CHANGELOG.md`, and syncs.
"""
from __future__ import annotations

import argparse
import datetime
import json
import pathlib
import re
import subprocess
import sys
from typing import Any

REPO = pathlib.Path(__file__).resolve().parent.parent
EXP_DIR = REPO / "experience"
EPISODES_FILE = EXP_DIR / "episodes.jsonl"
LESSONS_FILE = EXP_DIR / "lessons.json"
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


def _load_json(path: pathlib.Path, default: Any) -> Any:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def _save_json(path: pathlib.Path, obj: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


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
    lessons_db = _load_json(LESSONS_FILE, {"lessons": [], "champion_score": 0})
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

    used_moods = set(ledger.get("used_time_moods", []))
    next_moods = [m for m in ledger.get("preferred_next_time_moods", []) if m not in used_moods] or ["golden_afternoon"]

    # Sort lessons by severity + weight
    sev_rank = {"critical": 3, "high": 2, "medium": 1, "low": 0}
    top_lessons = sorted(
        lessons_db.get("lessons", []),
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
    lessons_db = _load_json(LESSONS_FILE, {"lessons": []})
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
    Returns {} when the episode has no breakdown/world to fingerprint
    (non-street episode) — the caller records what it can, never a fake."""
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
        return json.loads(out)
    except (subprocess.CalledProcessError, json.JSONDecodeError, OSError):
        return {}


def cmd_learn(
    slug: str,
    mp4: pathlib.Path,
    qa_dir: pathlib.Path,
    archetype: str,
    time_mood: str,
    surprises: list[str],
    auto_sync: bool,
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
    metrics.update(_parse_qa_report(qa_dir / "report.md"))
    metrics.update(_inspect_episode_code(slug))

    score, weaknesses = compute_composite_score(metrics)
    lessons_db = _load_json(LESSONS_FILE, {"schema_version": "3.0.0", "lessons": [], "champion_score": 0.0})
    ledger = _load_json(LEDGER_FILE, {})
    playbook = _load_json(PLAYBOOK_FILE, {"devices": []})

    prev_champ = float(lessons_db.get("champion_score", 0.0))
    beat_champ = score > prev_champ
    changelog_bullets = [
        f"Evaluated `{slug}`: Composite **{score}/100** (vs Champion `{lessons_db.get('champion_episode')}` `{prev_champ}/100` -> {'NEW CHAMPION!' if beat_champ else 'BELOW CHAMPION'})",
        f"Metrics: size={metrics.get('size_mb')}MB ({metrics.get('video_mbps')}Mbps), LRA={metrics.get('lra')}, dark={metrics.get('dark_crush_med')}%, DoF={metrics.get('dof_bg_subj')}, camFams={metrics.get('camera_angle_families')}, archDiv={metrics.get('arch_diversity_score')}",
        f"Multimodal critique Dimensi 1: {dim1_note}",
    ]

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
    _save_json(LESSONS_FILE, lessons_db)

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
        "set_hash": fp.get("set_hash"),
        "dressing": fp.get("dressing", []),
        "cast": fp.get("cast", []),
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
    lessons_db = _load_json(LESSONS_FILE, {"schema_version": "3.0.0", "lessons": []})
    slug_id = re.sub(r"[^A-Z0-9]+", "_", f"L_FB_{category}_{note[:24]}".upper()).strip("_")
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
    _save_json(LESSONS_FILE, lessons_db)
    _append_changelog(f"Human Feedback Ingested (`{slug}` / {category})", [f"[{severity.upper()}] {note} -> `{slug_id}`"])
    if auto_sync:
        _sync_skill()
    print(f"[FEEDBACK LEARNED] Added {slug_id} ({severity}) and logged to experience/CHANGELOG.md")
    if category == "spatial_logic":
        print(f"[DIM1] This spatial_logic lesson resolves the Dimensi 1 close block for '{slug}' — --mode learn may now close the episode (after the fix round).")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Self-Evolving Learning by Experience Engine (v3.0)")
    ap.add_argument("--mode", choices=["recall", "learn", "feedback", "critique"], required=True)
    ap.add_argument("--slug", required=True)
    ap.add_argument("--mp4", default="")
    ap.add_argument("--qa-dir", default="")
    ap.add_argument("--archetype", default="unknown")
    ap.add_argument("--time-mood", default="golden_afternoon")
    ap.add_argument("--surprises", default="", help="Comma-separated creative_playbook device IDs")
    ap.add_argument("--category", default="general")
    ap.add_argument("--severity", default="high", choices=["critical", "high", "medium", "low"])
    ap.add_argument("--note", default="")
    ap.add_argument("--scores", default="", help="Path to the 7-dimension critique scores JSON (for --mode critique)")
    ap.add_argument("--auto-sync", action="store_true")
    args = ap.parse_args()

    if args.mode == "recall":
        return cmd_recall(args.slug)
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
        )
    return cmd_feedback(args.slug, args.category, args.note, args.severity, args.auto_sync)


if __name__ == "__main__":
    sys.exit(main())
