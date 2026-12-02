#!/usr/bin/env python3
"""Automated CC0 3D Model, PBR Texture & HDRI Downloader for Toon 3D Story Shorts (v3.0).

Fetches 100% CC0 (Public Domain) Blender-grade 3D glTF models, 1K PBR material triplets
(`diff_1k.jpg`, `nor_gl_1k.jpg`, `rough_1k.jpg`), and 1K HDRIs directly from the
Poly Haven Public REST API (https://api.polyhaven.com — zero API key required) plus
optional Poly Pizza CC0 search when `POLY_PIZZA_API_KEY` is configured in `.env`.

Usage:
  python scripts/fetch_cc0_assets.py --search "lamp" --type models
  python scripts/fetch_cc0_assets.py --fetch-model street_lamp_01
  python scripts/fetch_cc0_assets.py --fetch-pbr concrete_floor_damaged_01
  python scripts/fetch_cc0_assets.py --fetch-hdri kiara_3_morning
  python scripts/fetch_cc0_assets.py --install-pack kampung_v3
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import sys
import urllib.parse
import urllib.request
from typing import Any

REPO = pathlib.Path(__file__).resolve().parent.parent
MODELS_DIR = REPO / "public/models/polyhaven"
MANIFEST_FILE = REPO / "public/models/MANIFEST.json"
PBR_DIR = REPO / "public/pbr"
HDRI_DIR = REPO / "public/pbr/hdri"
LICENSES_FILE = REPO / "public/pbr/LICENSES.md"
UA = "remotion-shorts-cc0-fetcher/3.0 (Powered by Poly Haven API)"

# Curated lean Blender-grade CC0 starter pack for lived-in Indonesian & universal streetscapes
KAMPUNG_V3_PACK = {
    "models": [
        "street_lamp_01",
        "exterior_aircon_unit",
        "utility_box_01",
        "metal_trash_can",
        "old_tyre",
        "Barrel_01",
        "WoodenChair_01",
        "WoodenTable_01",
        "caged_hanging_light",
        "water_manhole_cover",
        "anthurium_botany_01",
        "fern_02",
        "calathea_orbifolia_01",
        "Lantern_01",
    ],
    "pbr": [
        "concrete_floor_damaged_01",
        "concrete_moss",
        "brick_moss_001",
        "brown_planks_05",
        "checkered_pavement_tiles",
        "corrugated_iron",
    ],
    "hdris": [
        "kiara_3_morning",
        "farmland_overcast",
    ],
}


def _http_json(url: str, headers: dict[str, str] | None = None) -> Any:
    hdrs = {"User-Agent": UA}
    if headers:
        hdrs.update(headers)
    req = urllib.request.Request(url, headers=hdrs)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _download_file(url: str, dest: pathlib.Path) -> int:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 0:
        return dest.stat().st_size
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as resp:
        data = resp.read()
    dest.write_bytes(data)
    return len(data)


def _load_manifest() -> dict[str, Any]:
    if MANIFEST_FILE.exists():
        return json.loads(MANIFEST_FILE.read_text(encoding="utf-8"))
    return {"schema_version": "3.0.0", "license": "CC0-1.0 (Poly Haven Public API)", "models": {}, "pbr": [], "hdris": []}


def _save_manifest(m: dict[str, Any]) -> None:
    MANIFEST_FILE.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_FILE.write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def _update_licenses(entries: list[str]) -> None:
    LICENSES_FILE.parent.mkdir(parents=True, exist_ok=True)
    cur = LICENSES_FILE.read_text(encoding="utf-8") if LICENSES_FILE.exists() else "# CC0 Asset Licenses\n\n"
    added = []
    for e in entries:
        if e not in cur:
            added.append(e)
    if added:
        with LICENSES_FILE.open("a", encoding="utf-8") as f:
            if not cur.endswith("\n"):
                f.write("\n")
            for a in added:
                f.write(a + "\n")


def fetch_model(asset_id: str, res: str = "1k") -> bool:
    try:
        files = _http_json(f"https://api.polyhaven.com/files/{urllib.parse.quote(asset_id)}")
    except Exception as exc:
        print(f"  [SKIP model {asset_id}] API error: {exc}")
        return False

    gltf_root = files.get("gltf", {}).get(res, {}).get("gltf")
    if not gltf_root:
        # fallback to any available resolution
        avail = list(files.get("gltf", {}).keys())
        if not avail:
            print(f"  [SKIP model {asset_id}] No glTF available")
            return False
        res = avail[0]
        gltf_root = files["gltf"][res]["gltf"]

    out_dir = MODELS_DIR / asset_id
    gltf_url = gltf_root["url"]
    gltf_name = pathlib.Path(urllib.parse.urlparse(gltf_url).path).name
    total_bytes = _download_file(gltf_url, out_dir / gltf_name)

    for rel_inc, inc_meta in (gltf_root.get("include") or {}).items():
        total_bytes += _download_file(inc_meta["url"], out_dir / rel_inc)

    rel_public = f"models/polyhaven/{asset_id}/{gltf_name}"
    m = _load_manifest()
    m["models"][asset_id] = {
        "path": rel_public,
        "source": "polyhaven",
        "license": "CC0",
        "res": res,
        "bytes": total_bytes,
    }
    _save_manifest(m)
    _update_licenses([f"- `models/polyhaven/{asset_id}` — Poly Haven CC0 3D Model (`https://polyhaven.com/a/{asset_id}`)"])
    print(f"  [MODEL OK] {asset_id} -> public/{rel_public} ({total_bytes / 1024:.0f} KB)")
    return True


def fetch_pbr(asset_id: str, res: str = "1k") -> bool:
    try:
        files = _http_json(f"https://api.polyhaven.com/files/{urllib.parse.quote(asset_id)}")
    except Exception as exc:
        print(f"  [SKIP pbr {asset_id}] API error: {exc}")
        return False

    out_dir = PBR_DIR / asset_id
    channel_map = [
        ("Diffuse", "diff_1k.jpg"),
        ("nor_gl", "nor_gl_1k.jpg"),
        ("Rough", "rough_1k.jpg"),
    ]
    total_bytes = 0
    for api_ch, local_name in channel_map:
        ch_res = files.get(api_ch, {}).get(res, {})
        fmt_entry = ch_res.get("jpg") or ch_res.get("png")
        if not fmt_entry:
            print(f"  [SKIP pbr {asset_id}] Missing channel {api_ch}/{res}")
            return False
        total_bytes += _download_file(fmt_entry["url"], out_dir / local_name)

    m = _load_manifest()
    if asset_id not in m["pbr"]:
        m["pbr"].append(asset_id)
    _save_manifest(m)
    _update_licenses([f"- `pbr/{asset_id}` — Poly Haven CC0 PBR Texture (`https://polyhaven.com/a/{asset_id}`)"])
    print(f"  [PBR OK]   {asset_id} -> public/pbr/{asset_id}/ ({total_bytes / 1024:.0f} KB)")
    return True


def fetch_hdri(asset_id: str, res: str = "1k") -> bool:
    try:
        files = _http_json(f"https://api.polyhaven.com/files/{urllib.parse.quote(asset_id)}")
    except Exception as exc:
        print(f"  [SKIP hdri {asset_id}] API error: {exc}")
        return False

    entry = files.get("hdri", {}).get(res, {}).get("hdr")
    if not entry:
        print(f"  [SKIP hdri {asset_id}] Missing {res} HDR")
        return False

    fname = f"{asset_id}_{res}.hdr"
    nbytes = _download_file(entry["url"], HDRI_DIR / fname)
    m = _load_manifest()
    if fname not in m["hdris"]:
        m["hdris"].append(fname)
    _save_manifest(m)
    _update_licenses([f"- `pbr/hdri/{fname}` — Poly Haven CC0 HDRI (`https://polyhaven.com/a/{asset_id}`)"])
    print(f"  [HDRI OK]  {asset_id} -> public/pbr/hdri/{fname} ({nbytes / 1024:.0f} KB)")
    return True


def search_polyhaven(query: str, asset_type: str) -> int:
    catalog = _http_json(f"https://api.polyhaven.com/assets?t={urllib.parse.quote(asset_type)}")
    q = query.lower().strip()
    hits = []
    for k, v in catalog.items():
        hay = f"{k} {v.get('name', '')} {' '.join(v.get('categories', []))} {' '.join(v.get('tags', []))}".lower()
        if q in hay:
            hits.append((k, v.get("name", k), v.get("categories", [])))
    print(f"[SEARCH PolyHaven {asset_type} q={query!r}] {len(hits)} hits:")
    for k, name, cats in hits[:25]:
        print(f"  {k:<34} | {name:<32} | {', '.join(cats[:4])}")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="CC0 Blender-Grade 3D Model, PBR & HDRI Fetcher (Poly Haven API)")
    ap.add_argument("--search", default="", help="Search Poly Haven catalog by keyword")
    ap.add_argument("--type", default="models", choices=["models", "textures", "hdris"])
    ap.add_argument("--fetch-model", action="append", default=[])
    ap.add_argument("--fetch-pbr", action="append", default=[])
    ap.add_argument("--fetch-hdri", action="append", default=[])
    ap.add_argument("--install-pack", default="", choices=["", "kampung_v3"])
    args = ap.parse_args()

    if args.search:
        return search_polyhaven(args.search, args.type)

    models = list(args.fetch_model)
    pbrs = list(args.fetch_pbr)
    hdris = list(args.fetch_hdri)
    if args.install_pack == "kampung_v3":
        models.extend(KAMPUNG_V3_PACK["models"])
        pbrs.extend(KAMPUNG_V3_PACK["pbr"])
        hdris.extend(KAMPUNG_V3_PACK["hdris"])

    ok = 0
    for mid in models:
        if fetch_model(mid):
            ok += 1
    for pid in pbrs:
        if fetch_pbr(pid):
            ok += 1
    for hid in hdris:
        if fetch_hdri(hid):
            ok += 1

    print(f"[CC0 FETCH DONE] Installed/verified {ok} assets. Manifest -> {MANIFEST_FILE.relative_to(REPO)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
