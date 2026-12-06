#!/usr/bin/env python3
"""Commercial-Safe CC0 SFX Bank Manager & Organic Audio Realism Gate (v3.2).

Designed specifically for **commercial YouTube & monetized content**:
  - Enforces STRICT commercial-safe licensing (`CC0-1.0` Public Domain preferred; `CC-BY-4.0`
    allowed with auto-logged attribution; `CC-BY-NC` & `Sampling+` HARD-BLOCKED).
  - Supports 100% API-free / commercial-safe sources (`Wikimedia Commons CC0/PD`, `Kenney CC0`,
    local imports from YouTube Audio Library / Sonniss GDC / manual Freesound CC0 web downloads).
  - Implements the nuanced **Diegetic vs Comedic Gag** gate (`--check-plan`):
      * Real-world biological/mechanical sounds (`real_world`) SHOULD use real recorded CC0 stems
        in `public/sfx/` instead of flat math synthesis.
      * Intentional comedic/artificial/speaker-playback gags (`intent: "comedic_gag"` or
        `"speaker_recording"` or `"cartoon_accent"`) are EXPLICITLY ALLOWED as procedural/warped SFX!

Usage:
  python scripts/fetch_cc0_sfx.py --list
  python scripts/fetch_cc0_sfx.py --search-wikimedia "rooster crow"
  python scripts/fetch_cc0_sfx.py --import-file path/to/rooster.wav --id rooster_real --category animal --license CC0-1.0 --creator "PublicDomain" --source "https://..."
  python scripts/fetch_cc0_sfx.py --check-plan src/series/<slug>/audio/audio_plan.json
"""
from __future__ import annotations

import argparse
import datetime
import json
import pathlib
import re
import shutil
import sys
import urllib.parse
import urllib.request

REPO = pathlib.Path(__file__).resolve().parent.parent
SFX_DIR = REPO / "public/sfx"
MANIFEST_PATH = SFX_DIR / "MANIFEST.json"
LICENSES_MD = SFX_DIR / "LICENSES.md"

COMMERCIAL_SAFE_LICENSES = {"CC0-1.0", "CC0", "PD", "PUBLIC-DOMAIN", "CC-BY-4.0", "CC-BY-3.0", "YOUTUBE-AUDIO-LIB", "ROYALTY-FREE-COMMERCIAL"}
FORBIDDEN_LICENSES = {"CC-BY-NC", "CC-BY-NC-4.0", "CC-BY-NC-3.0", "CC-BY-NC-SA", "SAMPLING+", "UNKNOWN"}

# Complex real-world biological/mechanical SFX kinds that sound uncanny when math-synthesized
# UNLESS explicitly tagged with `intent: "comedic_gag" | "speaker_recording" | "cartoon_accent"`.
REAL_ORGANIC_KINDS = {
    "rooster", "rooster_fals", "dog", "cat", "chicken", "crow", "cow", "goat",
    "alarm", "bell", "frying", "sizzle", "door_creak", "door_slam", "glass_break", "car_horn",
}
ALLOWED_SYNTH_INTENTS = {"comedic_gag", "speaker_recording", "cartoon_accent", "stylized_sfx"}


def _load_manifest() -> dict:
    if not MANIFEST_PATH.exists():
        return {"schema_version": "3.2.0", "policy": "commercial_youtube_safe", "sounds": {}}
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


def _save_manifest(m: dict) -> None:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    # Always regenerate human-readable LICENSES.md for YouTube descriptions & provenance
    lines = [
        "# Commercial-Safe CC0 / Royalty-Free SFX Provenance (`public/sfx/`)",
        "",
        "All entries in this bank are audited for **commercial YouTube monetization safety**.",
        "Non-commercial (`CC-BY-NC`) and `Sampling+` files are hard-blocked.",
        "",
        "| ID | Category | License | Creator | Source URL | File |",
        "|---|---|---|---|---|---|",
    ]
    for sid, meta in sorted(m.get("sounds", {}).items()):
        lines.append(
            f"| `{sid}` | {meta.get('category','general')} | **{meta.get('license','CC0-1.0')}** | "
            f"{meta.get('creator','Unknown')} | {meta.get('source_url','—')} | `{meta.get('file','')}` |"
        )
    if not m.get("sounds"):
        lines.append("| *(empty)* | — | — | — | Run `--search-wikimedia` or `--import-file` to populate | — |")
    LICENSES_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")


def _norm_license(lic: str) -> str:
    return re.sub(r"\s+", "-", lic.strip().upper())


def search_wikimedia_cc0(query: str, limit: int = 8) -> list[dict]:
    """Searches Wikimedia Commons for genuine CC0 / Public Domain audio recordings (zero API commercial restrictions!)."""
    params = urllib.parse.urlencode({
        "action": "query",
        "format": "json",
        "generator": "search",
        "gsrnamespace": "6",  # File: namespace
        "gsrsearch": f"{query} filetype:audio",
        "gsrlimit": str(min(20, limit * 2)),
        "prop": "imageinfo",
        "iiprop": "url|extmetadata|mime|size",
    })
    url = f"https://commons.wikimedia.org/w/api.php?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": "Toon3DStoryShorts/3.2 (CC0 Audio Lookup)"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    pages = (data.get("query") or {}).get("pages") or {}
    results = []
    for p in pages.values():
        infos = p.get("imageinfo") or []
        if not infos:
            continue
        ii = infos[0]
        ext = ii.get("extmetadata") or {}
        lic_short = str((ext.get("LicenseShortName") or {}).get("value", "")).strip()
        lic_norm = _norm_license(lic_short)
        is_safe = any(tok in lic_norm for tok in ("CC0", "PD", "PUBLIC-DOMAIN", "CC-BY-4", "CC-BY-3", "CC-BY-2")) and "NC" not in lic_norm
        if not is_safe:
            continue
        artist = re.sub(r"<[^>]+>", "", str((ext.get("Artist") or {}).get("value", "Wikimedia Contributor"))).strip()
        results.append({
            "title": p.get("title", ""),
            "license": lic_short,
            "creator": artist[:60],
            "url": ii.get("url", ""),
            "descriptionurl": ii.get("descriptionurl", ""),
            "mime": ii.get("mime", ""),
            "size_kb": round(int(ii.get("size", 0)) / 1024, 1),
        })
        if len(results) >= limit:
            break
    return results


def download_wikimedia_audio(file_url: str, sound_id: str, category: str, license_name: str, creator: str, source_url: str) -> None:
    lic = _norm_license(license_name)
    if any(b in lic for b in ("NC", "SAMPLING")) or lic in FORBIDDEN_LICENSES:
        raise RuntimeError(f"[LICENSE_BLOCK] License '{license_name}' is NOT safe for commercial YouTube monetization!")
    ext = pathlib.Path(urllib.parse.urlparse(file_url).path).suffix.lower() or ".ogg"
    safe_id = re.sub(r"[^a-z0-9_]+", "_", sound_id.lower()).strip("_")
    dst_dir = SFX_DIR / category
    dst_dir.mkdir(parents=True, exist_ok=True)
    dst = dst_dir / f"{safe_id}{ext}"
    req = urllib.request.Request(file_url, headers={"User-Agent": "Toon3DStoryShorts/3.2 (CC0 Audio Download)"})
    with urllib.request.urlopen(req, timeout=30) as resp, dst.open("wb") as f:
        shutil.copyfileobj(resp, f)
    m = _load_manifest()
    m["sounds"][safe_id] = {
        "file": str(dst.relative_to(REPO)).replace("\\", "/"),
        "category": category,
        "license": license_name,
        "creator": creator,
        "source_url": source_url,
        "added_at": datetime.date.today().isoformat(),
    }
    _save_manifest(m)
    print(f"[SFX ADDED] '{safe_id}' ({license_name}) -> {dst.relative_to(REPO)}")


# ---------------------------------------------------------------- Freesound (CC0 ONLY)
# User rule (2026-12-06): from freesound.org take CC0 sounds only. The API key is read from the environment
# (FREESOUND_API_KEY) or the gitignored REPO/.env.freesound — never from the root .env, never printed, never committed.
# A token key gets the HQ previews (ogg ~192 kbps); originals need OAuth2, which this tool does not do.
FREESOUND_API = "https://freesound.org/apiv2"
CC0_LICENSE_URL = "creativecommons.org/publicdomain/zero"


def _freesound_key() -> str:
    import os
    k = os.environ.get("FREESOUND_API_KEY", "").strip()
    f = REPO / ".env.freesound"
    if not k and f.exists():
        for line in f.read_text(encoding="utf-8").splitlines():
            if line.startswith("FREESOUND_API_KEY="):
                k = line.split("=", 1)[1].strip()
    if not k:
        raise RuntimeError("[FREESOUND_NO_KEY] set FREESOUND_API_KEY or put FREESOUND_API_KEY=... in the gitignored .env.freesound")
    return k


def _fs_get(path: str, params: dict) -> dict:
    url = f"{FREESOUND_API}{path}?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"Authorization": f"Token {_freesound_key()}", "User-Agent": "Toon3DStoryShorts/3.3 (CC0 SFX)"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _is_cc0(license_url: str) -> bool:
    return CC0_LICENSE_URL in (license_url or "")


FS_FIELDS = "id,name,license,duration,username,num_downloads,avg_rating,url,previews,tags,channels,samplerate"


def search_freesound_cc0(query: str, limit: int = 10, min_dur: float = 0, max_dur: float = 3600, sort: str = "downloads_desc") -> list[dict]:
    """Freesound text search restricted to CC0, re-checked per result (a non-CC0 hit is dropped, never trusted)."""
    flt = f'license:"Creative Commons 0" duration:[{min_dur} TO {max_dur}]'
    d = _fs_get("/search/text/", {"query": query, "filter": flt, "fields": FS_FIELDS, "page_size": limit, "sort": sort})
    return [r for r in d.get("results", []) if _is_cc0(r.get("license", ""))]


def fetch_freesound_cc0(fs_id: int, sound_id: str, category: str, extra: dict | None = None) -> dict:
    meta = _fs_get(f"/sounds/{int(fs_id)}/", {"fields": FS_FIELDS})
    if not _is_cc0(meta.get("license", "")):
        raise RuntimeError(f"[LICENSE_BLOCK] Freesound #{fs_id} is '{meta.get('license')}', not CC0 — refused (user rule: CC0 only)")
    url = meta["previews"]["preview-hq-ogg"]
    safe_id = re.sub(r"[^a-z0-9_]+", "_", sound_id.lower()).strip("_")
    dst_dir = SFX_DIR / category
    dst_dir.mkdir(parents=True, exist_ok=True)
    dst = dst_dir / f"{safe_id}.ogg"
    req = urllib.request.Request(url, headers={"User-Agent": "Toon3DStoryShorts/3.3 (CC0 SFX)"})
    with urllib.request.urlopen(req, timeout=60) as resp, dst.open("wb") as f:
        shutil.copyfileobj(resp, f)
    m = _load_manifest()
    m["sounds"][safe_id] = {
        "file": str(dst.relative_to(REPO)).replace("\\", "/"),
        "category": category,
        "license": "CC0-1.0",
        "creator": f"{meta.get('username', '?')} (Freesound)",
        "source_url": meta.get("url", f"https://freesound.org/s/{fs_id}/"),
        "freesound_id": int(fs_id),
        "name": meta.get("name", ""),
        "duration_s": round(float(meta.get("duration", 0)), 2),
        "variant": "preview-hq-ogg",
        "added_at": datetime.date.today().isoformat(),
        **(extra or {}),
    }
    _save_manifest(m)
    print(f"[SFX ADDED] '{safe_id}' (CC0-1.0, Freesound #{fs_id} '{meta.get('name', '')}', {meta.get('duration', 0):.1f}s) -> {dst.relative_to(REPO)}")
    return m["sounds"][safe_id]


def import_local_sfx(src_path: str, sound_id: str, category: str, license_name: str, creator: str, source_url: str) -> None:
    lic = _norm_license(license_name)
    if any(b in lic for b in ("NC", "SAMPLING")) or lic in FORBIDDEN_LICENSES:
        raise RuntimeError(f"[LICENSE_BLOCK] Refusing non-commercial license '{license_name}' for YouTube production!")
    src = pathlib.Path(src_path).resolve()
    if not src.exists():
        raise FileNotFoundError(f"Source audio not found: {src}")
    safe_id = re.sub(r"[^a-z0-9_]+", "_", sound_id.lower()).strip("_")
    dst_dir = SFX_DIR / category
    dst_dir.mkdir(parents=True, exist_ok=True)
    dst = dst_dir / f"{safe_id}{src.suffix.lower()}"
    shutil.copy2(src, dst)
    m = _load_manifest()
    m["sounds"][safe_id] = {
        "file": str(dst.relative_to(REPO)).replace("\\", "/"),
        "category": category,
        "license": license_name,
        "creator": creator,
        "source_url": source_url,
        "added_at": datetime.date.today().isoformat(),
    }
    _save_manifest(m)
    print(f"[SFX IMPORTED] '{safe_id}' ({license_name}) -> {dst.relative_to(REPO)}")


def check_audio_plan(plan_path: pathlib.Path, strict: bool = False) -> int:
    """Validates `[ORGANIC_SFX_REALISM]` & commercial license compliance on an episode's `audio_plan.json`."""
    plan = json.loads(plan_path.read_text(encoding="utf-8-sig"))
    manifest = _load_manifest()
    known_by_file = {meta["file"]: meta for meta in manifest.get("sounds", {}).values()}

    issues: list[str] = []
    warnings: list[str] = []
    for idx, ev in enumerate(plan.get("sfx", [])):
        kind = str(ev.get("kind", "")).lower()
        intent = str(ev.get("intent", "real_world")).lower()
        file_ref = ev.get("file")

        if file_ref:
            norm_ref = str(file_ref).replace("\\", "/")
            meta = known_by_file.get(norm_ref)
            if meta:
                lic = _norm_license(meta.get("license", ""))
                if any(b in lic for b in ("NC", "SAMPLING")) or lic in FORBIDDEN_LICENSES:
                    issues.append(f"[SFX_LICENSE_BLOCK] sfx[{idx}] '{norm_ref}' has non-commercial license '{meta.get('license')}'!")
            elif "sfx" in norm_ref:
                # Check sibling attribution.json if legacy episode folder
                attr_p = pathlib.Path(file_ref).resolve().parent / "attribution.json"
                if attr_p.exists():
                    attr_txt = attr_p.read_text(encoding="utf-8", errors="ignore").upper()
                    if "BY-NC" in attr_txt or "SAMPLING+" in attr_txt:
                        issues.append(f"[SFX_LICENSE_BLOCK] sfx[{idx}] sibling attribution.json contains non-commercial license!")
        else:
            # Procedural synth event: check nuanced real_world vs comedic_gag distinction!
            if kind in REAL_ORGANIC_KINDS and intent not in ALLOWED_SYNTH_INTENTS:
                msg = (
                    f"[ORGANIC_SFX_REALISM] sfx[{idx}] kind='{kind}' uses math synth without comedic intent. "
                    f"If it is a real animal/mechanical object, use a commercial-safe CC0 recording (`public/sfx/`); "
                    f"if it is an intentional fake recording / comedic gag, explicitly set `\"intent\": \"comedic_gag\"` or `\"speaker_recording\"`!"
                )
                if strict:
                    issues.append(msg)
                else:
                    warnings.append(msg)

    if warnings:
        print("[SFX AUDIT WARNINGS]:", *warnings, sep="\n  ")
    if issues:
        print("[SFX AUDIT FAIL]:", *issues, sep="\n  ")
        return 1
    print(f"[SFX AUDIT PASS] Checked {len(plan.get('sfx', []))} SFX events in {plan_path.name} (commercial license & real_world/comedic_gag policy OK).")
    return 0


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description="Commercial-Safe CC0 SFX Manager & Organic Audio Realism Gate (v3.2)")
    ap.add_argument("--list", action="store_true", help="List installed commercial-safe SFX in public/sfx/MANIFEST.json")
    ap.add_argument("--search-wikimedia", default="", help="Search Wikimedia Commons for CC0 / Public Domain audio")
    ap.add_argument("--download-url", default="", help="Download verified CC0/PD audio URL into public/sfx/")
    ap.add_argument("--import-file", default="", help="Import a local commercial-safe audio file into public/sfx/")
    ap.add_argument("--id", default="", help="Unique sound ID in MANIFEST.json")
    ap.add_argument("--category", default="general", help="Category folder (animal, alarm, kitchen, vehicle, ambience, village)")
    ap.add_argument("--license", default="CC0-1.0", help="Exact license identifier (e.g. CC0-1.0, Public-Domain, CC-BY-4.0)")
    ap.add_argument("--creator", default="Public Domain", help="Creator/uploader credit")
    ap.add_argument("--source", default="", help="Provenance source URL")
    ap.add_argument("--search-freesound", default="", help="Search freesound.org, CC0 ONLY (key: FREESOUND_API_KEY or .env.freesound)")
    ap.add_argument("--fetch-freesound", type=int, default=0, help="Download a CC0 Freesound sound (HQ preview) into public/sfx/ (needs --id)")
    ap.add_argument("--min-dur", type=float, default=0)
    ap.add_argument("--max-dur", type=float, default=3600)
    ap.add_argument("--check-plan", default="", help="Audit an episode audio_plan.json for license safety & organic/comedic intent")
    ap.add_argument("--strict", action="store_true", help="Treat untagged real-world synth SFX as hard errors")
    args = ap.parse_args()

    if args.list:
        m = _load_manifest()
        _save_manifest(m)
        print(f"[SFX BANK] {len(m.get('sounds', {}))} commercial-safe sounds registered in public/sfx/MANIFEST.json")
        for sid, meta in sorted(m.get("sounds", {}).items()):
            print(f"  - {sid:22s} | {meta['category']:10s} | {meta['license']:14s} | {meta['file']}")
        return 0

    if args.search_wikimedia:
        hits = search_wikimedia_cc0(args.search_wikimedia)
        print(f"[WIKIMEDIA CC0/PD AUDIO] {len(hits)} commercial-safe results for '{args.search_wikimedia}':")
        for h in hits:
            print(f"  - {h['title']} | {h['license']} | {h['size_kb']} KB | {h['creator']}\n    URL: {h['url']}\n    SRC: {h['descriptionurl']}")
        return 0

    if args.search_freesound:
        hits = search_freesound_cc0(args.search_freesound, 12, args.min_dur, args.max_dur)
        print(f"[FREESOUND CC0] {len(hits)} results for '{args.search_freesound}':")
        for h in hits:
            print(f"  - #{h['id']} {h['name'][:48]:48s} {h['duration']:6.1f}s  dl {h['num_downloads']:6d}  by {h['username']}")
        return 0

    if args.fetch_freesound:
        if not args.id:
            ap.error("--id is required with --fetch-freesound")
        fetch_freesound_cc0(args.fetch_freesound, args.id, args.category)
        return 0

    if args.download_url:
        if not args.id:
            ap.error("--id is required with --download-url")
        download_wikimedia_audio(args.download_url, args.id, args.category, args.license, args.creator, args.source or args.download_url)
        return 0

    if args.import_file:
        if not args.id:
            ap.error("--id is required with --import-file")
        import_local_sfx(args.import_file, args.id, args.category, args.license, args.creator, args.source or "local-import")
        return 0

    if args.check_plan:
        return check_audio_plan(pathlib.Path(args.check_plan), strict=args.strict)

    ap.print_help()
    return 0


if __name__ == "__main__":
    sys.exit(main())
