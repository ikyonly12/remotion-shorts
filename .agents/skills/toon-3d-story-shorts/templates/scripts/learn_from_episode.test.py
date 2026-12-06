#!/usr/bin/env python3
"""Self-test for S8 (Stage 4): QA defects become lessons
(`scripts/learn_from_episode.py`).

Builds a throwaway repo skeleton in a temp dir (copies the real
`learn_from_episode.py` + `experience/` + two minimal scratch episodes),
then proves, hermetically — the real `experience/` is never touched:

  1. `--mode draft-lessons` creates one DRAFT lesson per defect class,
     and re-running it is a no-op for covered classes (S8b).
  2. `--mode learn` on a defect-bearing episode WITH drafts PROMOTES
     them to active lessons and closes (exit 0) (S8b close flow).
  3. `--mode learn` on a defect-bearing episode WITHOUT drafts CREATES
     the lesson per defect class itself (S8a) — including an UNKNOWN
     class, whose rule comes from the entry's detail.
  4. `--mode learn` still refuses to close an episode with NO critique
     record (the Dimensi 1 fail-closed gate, L077 — unchanged).
  5. `--mode audit-gates` flags a fictitious gate claim (exit 1) and
     passes the real lessons (exit 0) (S8c).
  6. `--mode recall` FAILS CLOSED when no time mood is available in
     the last-2-episode window — no silent ["golden_afternoon"]
     fallback (S8d/L094) — and recommends an available mood otherwise.
  7. Recall briefs only ACTIVE lessons: superseded L032 and draft
     lessons are never briefed as rules to follow.

Run from the repo root:

  python3 scripts/learn_from_episode.test.py

Exit 0 = every control behaved as expected.
"""
from __future__ import annotations

import json
import re
import os
import pathlib
import shutil
import subprocess
import sys
import tempfile

REPO = pathlib.Path(__file__).resolve().parent.parent
SCRIPT = REPO / "scripts" / "learn_from_episode.py"

SLUG_DRAFT = "scratch-s8-draft"
SLUG_NODRAFT = "scratch-s8-nodraft"
SLUG_NOCRITIQUE = "scratch-s8-nocritique"

DEFECTS_DRAFT = {
    "episode": SLUG_DRAFT,
    "defects": [
        {"class": "SET_KEEPOUT", "severity": "high",
         "detail": "potted plant in staging corridor at (4.0, -4)", "source": "qa_set_logic"},
        {"class": "MIRROR_TEXT", "severity": "critical",
         "detail": "belt 'HARAPAN' reads mirrored in the cutaway", "source": "stills_qa"},
        # Bracketed class on purpose: the loader must normalize it.
        {"class": "[SET_PLANT_SURFACE]", "severity": "high",
         "detail": "fern in gutter water at (-2.15, -12.8)", "source": "qa_set_logic"},
    ],
}
DEFECTS_NODRAFT = {
    "episode": SLUG_NODRAFT,
    "defects": [
        {"class": "SET_FURNITURE_WATER", "severity": "high",
         "detail": "bench stands in gutter water at (-2.29, -4)", "source": "qa_set_logic"},
        # Unknown class: no catalog entry — the rule must come from detail.
        {"class": "WEIRD_NEW_DEFECT", "severity": "medium",
         "detail": "a test-only defect class with no catalog entry", "source": "qa_final"},
    ],
}


def _critique(slug: str) -> dict:
    return {
        "episode_id": slug, "date": "2026-12-04", "mp4": "",
        "dimensions": {f"dim{i}": 8 for i in range(1, 8)},
        "notes": {}, "dim1_blocked": False,
    }


def _write_episode(root: pathlib.Path, slug: str, with_critique: bool, defects: dict | None) -> None:
    ep = root / "src" / "series" / slug
    ep.mkdir(parents=True, exist_ok=True)
    (ep / "story.ts").write_text(
        'export const STORY = [{ id: 1, a: "shot1" }];\n', encoding="utf-8")
    (ep / "world.ts").write_text(
        'import { createVillageStreet } from "../../core/architecture";\n'
        'export const WORLD = createVillageStreet({ key: "tst", archetype: "kampung_jawa_tradisional", seed: 1, lengthM: 40 });\n',
        encoding="utf-8")
    (ep / "breakdown.ts").write_text(
        'export const STORY_BREAKDOWN = { title: "test", worldContext: { villageArchetype: "kampung_jawa_tradisional", contextualStructures: ["a", "b", "c"] }, locations: [] };\n',
        encoding="utf-8")
    if with_critique:
        cdir = root / "experience" / "critiques"
        cdir.mkdir(parents=True, exist_ok=True)
        (cdir / f"{slug}.json").write_text(json.dumps(_critique(slug)), encoding="utf-8")
    if defects is not None:
        qdir = root / "qa" / slug
        qdir.mkdir(parents=True, exist_ok=True)
        (qdir / "defects.json").write_text(json.dumps(defects, indent=2), encoding="utf-8")


def main() -> int:
    passed = 0

    def check(name: str, fn) -> None:
        nonlocal passed
        fn()
        passed += 1
        print(f"  PASS {name}")

    def run(root: pathlib.Path, *args: str) -> subprocess.CompletedProcess:
        return subprocess.run(
            [sys.executable, "scripts/learn_from_episode.py", *args],
            cwd=str(root), text=True, capture_output=True, timeout=120,
            # Multi-agent: new lessons are minted per agent (L-CLA-nnn) into experience/lessons.d/claude/.
            env={**os.environ, "AGENT_ID": "claude"},
        )

    def lessons(root: pathlib.Path) -> list[dict]:
        """lessons.json + experience/lessons.d/<agent>/*.json — the same merge the script reads."""
        out = json.loads((root / "experience" / "lessons.json").read_text(encoding="utf-8"))["lessons"]
        for f in sorted((root / "experience" / "lessons.d").glob("*/*.json")):
            out.append(json.loads(f.read_text(encoding="utf-8")))
        return out

    def by_defect(root: pathlib.Path, cls: str) -> dict | None:
        for ls in lessons(root):
            if ls.get("defect_class") == cls:
                return ls
        return None

    with tempfile.TemporaryDirectory(prefix="s8-test-") as tmp:
        root = pathlib.Path(tmp)
        (root / "scripts").mkdir()
        shutil.copy2(SCRIPT, root / "scripts" / "learn_from_episode.py")
        shutil.copytree(REPO / "experience", root / "experience")
        # The gate-claim audit verifies claims against the code, so the
        # skeleton needs the code it checks: all scripts, src/core, and
        # the skill package files claims can cite (sync_skill.py, L1,
        # playbook). __pycache__ is skipped — it is not code.
        shutil.copytree(REPO / "scripts", root / "scripts",
                        dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__"))
        shutil.copytree(REPO / "src" / "core", root / "src" / "core",
                        ignore=shutil.ignore_patterns("__pycache__"))
        skill = root / ".agents" / "skills" / "toon-3d-story-shorts"
        (skill / "scripts").mkdir(parents=True)
        shutil.copy2(REPO / ".agents/skills/toon-3d-story-shorts/scripts/sync_skill.py",
                     skill / "scripts" / "sync_skill.py")
        shutil.copytree(REPO / ".agents/skills/toon-3d-story-shorts/references",
                        skill / "references")
        shutil.copy2(REPO / ".agents/skills/toon-3d-story-shorts/SKILL.md",
                     skill / "SKILL.md")
        _write_episode(root, SLUG_DRAFT, True, DEFECTS_DRAFT)
        _write_episode(root, SLUG_NODRAFT, True, DEFECTS_NODRAFT)
        _write_episode(root, SLUG_NOCRITIQUE, False, DEFECTS_DRAFT)

        # 0. Baseline data: L032 superseded, L088 + L091-L096 present
        # (L089/L090 are Antigravity's bespoke-setting/anti-collapse lessons
        # on main; the Stage 4 plant-species/density lessons renumbered to
        # L095/L096 at the merge with origin/main 7930cfc).
        def t0():
            assert any(ls["id"].startswith("L032_") and ls.get("status") == "superseded" for ls in lessons(root)), "L032 must be superseded"
            for n in list(range(88, 89)) + list(range(91, 97)):
                assert any(ls["id"].startswith(f"L{n:03d}_") for ls in lessons(root)), f"L{n:03d} missing"
        check("baseline: L032 superseded, L088 + L091-L096 present", t0)

        # 1. draft-lessons creates one draft per class (bracket normalized).
        def t1():
            r = run(root, "--mode", "draft-lessons", "--slug", SLUG_DRAFT)
            assert r.returncode == 0, f"draft-lessons failed:\n{r.stdout}\n{r.stderr}"
            assert "[DRAFT LESSON] " in r.stdout
            for cls in ("SET_KEEPOUT", "MIRROR_TEXT", "SET_PLANT_SURFACE"):
                ls = by_defect(root, cls)
                assert ls is not None, f"no lesson for {cls}"
                assert ls.get("status") == "draft", f"{cls} lesson is not a draft: {ls.get('status')}"
                assert ls.get("draft_for_episode") == SLUG_DRAFT
            lid = by_defect(root, "SET_PLANT_SURFACE")["id"]
            assert re.match(r"^L-CLA-\d{3}_QA_DEFECT_SET_PLANT_SURFACE$", lid), f"draft id must be agent-namespaced, got {lid}"
            assert (root / "experience" / "lessons.d" / "claude" / f"{lid}.json").exists(), "a new lesson is its own file in lessons.d/<agent>/"
            base_ids = {x["id"] for x in json.loads((root / "experience" / "lessons.json").read_text(encoding="utf-8"))["lessons"]}
            assert lid not in base_ids, "a new lesson must not be written into the shared lessons.json"
            # Re-run: no duplicates, all skipped.
            r2 = run(root, "--mode", "draft-lessons", "--slug", SLUG_DRAFT)
            assert r2.returncode == 0
            assert r2.stdout.count("[DRAFT SKIP]") == 3, f"re-run must skip all 3, got:\n{r2.stdout}"
            assert sum(1 for ls in lessons(root) if ls.get("defect_class") in ("SET_KEEPOUT", "MIRROR_TEXT", "SET_PLANT_SURFACE")) == 3
        check("draft-lessons creates 3 drafts, re-run is a no-op", t1)

        # 2. learn WITH drafts promotes them and closes.
        def t2():
            r = run(root, "--mode", "learn", "--slug", SLUG_DRAFT, "--qa-dir", f"qa/{SLUG_DRAFT}",
                    "--archetype", "kampung_jawa_tradisional", "--time-mood", "morning_mist")
            assert r.returncode == 0, f"learn failed:\n{r.stdout}\n{r.stderr}"
            assert "3 promoted, 0 created, 0 boosted" in r.stdout, f"expected 3 promoted:\n{r.stdout}"
            for cls in ("SET_KEEPOUT", "MIRROR_TEXT", "SET_PLANT_SURFACE"):
                ls = by_defect(root, cls)
                assert ls.get("status") == "active", f"{cls} draft was not promoted"
                assert "draft_for_episode" not in ls
            eps = (root / "experience" / "episodes.jsonl").read_text(encoding="utf-8")
            assert SLUG_DRAFT in eps, "learn must append the episode record"
        check("learn promotes drafts to active and closes", t2)

        # 3. learn WITHOUT drafts creates the lessons itself (S8a).
        def t3():
            r = run(root, "--mode", "learn", "--slug", SLUG_NODRAFT, "--qa-dir", f"qa/{SLUG_NODRAFT}",
                    "--archetype", "kampung_jawa_tradisional", "--time-mood", "morning_mist")
            assert r.returncode == 0, f"learn failed:\n{r.stdout}\n{r.stderr}"
            assert "0 promoted, 2 created, 0 boosted" in r.stdout, f"expected 2 created:\n{r.stdout}"
            fw = by_defect(root, "SET_FURNITURE_WATER")
            assert fw is not None and fw.get("status") == "active"
            assert fw["enforced_by_gate"] == "scripts/qa_set_logic.mjs [SET_FURNITURE_WATER]"
            weird = by_defect(root, "WEIRD_NEW_DEFECT")
            assert weird is not None and weird.get("status") == "active"
            assert "test-only defect class" in weird["rule"], "unknown class rule must come from the entry detail"
            assert weird["enforced_by_gate"] == f"qa/{SLUG_NODRAFT}/defects.json"
            # Second learn on the same episode BOOSTS instead of duplicating.
            r2 = run(root, "--mode", "learn", "--slug", SLUG_NODRAFT, "--qa-dir", f"qa/{SLUG_NODRAFT}",
                     "--archetype", "kampung_jawa_tradisional", "--time-mood", "morning_mist")
            assert r2.returncode == 0
            assert "0 promoted, 0 created, 2 boosted" in r2.stdout, f"expected 2 boosted:\n{r2.stdout}"
            assert sum(1 for ls in lessons(root) if ls.get("defect_class") == "SET_FURNITURE_WATER") == 1
        check("learn creates missing defect lessons, then boosts on re-close", t3)

        # 4. Dimensi 1 fail-closed gate still works (no critique record).
        def t4():
            r = run(root, "--mode", "learn", "--slug", SLUG_NOCRITIQUE, "--qa-dir", f"qa/{SLUG_NOCRITIQUE}",
                    "--archetype", "kampung_jawa_tradisional", "--time-mood", "morning_mist")
            assert r.returncode == 1, f"learn without a critique must refuse, got {r.returncode}:\n{r.stdout}"
            assert "LEARN BLOCKED" in r.stderr or "LEARN BLOCKED" in r.stdout
        check("learn refuses without a critique record (L077 unchanged)", t4)

        # 5. audit-gates flags a fictitious claim, passes real lessons.
        def t5():
            p = root / "experience" / "lessons.json"
            db = json.loads(p.read_text(encoding="utf-8"))
            db["lessons"].append({
                "id": "L999_FAKE_GATE_TEST", "category": "world", "severity": "high",
                "weight": 0.9, "recurrence": 1, "origin_episodes": ["scratch-s8-test"],
                "enforced_by_gate": "scripts/qa_breakdown.mjs [TOTALLY_FAKE_TOKEN]",
                "rule": "test-only fake claim",
            })
            p.write_text(json.dumps(db, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            r = run(root, "--mode", "audit-gates")
            assert r.returncode == 1, f"audit-gates must fail on a fake claim:\n{r.stdout}"
            assert "L999_FAKE_GATE_TEST" in r.stdout and "FICTITIOUS" in r.stdout
            db["lessons"] = [ls for ls in db["lessons"] if ls["id"] != "L999_FAKE_GATE_TEST"]
            p.write_text(json.dumps(db, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            r2 = run(root, "--mode", "audit-gates")
            assert r2.returncode == 0, f"audit-gates must pass real lessons:\n{r2.stdout}\n{r2.stderr}"
            assert "No fictitious gate claims" in r2.stdout
        check("audit-gates flags a fake claim and passes real lessons", t5)

        # 6. recall fails closed on moods (no silent golden_afternoon).
        def t6():
            lp = root / "experience" / "anti_repetition_ledger.json"
            ledger = json.loads(lp.read_text(encoding="utf-8"))
            ledger["preferred_next_time_moods"] = ["golden_afternoon", "morning_mist"]
            ledger["used_village_archetypes"] = [
                {"episode": "e1", "archetype": "gang_padat_kota", "mood": "golden_afternoon"},
                {"episode": "e2", "archetype": "kampung_pesisir_panggung", "mood": "morning_mist"},
            ]
            lp.write_text(json.dumps(ledger, indent=2), encoding="utf-8")
            r = run(root, "--mode", "recall", "--slug", "scratch-next")
            assert r.returncode == 1, f"recall must fail closed on moods, got {r.returncode}:\n{r.stdout}"
            assert "[RECALL FAIL]" in r.stderr
            assert "Recommended Unused Time/Weather Moods" not in r.stdout
            ledger["preferred_next_time_moods"] = ["golden_afternoon", "morning_mist", "dusk_twilight"]
            lp.write_text(json.dumps(ledger, indent=2), encoding="utf-8")
            r2 = run(root, "--mode", "recall", "--slug", "scratch-next")
            assert r2.returncode == 0, f"recall must pass with an available mood:\n{r2.stdout}\n{r2.stderr}"
            assert "dusk_twilight" in r2.stdout
        check("recall fails closed on moods, passes when one is available", t6)

        # 7. Recall briefs only ACTIVE lessons (no L032, no drafts).
        def t7():
            # Mint one fresh draft now (a class no active lesson covers),
            # then recall: the draft must NOT be briefed as a rule.
            fresh = root / "qa" / "scratch-s8-recall" / "defects.json"
            fresh.parent.mkdir(parents=True, exist_ok=True)
            fresh.write_text(json.dumps({
                "episode": "scratch-s8-recall",
                "defects": [{"class": "BARE_SIDE_WALL", "severity": "medium",
                             "detail": "bare house side fills the background in shot 6",
                             "source": "stills_qa"}],
            }), encoding="utf-8")
            r0 = run(root, "--mode", "draft-lessons", "--slug", "scratch-s8-recall")
            assert r0.returncode == 0, f"draft-lessons failed:\n{r0.stdout}\n{r0.stderr}"
            draft = by_defect(root, "BARE_SIDE_WALL")
            assert draft is not None and draft.get("status") == "draft"
            r = run(root, "--mode", "recall", "--slug", "scratch-next")
            assert r.returncode == 0
            assert "L032_QA_DEFECTS_VIA_FEEDBACK_NOT_LEARN" not in r.stdout
            assert draft["id"] not in r.stdout, f"draft {draft['id']} must not be briefed as a rule"
        check("recall briefs only active lessons", t7)

    print(f"[LEARN FROM EPISODE SELF-TEST PASS] {passed}/8 controls behaved as expected.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
