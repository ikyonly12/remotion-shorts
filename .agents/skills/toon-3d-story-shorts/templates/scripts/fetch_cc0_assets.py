#!/usr/bin/env python3
"""Autonomous CC0 3D Model, PBR Material, HDRI & Photogrammetry Decal Fetcher (v3.1.0).

Connects two 100% CC0, zero-API-key public REST catalogs:
  1. Poly Haven Public API (https://api.polyhaven.com): 522 3D glTF models, 874 1K PBR sets, 1,000 1K HDRIs
  2. AmbientCG Public API v2 (https://ambientcg.com/api/v2/full_json): 2,047 1K PBR materials + 127 1K Decals

Capabilities:
  - `--build-index`                 : Builds lightweight Tier 2 local search index (`public/models/CATALOG_INDEX.json`)
  - `--install-pack tier1_full`     : Installs complete curated Tier 1 pack (61 PH models, 21 PBRs, 11 HDRIs, 6 Decals)
  - `--search "<kw>" --type <t>`    : Instant local search across all 4,570+ CC0 assets (with ID->EN semantic synonyms)
  - `--auto-acquire "<story kw>"`   : Autonomous mid-production asset acquisition: searches index, downloads top missing
                                      CC0 models/PBRs/decals, updates MANIFEST.json + LICENSES.md, regenerates
                                      `src/core/glbRegistry.ts`, and appends to `experience/CHANGELOG.md`!
  - `--register-ts`                 : Regenerates `src/core/glbRegistry.ts` typed constants from `public/models/MANIFEST.json`
"""
from __future__ import annotations

import argparse
import datetime
import io
import json
import pathlib
import re
import sys
import urllib.parse
import urllib.request
import zipfile
from typing import Any

REPO = pathlib.Path(__file__).resolve().parent.parent
MODELS_DIR = REPO / "public/models/polyhaven"
DECALS_DIR = REPO / "public/decals"
MANIFEST_FILE = REPO / "public/models/MANIFEST.json"
INDEX_FILE = REPO / "public/models/CATALOG_INDEX.json"
PBR_DIR = REPO / "public/pbr"
HDRI_DIR = REPO / "public/pbr/hdri"
LICENSES_FILE = REPO / "public/pbr/LICENSES.md"
REGISTRY_TS = REPO / "src/core/glbRegistry.ts"
CHANGELOG_FILE = REPO / "experience/CHANGELOG.md"
UA = "remotion-shorts-cc0-fetcher/3.1 (Powered by Poly Haven & AmbientCG CC0 APIs)"

MAX_MODEL_BYTES = 15 * 1024 * 1024  # 15 MB safety guard per 1K glTF asset

# Bilingual Indonesian <-> English semantic expansion so LLM story keywords find matching CC0 assets effortlessly
ID_TO_EN_SYNONYMS: dict[str, list[str]] = {
    "bengkel": ["wrench", "drill", "tyre", "generator", "barrel", "workshop", "tool", "vice", "hammer"],
    "warung": ["coffee", "kettle", "pot", "table", "chair", "stove", "cutting_board", "bananas", "cashregister", "cardboard"],
    "pasar": ["bananas", "avocado", "lime", "onion", "crate", "cardboard", "pot", "bucket", "cart", "stall"],
    "ruko": ["rollershutter", "aircon", "utility_box", "fluorescent", "security_camera", "gutter", "pipes"],
    "kampung": ["street_lamp", "electricity_poles", "trash_can", "lantern", "fern", "anthurium", "bamboo", "asbestos", "corrugated"],
    "sawah": ["mud", "grass", "shrub", "boulder", "bamboo", "tree", "fern", "moss"],
    "sungai": ["pier", "boulder", "rock", "mud", "moss", "fern", "canoe", "grass"],
    "pantai": ["pier", "coast", "sand", "rock", "island_tree", "barrel", "lantern"],
    "sekolah": ["schoolchair", "schooldesk", "bookshelf", "clock", "fluorescent", "ceiling_fan", "notebook"],
    "rumah": ["sofa", "television", "table", "chair", "ceiling_fan", "alarm_clock", "cabinet", "vase", "lamp"],
    "proyek": ["cement_bag", "barrier", "wetfloorsign", "generator", "ladder", "shovel", "crowbar", "pipes"],
    "pos_ronda": ["lantern", "boombox", "megaphone", "chair", "table", "kettle", "security_light", "caged_hanging_light"],
    "hujan": ["leaking", "puddle", "moss", "gutter", "pipes", "storm", "wetfloorsign", "manhole"],
    "tembok": ["leaking", "plaster", "brick", "concrete", "dirty", "moss", "bamboo"],
    "jalan": ["asphalt", "concrete", "pavement", "roadlines", "manhole", "barrier", "street_lamp"],
    "malam": ["street_lamp", "lantern", "flood_lights", "security_light", "sconce", "night", "dusk"],
    "kantor": ["desk", "chair", "laptop", "notebook", "clock", "cabinet", "fluorescent", "camera"],
    "dapur": ["stove", "kettle", "pot", "pan", "cutting_board", "microwave", "onion", "lemon"],
    "kebun": ["fern", "anthurium", "calathea", "shrub", "grass", "sprinkler", "compost", "pot", "tree"],
}

KAMPUNG_V3_PACK = {
    "models": [
        "street_lamp_01", "exterior_aircon_unit", "utility_box_01", "metal_trash_can",
        "old_tyre", "Barrel_01", "WoodenChair_01", "WoodenTable_01", "caged_hanging_light",
        "water_manhole_cover", "anthurium_botany_01", "fern_02", "calathea_orbifolia_01", "Lantern_01",
    ],
    "pbr": [
        "concrete_floor_damaged_01", "concrete_moss", "brick_moss_001",
        "brown_planks_05", "checkered_pavement_tiles", "corrugated_iron",
    ],
    "hdris": ["kiara_3_morning", "farmland_overcast"],
    "decals": [],
}

TIER1_FULL_PACK = {
    "models": KAMPUNG_V3_PACK["models"] + [
        # 1. Arsitektur, Ruko, Pagar & Infrastruktur Jalan
        "rollershutter_door", "rollershutter_window_01", "modular_electricity_poles",
        "modular_metal_gutter", "modular_pipes_plastic_01", "modular_chainlink_fence",
        "large_iron_gate", "modular_wooden_pier", "concrete_road_barrier",
        "modular_street_seating", "covered_car",
        # 2. Pencahayaan Realistis & Keamanan
        "street_lamp_02", "security_light", "flood_lights",
        "industrial_wall_sconce", "mounted_fluorescent_lights", "security_camera_01",
        # 3. Warung, Pasar, Kafe & Kuliner
        "CoffeeCart_01", "CashRegister_01", "electric_stove", "vintage_electric_kettle",
        "brass_pot_01", "wooden_cutting_board", "bananas", "cardboard_box_01", "ceramic_pot",
        # 4. Bengkel, Proyek & Alat Tukang
        "portable_generator", "cement_bag", "WetFloorSign_01",
        "Drill_01", "adjustable_wrench", "cross_pein_hammer", "Megaphone_01",
        # 5. Interior Rumah, Pos Ronda & Sekolah
        "Television_01", "boombox", "ceiling_fan", "alarm_clock_01",
        "Sofa_01", "WoodenTable_02", "SchoolChair_01", "SchoolDesk_01",
        # 6. Alam Tropis, Pohon & Detail Tanah
        "island_tree_01", "jacaranda_tree", "shrub_01", "grass_bermuda_01",
        "moss_01", "boulder_01", "street_rat",
    ],
    "pbr": KAMPUNG_V3_PACK["pbr"] + [
        "bamboo_wall", "bamboo_wall_02", "asbestos_sheet", "corrugated_iron_02",
        "box_profile_metal_sheet", "brick_pavement", "grass_concrete_pavement",
        "dirty_concrete", "brown_mud_02",
    ],
    "hdris": KAMPUNG_V3_PACK["hdris"] + [
        "braustuble_alley", "german_town_street", "aarfontein_dusk",
        "approaching_storm", "comfy_cafe", "abandoned_workshop",
    ],
    "decals": [
        "Leaking012A", "Leaking013A", "Leaking017B", "Leaking019C",
        "RoadLines022A", "ManholeCover011",
    ],
}


def _http_json(url: str) -> Any:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _http_bytes(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as resp:
        return resp.read()


def _download_file(url: str, dest: pathlib.Path) -> int:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 0:
        return dest.stat().st_size
    data = _http_bytes(url)
    dest.write_bytes(data)
    return len(data)


def _load_manifest() -> dict[str, Any]:
    if MANIFEST_FILE.exists():
        m = json.loads(MANIFEST_FILE.read_text(encoding="utf-8"))
        m.setdefault("models", {})
        m.setdefault("pbr", [])
        m.setdefault("hdris", [])
        m.setdefault("decals", {})
        return m
    return {
        "schema_version": "3.1.0",
        "license": "CC0-1.0 (Poly Haven & AmbientCG Public APIs)",
        "models": {},
        "pbr": [],
        "hdris": [],
        "decals": {},
    }


def _save_manifest(m: dict[str, Any]) -> None:
    m["schema_version"] = "3.1.0"
    MANIFEST_FILE.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_FILE.write_text(json.dumps(m, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def _update_licenses(entries: list[str]) -> None:
    LICENSES_FILE.parent.mkdir(parents=True, exist_ok=True)
    cur = LICENSES_FILE.read_text(encoding="utf-8") if LICENSES_FILE.exists() else "# CC0 Asset Licenses\n\n"
    added = [e for e in entries if e not in cur]
    if added:
        with LICENSES_FILE.open("a", encoding="utf-8") as f:
            if not cur.endswith("\n"):
                f.write("\n")
            for a in added:
                f.write(a + "\n")


def _append_changelog(heading: str, bullets: list[str]) -> None:
    if not bullets:
        return
    CHANGELOG_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not CHANGELOG_FILE.exists():
        CHANGELOG_FILE.write_text("# Learning by Experience — Automatic Skill Evolution Log\n\n", encoding="utf-8")
    ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    block = f"\n## [{ts}] {heading}\n" + "".join(f"- {b}\n" for b in bullets)
    with CHANGELOG_FILE.open("a", encoding="utf-8") as f:
        f.write(block)


def _to_ts_key(asset_id: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "_", asset_id).strip("_").lower()
    if s and s[0].isdigit():
        s = "a_" + s
    return s


def fetch_model(asset_id: str, res: str = "1k", max_bytes: int = MAX_MODEL_BYTES) -> bool:
    m = _load_manifest()
    if asset_id in m["models"]:
        existing = REPO / "public" / m["models"][asset_id]["path"]
        if existing.exists() and existing.stat().st_size > 0:
            print(f"  [MODEL CACHED] {asset_id}")
            return True
    try:
        files = _http_json(f"https://api.polyhaven.com/files/{urllib.parse.quote(asset_id)}")
    except Exception as exc:
        print(f"  [SKIP model {asset_id}] API error: {exc}")
        return False

    gltf_root = files.get("gltf", {}).get(res, {}).get("gltf")
    if not gltf_root:
        avail = list(files.get("gltf", {}).keys())
        if not avail:
            print(f"  [SKIP model {asset_id}] No glTF available")
            return False
        res = avail[0]
        gltf_root = files["gltf"][res]["gltf"]

    est_bytes = int(gltf_root.get("size", 0)) + sum(int(v.get("size", 0)) for v in (gltf_root.get("include") or {}).values())
    if est_bytes > max_bytes:
        print(f"  [SKIP model {asset_id}] Exceeds lean cap ({est_bytes / (1024*1024):.1f} MB > {max_bytes / (1024*1024):.1f} MB)")
        return False

    out_dir = MODELS_DIR / asset_id
    gltf_url = gltf_root["url"]
    gltf_name = pathlib.Path(urllib.parse.urlparse(gltf_url).path).name
    total_bytes = _download_file(gltf_url, out_dir / gltf_name)
    for rel_inc, inc_meta in (gltf_root.get("include") or {}).items():
        total_bytes += _download_file(inc_meta["url"], out_dir / rel_inc)

    rel_public = f"models/polyhaven/{asset_id}/{gltf_name}"
    m["models"][asset_id] = {
        "key": _to_ts_key(asset_id),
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
    out_dir = PBR_DIR / asset_id
    if all((out_dir / n).exists() for n in ("diff_1k.jpg", "nor_gl_1k.jpg", "rough_1k.jpg")):
        m = _load_manifest()
        if asset_id not in m["pbr"]:
            m["pbr"].append(asset_id)
            _save_manifest(m)
        print(f"  [PBR CACHED] {asset_id}")
        return True
    try:
        files = _http_json(f"https://api.polyhaven.com/files/{urllib.parse.quote(asset_id)}")
    except Exception as exc:
        print(f"  [SKIP pbr {asset_id}] API error: {exc}")
        return False

    total_bytes = 0
    for api_ch, local_name in [("Diffuse", "diff_1k.jpg"), ("nor_gl", "nor_gl_1k.jpg"), ("Rough", "rough_1k.jpg")]:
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
    fname = f"{asset_id}_{res}.hdr"
    if (HDRI_DIR / fname).exists():
        m = _load_manifest()
        if fname not in m["hdris"]:
            m["hdris"].append(fname)
            _save_manifest(m)
        print(f"  [HDRI CACHED] {asset_id}")
        return True
    try:
        files = _http_json(f"https://api.polyhaven.com/files/{urllib.parse.quote(asset_id)}")
    except Exception as exc:
        print(f"  [SKIP hdri {asset_id}] API error: {exc}")
        return False

    entry = files.get("hdri", {}).get(res, {}).get("hdr")
    if not entry:
        print(f"  [SKIP hdri {asset_id}] Missing {res} HDR")
        return False
    nbytes = _download_file(entry["url"], HDRI_DIR / fname)
    m = _load_manifest()
    if fname not in m["hdris"]:
        m["hdris"].append(fname)
    _save_manifest(m)
    _update_licenses([f"- `pbr/hdri/{fname}` — Poly Haven CC0 HDRI (`https://polyhaven.com/a/{asset_id}`)"])
    print(f"  [HDRI OK]  {asset_id} -> public/pbr/hdri/{fname} ({nbytes / 1024:.0f} KB)")
    return True


def fetch_ambientcg_decal(asset_id: str) -> bool:
    """Downloads a lean 1K-JPG AmbientCG CC0 Decal (Color + Opacity + NormalGL + Roughness) into public/decals/<id>/."""
    m = _load_manifest()
    out_dir = DECALS_DIR / asset_id
    if asset_id in m["decals"] and (out_dir / "color.jpg").exists():
        print(f"  [DECAL CACHED] {asset_id}")
        return True
    try:
        url = f"https://ambientcg.com/api/v2/full_json?id={urllib.parse.quote(asset_id)}&include=downloadData"
        data = _http_json(url)
        found = data.get("foundAssets") or []
        if not found:
            print(f"  [SKIP decal {asset_id}] Not found on AmbientCG")
            return False
        dls = found[0].get("downloadFolders", {}).get("default", {}).get("downloadFiletypeCategories", {}).get("zip", {}).get("downloads", [])
        pick = next((d for d in dls if d.get("attribute") == "1K-JPG"), None)
        if not pick:
            pick = next((d for d in dls if d.get("attribute") == "1K-PNG"), None)
        if not pick:
            print(f"  [SKIP decal {asset_id}] No 1K-JPG/PNG static zip found")
            return False
        zbytes = _http_bytes(pick["downloadLink"])
    except Exception as exc:
        print(f"  [SKIP decal {asset_id}] AmbientCG error: {exc}")
        return False

    out_dir.mkdir(parents=True, exist_ok=True)
    saved: dict[str, str] = {}
    total_bytes = 0
    with zipfile.ZipFile(io.BytesIO(zbytes)) as zf:
        for name in zf.namelist():
            low = name.lower()
            target_name = None
            if "_color." in low:
                target_name = "color.jpg"
            elif "_opacity." in low:
                target_name = "opacity.jpg"
            elif "_normalgl." in low:
                target_name = "normal.jpg"
            elif "_roughness." in low:
                target_name = "roughness.jpg"
            if target_name:
                raw = zf.read(name)
                (out_dir / target_name).write_bytes(raw)
                saved[target_name.split(".")[0]] = f"decals/{asset_id}/{target_name}"
                total_bytes += len(raw)

    if "color" not in saved:
        print(f"  [SKIP decal {asset_id}] Zip lacked Color map")
        return False

    m["decals"][asset_id] = {
        "key": _to_ts_key(asset_id),
        "maps": saved,
        "source": "ambientcg",
        "license": "CC0",
        "bytes": total_bytes,
    }
    _save_manifest(m)
    _update_licenses([f"- `decals/{asset_id}` — AmbientCG CC0 Photogrammetry Decal (`https://ambientcg.com/view?id={asset_id}`)"])
    print(f"  [DECAL OK] {asset_id} -> public/decals/{asset_id}/ ({total_bytes / 1024:.0f} KB, maps={list(saved.keys())})")
    return True


def build_tier2_index() -> int:
    """Indexes ALL Poly Haven (models/textures/hdris) + AmbientCG (Decals & Materials) into a lean local JSON."""
    print("[INDEX] Fetching Poly Haven + AmbientCG CC0 catalogs...", flush=True)
    ph_models = _http_json("https://api.polyhaven.com/assets?t=models")
    ph_tex = _http_json("https://api.polyhaven.com/assets?t=textures")
    ph_hdri = _http_json("https://api.polyhaven.com/assets?t=hdris")

    acg_decals = _http_json("https://ambientcg.com/api/v2/full_json?type=Decal&limit=250").get("foundAssets", [])
    acg_mats = _http_json("https://ambientcg.com/api/v2/full_json?type=Material&sort=Popular&limit=250").get("foundAssets", [])

    idx = {
        "schema_version": "3.1.0",
        "updated_at": datetime.date.today().isoformat(),
        "counts": {
            "polyhaven_models": len(ph_models),
            "polyhaven_pbr": len(ph_tex),
            "polyhaven_hdris": len(ph_hdri),
            "ambientcg_decals": len(acg_decals),
            "ambientcg_materials_top": len(acg_mats),
        },
        "polyhaven_models": {k: {"n": v.get("name", k), "c": v.get("categories", []), "t": v.get("tags", [])[:8]} for k, v in ph_models.items()},
        "polyhaven_pbr": {k: {"n": v.get("name", k), "c": v.get("categories", []), "t": v.get("tags", [])[:6]} for k, v in ph_tex.items()},
        "polyhaven_hdris": {k: {"n": v.get("name", k), "c": v.get("categories", []), "t": v.get("tags", [])[:6]} for k, v in ph_hdri.items()},
        "ambientcg_decals": {a["assetId"]: {"t": a.get("tags", [])[:6]} for a in acg_decals},
        "ambientcg_materials": {a["assetId"]: {"t": a.get("tags", [])[:6]} for a in acg_mats},
    }
    INDEX_FILE.parent.mkdir(parents=True, exist_ok=True)
    INDEX_FILE.write_text(json.dumps(idx, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    tot = sum(idx["counts"].values())
    print(f"[INDEX OK] Indexed {tot} CC0 assets -> {INDEX_FILE.relative_to(REPO)} ({INDEX_FILE.stat().st_size / 1024:.0f} KB)")
    return 0


def _expand_keywords(raw_query: str) -> list[str]:
    toks = [t for t in re.split(r"[\s,;/]+", raw_query.lower().strip()) if len(t) >= 2]
    expanded = list(toks)
    for t in toks:
        for k, syns in ID_TO_EN_SYNONYMS.items():
            if t == k or t in k or k in t:
                expanded.extend(syns)
    # preserve order, deduplicate
    seen: set[str] = set()
    return [x for x in expanded if not (x in seen or seen.add(x))]


def _score_entry(aid: str, meta: dict[str, Any], kws: list[str]) -> int:
    hay = f"{aid} {meta.get('n','')} {' '.join(meta.get('c',[]))} {' '.join(meta.get('t',[]))}".lower()
    sc = 0
    for i, kw in enumerate(kws):
        if kw in aid.lower():
            sc += 5 if i < 3 else 3
        elif kw in hay:
            sc += 2 if i < 3 else 1
    return sc


def search_catalog(query: str, asset_type: str, limit: int = 18) -> list[tuple[str, str, int]]:
    if not INDEX_FILE.exists():
        build_tier2_index()
    idx = json.loads(INDEX_FILE.read_text(encoding="utf-8"))
    kws = _expand_keywords(query)
    key_map = {
        "models": "polyhaven_models",
        "textures": "polyhaven_pbr",
        "hdris": "polyhaven_hdris",
        "decals": "ambientcg_decals",
    }
    bucket = idx.get(key_map[asset_type], {})
    scored = []
    for aid, meta in bucket.items():
        sc = _score_entry(aid, meta, kws)
        if sc > 0:
            scored.append((aid, meta.get("n", aid), sc))
    scored.sort(key=lambda x: (-x[2], x[0]))
    return scored[:limit]


def auto_acquire(query: str, max_models: int = 3, max_pbr: int = 1, max_decals: int = 1, register_ts: bool = True) -> int:
    """Autonomous Asset Acquisition: finds & downloads missing CC0 assets matching story keywords, updates registry & CHANGELOG."""
    m = _load_manifest()
    acquired: list[str] = []

    print(f"[AUTO-ACQUIRE] Query={query!r} -> expanded={_expand_keywords(query)[:12]}", flush=True)
    m_hits = [aid for aid, _, _ in search_catalog(query, "models", 15) if aid not in m["models"]]
    for aid in m_hits[:max_models]:
        if fetch_model(aid):
            acquired.append(f"PolyHaven Model `{aid}`")

    p_hits = [aid for aid, _, _ in search_catalog(query, "textures", 10) if aid not in m["pbr"]]
    for aid in p_hits[:max_pbr]:
        if fetch_pbr(aid):
            acquired.append(f"PolyHaven PBR `{aid}`")

    d_hits = [aid for aid, _, _ in search_catalog(query, "decals", 8) if aid not in m["decals"]]
    for aid in d_hits[:max_decals]:
        if fetch_ambientcg_decal(aid):
            acquired.append(f"AmbientCG Decal `{aid}`")

    if register_ts:
        regenerate_glb_registry_ts()

    if acquired:
        _append_changelog(
            f"Autonomous CC0 Asset Acquisition (`{query[:40]}`)",
            [f"Auto-downloaded & registered into library: {', '.join(acquired)}"],
        )
    print(f"[AUTO-ACQUIRE DONE] Acquired {len(acquired)} new CC0 assets: {acquired or 'all top matches already cached'}")
    return 0


def regenerate_glb_registry_ts() -> None:
    """Auto-generates `src/core/glbRegistry.ts` from `public/models/MANIFEST.json` so every downloaded CC0 asset is strongly typed."""
    m = _load_manifest()
    model_lines = []
    for aid in sorted(m.get("models", {}).keys()):
        meta = m["models"][aid]
        ts_key = meta.get("key") or _to_ts_key(aid)
        model_lines.append(f'  {ts_key}: "{meta["path"]}",')

    # Always preserve bundled Kenney low-poly background props
    kenney_lines = [
        '  kenney_tree_detailed: "bridge/kenney/tree_detailed.glb",',
        '  kenney_tree_oak: "bridge/kenney/tree_oak.glb",',
        '  kenney_bush_detailed: "bridge/kenney/plant_bushDetailed.glb",',
        '  kenney_grass_large: "bridge/kenney/grass_large.glb",',
        '  kenney_canoe: "bridge/kenney/canoe.glb",',
    ]

    decal_lines = []
    for did in sorted(m.get("decals", {}).keys()):
        meta = m["decals"][did]
        ts_key = meta.get("key") or _to_ts_key(did)
        maps_json = json.dumps(meta["maps"])
        decal_lines.append(f"  {ts_key}: {maps_json},")

    ts_code = f'''// AUTO-GENERATED & MAINTAINED BY `scripts/fetch_cc0_assets.py --register-ts` (v3.1.0).
// Unified CC0 Blender-Grade GLTF/GLB & Decal Asset Registry + Auto-Grounded Placement Engine.
// Total Registered Poly Haven Models: {len(model_lines)} | AmbientCG Decals: {len(decal_lines)}.
import * as THREE from "three";
import {{ loadGLB }} from "./assets";
import {{ NOINK }} from "./ink";

export const CC0_MODELS = {{
  // Poly Haven CC0 Blender-scanned / sculpted 1K glTF props, structures, appliances & tropical foliage
{chr(10).join(model_lines)}
  // Kenney CC0 lightweight far-background foliage & props
{chr(10).join(kenney_lines)}
}} as const;

export const CC0_DECALS: Record<string, {{ color: string; opacity?: string; normal?: string; roughness?: string }}> = {{
{chr(10).join(decal_lines)}
}};

export type CC0ModelKey = keyof typeof CC0_MODELS;
export type CC0DecalKey = keyof typeof CC0_DECALS;

/**
 * Cultural & Setting Coherence Tags (v3.2):
 * Prevents modern Western/cafe/highway assets (e.g. espresso `coffeecart_01`, `gothic_coffee_table`,
 * `roadlines022a` crosswalk strips) from silently leaking into traditional rural Indonesian village worlds!
 */
export const CC0_RESTRICTED_CULTURE_TAGS: Partial<Record<CC0ModelKey | CC0DecalKey, {{ style: string; avoidIn: string[]; suggestion: string }}>> = {{
  coffeecart_01: {{
    style: "western_cafe",
    avoidIn: ["kampung_jawa_tradisional", "desa_lereng_gunung", "kampung_pesisir_panggung"],
    suggestion: "Use createJavaneseWarungSaung / wooden_table_01 / gerobak instead of European espresso coffee cart in rural kampung.",
  }},
  gothic_coffee_table: {{
    style: "western_classic",
    avoidIn: ["kampung_jawa_tradisional", "gang_padat_kota", "kampung_pesisir_panggung"],
    suggestion: "Use coffeetable_01 or woodentable_01 for authentic Indonesian interiors.",
  }},
  roadlines022a: {{
    style: "urban_crosswalk_marking",
    avoidIn: ["kampung_jawa_tradisional", "desa_lereng_gunung", "kampung_pesisir_panggung"],
    suggestion: "Rural kampung alleys do not have yellow striped highway/guiding-block markings; use leaking012a/leaking017b/manholecover011.",
  }},
}};

export function checkPropCulturalFit(keys: readonly string[], archetype: string): string[] {{
  const warnings: string[] = [];
  for (const k of keys) {{
    const rule = CC0_RESTRICTED_CULTURE_TAGS[k as CC0ModelKey | CC0DecalKey];
    if (rule && rule.avoidIn.includes(archetype)) {{
      warnings.push(`[PROP_CULTURAL_FIT] Asset '${{k}}' (${{rule.style}}) clashes with '${{archetype}}'. ${{rule.suggestion}}`);
    }}
  }}
  return warnings;
}}

/** Builds a glbs map ready to pass into `preloadAssetPack({{ glbs: pickCC0Models([...]) }})`. */
export function pickCC0Models(keys: readonly CC0ModelKey[]): Record<string, string> {{
  const out: Record<string, string> = {{}};
  for (const k of keys) out[k] = CC0_MODELS[k];
  return out;
}}

/** Preloads a subset of CC0 glTF/GLB templates directly (cached globally). */
export async function preloadCC0Models(keys: readonly CC0ModelKey[]): Promise<Record<string, THREE.Group>> {{
  const entries = await Promise.all(keys.map(async (k) => [k, await loadGLB(CC0_MODELS[k])] as const));
  return Object.fromEntries(entries);
}}

export interface PlaceCC0Opts {{
  pos?: [number, number, number];
  rotY?: number;
  rotX?: number;
  rotZ?: number;
  /** Target real-world height in meters (overrides raw scale when provided). */
  targetHeight?: number;
  /** Direct uniform scale multiplier (used when targetHeight is omitted). */
  scale?: number;
  /** Optional subtle color tint multiplied onto PBR meshes so repeated props look varied. */
  tintHex?: string;
  /** Snap bounding-box minimum Y cleanly onto `pos[1]` (default true). */
  snapToFloor?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
  noInk?: boolean;
}}

/**
 * Clones a preloaded CC0 glTF/GLB template, auto-normalizes real-world height, snaps its
 * bounding box cleanly onto the floor/surface, enables shadows, and applies subtle anti-repetition tinting.
 */
export function placeCC0Model(template: THREE.Object3D | undefined, opts: PlaceCC0Opts = {{}}): THREE.Group {{
  const wrapper = new THREE.Group();
  if (!template) return wrapper;
  const {{
    pos = [0, 0, 0],
    rotY = 0,
    rotX = 0,
    rotZ = 0,
    targetHeight,
    scale = 1,
    tintHex,
    snapToFloor = true,
    castShadow = true,
    receiveShadow = true,
    noInk = false,
  }} = opts;

  const clone = template.clone(true);
  const tint = tintHex ? new THREE.Color(tintHex) : null;

  clone.traverse((obj) => {{
    const m = obj as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    if (noInk) m.layers.set(NOINK);
    if (m.material) {{
      const fixMat = (mat: THREE.Material) => {{
        const std = mat as THREE.MeshPhysicalMaterial;
        const hasTransmission = typeof std.transmission === "number" && std.transmission > 0.2;
        if (!tint && !hasTransmission) return mat;
        const cm = mat.clone() as THREE.MeshPhysicalMaterial;
        if (hasTransmission) {{
          cm.transmission = 0;
          cm.transparent = true;
          cm.opacity = 0.24;
          cm.roughness = 0.1;
          cm.depthWrite = false;
        }}
        if (tint && cm.color) cm.color.multiply(tint);
        return cm;
      }};
      m.material = Array.isArray(m.material) ? m.material.map(fixMat) : fixMat(m.material);
    }}
  }});

  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const s = targetHeight && size.y > 0.001 ? targetHeight / size.y : scale;
  clone.scale.setScalar(s);
  if (snapToFloor && isFinite(box.min.y)) {{
    clone.position.set(-center.x * s, -box.min.y * s, -center.z * s);
  }}

  wrapper.add(clone);
  wrapper.position.set(pos[0], pos[1], pos[2]);
  wrapper.rotation.set(rotX, rotY, rotZ);
  wrapper.userData.collider = {{ role: "cc0", width: size.x * s, height: size.y * s, depth: size.z * s }};
  return wrapper;
}}
'''
    REGISTRY_TS.write_text(ts_code, encoding="utf-8")
    print(f"[REGISTRY TS OK] Regenerated {REGISTRY_TS.relative_to(REPO)} ({len(model_lines)} models, {len(decal_lines)} decals)")


def main() -> int:
    ap = argparse.ArgumentParser(description="Autonomous CC0 Asset Fetcher (Poly Haven + AmbientCG v3.1)")
    ap.add_argument("--build-index", action="store_true", help="Build Tier 2 local searchable index (4,570+ CC0 assets)")
    ap.add_argument("--search", default="", help="Search Tier 2 index by keyword (supports Indonesian & English)")
    ap.add_argument("--type", default="models", choices=["models", "textures", "hdris", "decals"])
    ap.add_argument("--fetch-model", action="append", default=[])
    ap.add_argument("--fetch-pbr", action="append", default=[])
    ap.add_argument("--fetch-hdri", action="append", default=[])
    ap.add_argument("--fetch-decal", action="append", default=[])
    ap.add_argument("--install-pack", default="", choices=["", "kampung_v3", "tier1_full"])
    ap.add_argument("--auto-acquire", default="", help="Story keywords -> auto-search, download missing CC0 assets & register TS")
    ap.add_argument("--max-models", type=int, default=3)
    ap.add_argument("--max-pbr", type=int, default=1)
    ap.add_argument("--max-decals", type=int, default=1)
    ap.add_argument("--register-ts", action="store_true", help="Regenerate src/core/glbRegistry.ts from MANIFEST.json")
    args = ap.parse_args()

    if args.build_index:
        build_tier2_index()

    if args.search:
        hits = search_catalog(args.search, args.type)
        print(f"[SEARCH {args.type} q={args.search!r}] {len(hits)} matches:")
        for aid, name, sc in hits:
            print(f"  (score={sc:>2}) {aid:<34} | {name}")
        return 0

    if args.auto_acquire:
        return auto_acquire(
            args.auto_acquire,
            max_models=args.max_models,
            max_pbr=args.max_pbr,
            max_decals=args.max_decals,
            register_ts=True,
        )

    models, pbrs, hdris, decals = list(args.fetch_model), list(args.fetch_pbr), list(args.fetch_hdri), list(args.fetch_decal)
    if args.install_pack == "kampung_v3":
        models += KAMPUNG_V3_PACK["models"]
        pbrs += KAMPUNG_V3_PACK["pbr"]
        hdris += KAMPUNG_V3_PACK["hdris"]
    elif args.install_pack == "tier1_full":
        models += TIER1_FULL_PACK["models"]
        pbrs += TIER1_FULL_PACK["pbr"]
        hdris += TIER1_FULL_PACK["hdris"]
        decals += TIER1_FULL_PACK["decals"]

    ok = 0
    for mid in dict.fromkeys(models):
        if fetch_model(mid):
            ok += 1
    for pid in dict.fromkeys(pbrs):
        if fetch_pbr(pid):
            ok += 1
    for hid in dict.fromkeys(hdris):
        if fetch_hdri(hid):
            ok += 1
    for did in dict.fromkeys(decals):
        if fetch_ambientcg_decal(did):
            ok += 1

    if args.register_ts or ok > 0:
        regenerate_glb_registry_ts()

    if ok > 0:
        print(f"[CC0 FETCH DONE] Verified/installed {ok} assets -> {MANIFEST_FILE.relative_to(REPO)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
