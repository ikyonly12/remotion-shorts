#!/usr/bin/env python3
"""Portable bootstrapper for Toon 3D Story Shorts workspaces.

Installs/updates the tuned L1 Three.js + Remotion engine (`src/core/`), deterministic QA &
TTS/audio scripts (`scripts/`), CI workflows (`.github/workflows/`), calibration benchmark
(`src/calibration/`), starter configs, and free CC0 1K Poly Haven HDRI/PBR assets (`public/pbr/`).

Zero third-party Python packages required (Python 3.9+ stdlib only).

Usage:
  python bootstrap_workspace.py --target .
  python bootstrap_workspace.py --target /path/to/new-repo --skip-assets
"""
import argparse
import json
import pathlib
import shutil
import sys
import urllib.request

SKILL_DIR = pathlib.Path(__file__).resolve().parent.parent
TEMPLATES_DIR = SKILL_DIR / "templates"

POLYHAVEN_HDRIS = {
    "bambanani_sunset": "pbr/hdri/bambanani_sunset_1k.hdr",
    "cobblestone_street_night": "pbr/hdri/cobblestone_street_night_1k.hdr",
    "belfast_sunset_puresky": "pbr/hdri/belfast_sunset_puresky_1k.hdr",
}

POLYHAVEN_PBR_SETS = [
    "asphalt_02",
    "chipped_concrete",
    "blue_plaster_weathered",
    "clay_plaster",
    "clay_roof_tiles_02",
    "brick_4",
]

STARTER_ROOT_TSX = """import { Composition } from "remotion";
import { CalibrationPBR, CALIBRATION_PBR_FRAMES } from "./calibration/CalibrationPBR";

export const RemotionRoot: React.FC = () => {
\treturn (
\t\t<>
\t\t\t<Composition
\t\t\t\tid="CalibrationPBR"
\t\t\t\tcomponent={CalibrationPBR}
\t\t\t\tdurationInFrames={CALIBRATION_PBR_FRAMES}
\t\t\t\tfps={30}
\t\t\t\twidth={1080}
\t\t\t\theight={1920}
\t\t\t/>
\t\t</>
\t);
};
"""


def copy_tree_clean(src_dir: pathlib.Path, dst_dir: pathlib.Path) -> int:
    count = 0
    if not src_dir.exists():
        raise FileNotFoundError(f"Missing skill template folder: {src_dir}")
    for src_f in sorted(src_dir.rglob("*")):
        if not src_f.is_file() or "__pycache__" in src_f.parts:
            continue
        rel = src_f.relative_to(src_dir)
        dst_f = dst_dir / rel
        dst_f.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src_f, dst_f)
        count += 1
    return count


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "toon-3d-story-shorts/2.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download_file(url: str, dst: pathlib.Path) -> None:
    if dst.exists() and dst.stat().st_size > 1024:
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "toon-3d-story-shorts/2.0"})
    with urllib.request.urlopen(req, timeout=45) as resp, open(dst, "wb") as out:
        shutil.copyfileobj(resp, out)


def download_polyhaven_assets(target: pathlib.Path) -> int:
    fetched = 0
    for asset_id, rel_out in POLYHAVEN_HDRIS.items():
        dst = target / "public" / rel_out
        if dst.exists() and dst.stat().st_size > 1024:
            continue
        print(f"[ASSETS] Fetching HDRI {asset_id} (1k CC0)...")
        data = fetch_json(f"https://api.polyhaven.com/files/{asset_id}")
        url = data["hdri"]["1k"]["hdr"]["url"]
        download_file(url, dst)
        fetched += 1

    for set_id in POLYHAVEN_PBR_SETS:
        maps = [("Diffuse", "diff_1k.jpg"), ("nor_gl", "nor_gl_1k.jpg"), ("Rough", "rough_1k.jpg")]
        missing = [(m, f) for m, f in maps if not (target / "public/pbr" / set_id / f).exists()]
        if not missing:
            continue
        print(f"[ASSETS] Fetching PBR set {set_id} (1k CC0)...")
        data = fetch_json(f"https://api.polyhaven.com/files/{set_id}")
        for key_name, fname in missing:
            url = data[key_name]["1k"]["jpg"]["url"]
            download_file(url, target / "public/pbr" / set_id / fname)
            fetched += 1
    return fetched


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--target", default=".", help="Target repository directory")
    ap.add_argument("--skip-assets", action="store_true", help="Skip downloading Poly Haven CC0 HDRI/PBR assets")
    ap.add_argument("--force-config", action="store_true", help="Overwrite existing package.json / tsconfig / Root.tsx")
    args = ap.parse_args()

    target = pathlib.Path(args.target).resolve()
    target.mkdir(parents=True, exist_ok=True)

    if not TEMPLATES_DIR.exists():
        print(f"ERROR: templates directory not found at {TEMPLATES_DIR}", file=sys.stderr)
        return 2

    copied = 0
    copied += copy_tree_clean(TEMPLATES_DIR / "src/core", target / "src/core")
    copied += copy_tree_clean(TEMPLATES_DIR / "src/calibration", target / "src/calibration")
    copied += copy_tree_clean(TEMPLATES_DIR / "scripts", target / "scripts")
    copied += copy_tree_clean(TEMPLATES_DIR / "workflows", target / ".github/workflows")
    if (TEMPLATES_DIR / "experience").exists():
        # Copy persistent Experience Brain (`lessons.json`, `anti_repetition_ledger.json`, `creative_playbook.json`, `episodes.jsonl`, `CHANGELOG.md`)
        exp_dst = target / "experience"
        if args.force_config or not exp_dst.exists():
            copied += copy_tree_clean(TEMPLATES_DIR / "experience", exp_dst)

    cfg_map = [
        ("config/AGENTS.md", "AGENTS.md", True),
        ("config/pbr_LICENSES.md", "public/pbr/LICENSES.md", True),
        ("config/models_MANIFEST.json", "public/models/MANIFEST.json", args.force_config),
        ("config/models_CATALOG_INDEX.json", "public/models/CATALOG_INDEX.json", True),
        ("config/sfx_MANIFEST.json", "public/sfx/MANIFEST.json", args.force_config),
        ("config/sfx_LICENSES.md", "public/sfx/LICENSES.md", True),
        ("config/package.json", "package.json", args.force_config),
        ("config/tsconfig.json", "tsconfig.json", args.force_config),
        ("config/eslint.config.mjs", "eslint.config.mjs", args.force_config),
        ("config/remotion.config.ts", "remotion.config.ts", args.force_config),
        ("config/.prettierrc", ".prettierrc", args.force_config),
        ("config/.gitignore", ".gitignore", args.force_config),
        ("config/src_index.ts", "src/index.ts", args.force_config),
    ]
    for src_rel, dst_rel, always in cfg_map:
        src_f = TEMPLATES_DIR / src_rel
        dst_f = target / dst_rel
        if src_f.exists() and (always or not dst_f.exists()):
            dst_f.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src_f, dst_f)
            copied += 1

    root_tsx = target / "src/Root.tsx"
    if args.force_config or not root_tsx.exists():
        root_tsx.parent.mkdir(parents=True, exist_ok=True)
        root_tsx.write_text(STARTER_ROOT_TSX, encoding="utf-8")
        copied += 1

    (target / "src/series").mkdir(parents=True, exist_ok=True)
    (target / "public/sfx").mkdir(parents=True, exist_ok=True)
    print(f"[BOOTSTRAP] Installed/updated {copied} v3.3 engine, script, clean experience, workflow & config files into {target}")

    if not args.skip_assets:
        fetched = download_polyhaven_assets(target)
        print(f"[ASSETS] Downloaded {fetched} missing Poly Haven CC0 files (existing files kept).")
        print("[NEXT STEPS] Run:\n  npm install\n  python scripts/fetch_cc0_assets.py --build-index --install-pack tier1_full --register-ts\n  node scripts/qa_contract.mjs && node scripts/qa_scene_physics.mjs && node scripts/qa_breakdown.mjs")
    else:
        print("[ASSETS] Skipped asset download (--skip-assets).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
