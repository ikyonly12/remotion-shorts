#!/usr/bin/env python3
"""Synchronize L1 engine files from repository workspace <-> distributable skill templates.

Usage:
  python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --update
  python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --check
  python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --update --sync-global
"""
import argparse
import pathlib
import shutil
import sys

SKILL_DIR = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_REPO = SKILL_DIR.parent.parent.parent
TEMPLATES_DIR = SKILL_DIR / "templates"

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
        dst_f.write_bytes(norm_bytes(src_f))
    print(f"[SYNC UPDATE] Copied {len(pairs)} files into {TEMPLATES_DIR.relative_to(repo)}")
    return 0


def do_check(repo: pathlib.Path) -> int:
    pairs = iter_repo_pairs(repo)
    expected_dsts = {dst.resolve() for _, dst in pairs}
    diffs: list[str] = []

    for src_f, dst_f in pairs:
        if not dst_f.exists():
            diffs.append(f"MISSING in templates: {dst_f.relative_to(SKILL_DIR)}")
        elif norm_bytes(src_f) != norm_bytes(dst_f):
            diffs.append(f"DRIFT: {src_f.relative_to(repo)} != {dst_f.relative_to(SKILL_DIR)}")

    if TEMPLATES_DIR.exists():
        for existing in sorted(TEMPLATES_DIR.rglob("*")):
            if existing.is_file() and existing.resolve() not in expected_dsts:
                diffs.append(f"STALE template file: {existing.relative_to(SKILL_DIR)}")

    if diffs:
        print("[SYNC CHECK FAIL]", *diffs, sep="\n  ")
        return 1
    print(f"[SYNC CHECK PASS] All {len(pairs)} L1 engine/script/config/reference files match repo with zero drift.")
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
