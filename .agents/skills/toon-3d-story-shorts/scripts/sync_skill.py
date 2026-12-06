#!/usr/bin/env python3
"""Synchronize L1 engine files from repository workspace <-> distributable skill templates.

Usage:
  python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --update
  python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --check
  python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --update --sync-global
"""
import argparse
import json
import pathlib
import shutil
import sys

SKILL_DIR = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_REPO = SKILL_DIR.parent.parent.parent
TEMPLATES_DIR = SKILL_DIR / "templates"

# Private creator episode identifiers that MUST NEVER leak into the commercial/distributable skill package!
PRIVATE_RELEASE_DENYLIST = (
    "kampung-bentar-doang",
    "kampung-nyiram-aspal-subuh",
    "warung-toa-ayam-subuh",
    "kentongan-salah-kode-ronda",
    "kampung-pamer-genteng",
    "pov-dompet-gajian",
    "wrapped-akun-patungan-rt05",
    "pak_darman",
    "warung_bu_yati",
    "tetangga_bilang_bentar_doang",
    "dimas",
    "mas_agung",
    "mas agung",
    "warung agung",
    "mbak_rina",
    "mbak rina",
    "bu_lilis",
    "bu lilis",
    "wrapped-audio-twin-gang",
    "bu_ratna",
    "bu ratna",
    "mba_sari",
    "mbak sari",
    "bang_opik",
    "bang opik",
)

SAN_CHANGELOG = """# Learning by Experience — Automatic Skill Evolution Log (Commercial Clean Baseline)

This workspace starts with a clean, self-contained `experience/` ledger pre-loaded with all calibrated
`v3.3.0` engineering lessons (`lessons.json`) and creative surprise devices (`creative_playbook.json`).
Every episode you produce in this repository automatically records its own metrics, anti-repetition
fingerprint, and learned weight updates here via `scripts/learn_from_episode.py`.

## [v3.3.0] Clean Engine Baseline Initialized
- Calibrated L1 PBR + Editorial 2D engine, 2D-welded handheld props, volumetric sunlight/god-rays,
  varied Indonesian architecture (`perumahan_lama_80an`, `house_2f_balkon`, `house_perumahan_kluster`),
  village crowd builder, Camera Grammar v3.3, real-3D Box3 physics QA, and commercial-safe CC0 SFX.
"""


def sanitize_experience_bytes(rel_name: str, raw: bytes) -> bytes:
    """Produces a 100% commercial-release sanitized template for experience/* (zero private creator episodes!)."""
    if rel_name.startswith("critiques/"):
        # S7: multimodal critique records are per-workspace private records
        # (episode slug + reviewer notes) — they are never distributed.
        # iter_repo_pairs excludes them too; this is the belt-and-braces
        # guard so a stray critiques file can never ship a private slug.
        return b""
    if rel_name == "episodes.jsonl":
        return b""
    if rel_name == "CHANGELOG.md":
        return SAN_CHANGELOG.encode("utf-8")
    if rel_name == "anti_repetition_ledger.json":
        data = json.loads(raw.decode("utf-8"))
        clean = {
            "schema_version": "3.3.0",
            "used_village_archetypes": [],
            "available_village_archetypes": data.get(
                "available_village_archetypes",
                [
                    "gang_padat_kota",
                    "kampung_jawa_tradisional",
                    "perumahan_lama_80an",
                    "kampung_pesisir_panggung",
                    "desa_lereng_gunung",
                ],
            ),
            "used_time_moods": [],
            "preferred_next_time_moods": data.get(
                "preferred_next_time_moods",
                ["golden_afternoon", "morning_mist", "overcast_breeze", "dusk_twilight"],
            ),
            "used_hero_props": [],
            "used_story_hooks": [],
            "used_voice_casts": {},
        }
        return (json.dumps(clean, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
    if rel_name == "lessons.json":
        data = json.loads(raw.decode("utf-8"))
        clean_lessons = []
        for ls in data.get("lessons", []):
            item = dict(ls)
            item["origin_episodes"] = ["engine_calibration"]
            item["recurrence"] = 1
            clean_lessons.append(item)
        clean = {
            "schema_version": data.get("schema_version", "3.3.0"),
            "updated_at": data.get("updated_at", "2026-12-03"),
            "champion_episode": None,
            "champion_score": 0.0,
            "lessons": clean_lessons,
        }
        return (json.dumps(clean, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
    if rel_name.startswith("lessons.d/") and rel_name.endswith(".json"):
        # Multi-agent lessons (one file per lesson, experience/lessons.d/<agent>/): same scrub as lessons.json.
        item = json.loads(raw.decode("utf-8"))
        item["origin_episodes"] = ["engine_calibration"]
        item["recurrence"] = 1
        item.pop("draft_for_episode", None)
        return (json.dumps(item, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
    if rel_name == "creative_playbook.json":
        data = json.loads(raw.decode("utf-8"))
        clean_devs = []
        for dev in data.get("devices", []):
            item = dict(dev)
            item["uses"] = 0
            item["last_used_episode"] = None
            clean_devs.append(item)
        clean = {
            "schema_version": data.get("schema_version", "3.3.0"),
            "devices": clean_devs,
        }
        return (json.dumps(clean, indent=2, ensure_ascii=False) + "\n").encode("utf-8")
    return raw


def expected_template_bytes(repo: pathlib.Path, src_f: pathlib.Path, dst_f: pathlib.Path) -> bytes:
    raw = norm_bytes(src_f)
    try:
        rel_exp = dst_f.relative_to(TEMPLATES_DIR / "experience")
        return sanitize_experience_bytes(rel_exp.as_posix(), raw)
    except ValueError:
        return raw


def scan_private_release_leaks() -> list[str]:
    """Audits EVERY file inside the distributable skill directory for private episode slugs/names."""
    leaks: list[str] = []
    self_path = pathlib.Path(__file__).resolve()
    for f in sorted(SKILL_DIR.rglob("*")):
        if not f.is_file() or "__pycache__" in f.parts or f.resolve() == self_path:
            continue
        if f.suffix not in {".ts", ".tsx", ".py", ".mjs", ".js", ".json", ".jsonl", ".md", ".yml", ".yaml"}:
            continue
        txt = f.read_text(encoding="utf-8", errors="ignore").lower()
        for tok in PRIVATE_RELEASE_DENYLIST:
            if tok in txt:
                leaks.append(f"PRIVATE LEAK '{tok}' found in {f.relative_to(SKILL_DIR)}")
    return leaks

DIR_SYNC_MAP = [
    ("src/core", "src/core", {".ts", ".tsx", ".md"}),
    ("src/calibration", "src/calibration", {".ts", ".tsx"}),
    ("scripts", "scripts", {".py", ".mjs"}),
    (".github/workflows", "workflows", {".yml", ".yaml"}),
    ("experience", "experience", {".json", ".jsonl", ".md"}),
]

CONFIG_SYNC_FILES = [
    ("AGENTS.md", "config/AGENTS.md"),
    ("package.json", "config/package.json"),
    ("tsconfig.json", "config/tsconfig.json"),
    ("eslint.config.mjs", "config/eslint.config.mjs"),
    ("remotion.config.ts", "config/remotion.config.ts"),
    (".prettierrc", "config/.prettierrc"),
    (".gitignore", "config/.gitignore"),
    ("src/index.ts", "config/src_index.ts"),
    ("public/pbr/LICENSES.md", "config/pbr_LICENSES.md"),
    ("public/models/MANIFEST.json", "config/models_MANIFEST.json"),
    ("public/models/CATALOG_INDEX.json", "config/models_CATALOG_INDEX.json"),
    ("public/sfx/MANIFEST.json", "config/sfx_MANIFEST.json"),
    ("public/sfx/LICENSES.md", "config/sfx_LICENSES.md"),
]


def norm_bytes(path: pathlib.Path) -> bytes:
    raw = path.read_bytes()
    return raw.replace(b"\r\n", b"\n")


def iter_repo_pairs(repo: pathlib.Path) -> list[tuple[pathlib.Path, pathlib.Path]]:
    pairs: list[tuple[pathlib.Path, pathlib.Path]] = []
    for src_rel, dst_rel, exts in DIR_SYNC_MAP:
        src_root = repo / src_rel
        dst_root = TEMPLATES_DIR / dst_rel
        if not src_root.exists():
            continue
        for f in sorted(src_root.rglob("*")):
            if not f.is_file():
                continue
            if "__pycache__" in f.parts or f.suffix not in exts:
                continue
            if src_rel == "experience" and "critiques" in f.parts:
                # S7: per-workspace private critique records — never synced.
                continue
            rel = f.relative_to(src_root)
            pairs.append((f, dst_root / rel))

    for src_rel, dst_rel in CONFIG_SYNC_FILES:
        src_f = repo / src_rel
        if src_f.exists():
            pairs.append((src_f, TEMPLATES_DIR / dst_rel))

    catalog = repo / "src/core/CATALOG.md"
    if catalog.exists():
        pairs.append((catalog, SKILL_DIR / "references/CATALOG.md"))
    return pairs


def do_update(repo: pathlib.Path) -> int:
    if TEMPLATES_DIR.exists():
        shutil.rmtree(TEMPLATES_DIR)
    pairs = iter_repo_pairs(repo)
    for src_f, dst_f in pairs:
        dst_f.parent.mkdir(parents=True, exist_ok=True)
        dst_f.write_bytes(expected_template_bytes(repo, src_f, dst_f))
    print(f"[SYNC UPDATE] Copied {len(pairs)} files (with sanitized commercial templates/experience/) into {TEMPLATES_DIR.relative_to(repo)}")
    return 0


def do_check(repo: pathlib.Path) -> int:
    pairs = iter_repo_pairs(repo)
    expected_dsts = {dst.resolve() for _, dst in pairs}
    diffs: list[str] = []

    for src_f, dst_f in pairs:
        if not dst_f.exists():
            diffs.append(f"MISSING in templates: {dst_f.relative_to(SKILL_DIR)}")
        elif expected_template_bytes(repo, src_f, dst_f) != norm_bytes(dst_f):
            diffs.append(f"DRIFT: {src_f.relative_to(repo)} != {dst_f.relative_to(SKILL_DIR)}")

    if TEMPLATES_DIR.exists():
        for existing in sorted(TEMPLATES_DIR.rglob("*")):
            if existing.is_file() and existing.resolve() not in expected_dsts:
                diffs.append(f"STALE template file: {existing.relative_to(SKILL_DIR)}")

    leaks = scan_private_release_leaks()
    if leaks:
        diffs.extend(leaks)

    if diffs:
        print("[SYNC CHECK FAIL]", *diffs, sep="\n  ")
        return 1
    print(f"[SYNC CHECK PASS] All {len(pairs)} L1 engine/script/config/reference files match repo with zero drift AND 0 private release leaks.")
    return 0


def sync_to_global(dest_dirs: list[pathlib.Path]) -> None:
    for dest in dest_dirs:
        if dest.resolve() == SKILL_DIR.resolve():
            continue
        if dest.exists():
            shutil.rmtree(dest)
        shutil.copytree(SKILL_DIR, dest, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
        print(f"[GLOBAL SYNC] Mirrored complete skill package -> {dest}")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=str(DEFAULT_REPO), help="Repository root containing src/core and scripts/")
    ap.add_argument("--update", action="store_true", help="Copy latest repo files into skill templates")
    ap.add_argument("--check", action="store_true", help="Verify zero drift between repo and skill templates")
    ap.add_argument("--sync-global", action="store_true", help="Mirror skill into ~/.gemini/config/skills/toon-3d-story-shorts")
    ap.add_argument("--global-dir", action="append", default=[], help="Optional extra skill directory to mirror into")
    args = ap.parse_args()

    repo = pathlib.Path(args.repo).resolve()
    if args.update:
        rc = do_update(repo)
        if rc != 0:
            return rc

    if args.sync_global or args.global_dir:
        targets = [pathlib.Path.home() / ".gemini/config/skills/toon-3d-story-shorts"]
        targets.extend(pathlib.Path(p).expanduser() for p in args.global_dir)
        sync_to_global(targets)

    if args.check or not (args.update or args.sync_global or args.global_dir):
        return do_check(repo)
    return 0


if __name__ == "__main__":
    sys.exit(main())
