#!/usr/bin/env python3
"""paper_sound_bank.py — fill public/sfx/ with the paper-world sound palette (config/paper_sound.json) from
freesound.org, CC0 ONLY (user rule 2026-12-06). Key: FREESOUND_API_KEY or the gitignored .env.freesound.

  python scripts/paper_sound_bank.py --status        what is missing
  python scripts/paper_sound_bank.py --auto          fetch every missing id (most-downloaded CC0 inside its duration window,
                                                     or the pinned fs_id), then analyse it
  python scripts/paper_sound_bank.py --refetch ID    replace one id (e.g. after listening)
Every fetched file is analysed (duration, RMS, peak, silence share) and a sound that is near-silent or clipped is
rejected and the next candidate tried — [PAPER_SFX_BAD_CANDIDATE].
"""
from __future__ import annotations

import argparse
import json
import pathlib
import subprocess
import sys

import numpy as np

REPO = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO / "scripts"))
import fetch_cc0_sfx as F  # noqa: E402

PALETTE = json.loads((REPO / "config/paper_sound.json").read_text(encoding="utf-8"))


def decode(path: pathlib.Path, sr: int = 48000) -> np.ndarray:
    """Any audio -> float32 stereo (n, 2) at sr, via ffmpeg (handles ogg/mp3/wav)."""
    out = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).reshape(-1, 2).copy()


def analyse(path: pathlib.Path) -> dict:
    x = decode(path)
    mono = x.mean(axis=1)
    rms = float(np.sqrt(np.mean(mono ** 2)) + 1e-12)
    peak = float(np.max(np.abs(x)) + 1e-12)
    win = 4800
    n = len(mono) // win
    blocks = np.sqrt(np.mean(mono[: n * win].reshape(n, win) ** 2, axis=1) + 1e-12) if n else np.array([rms])
    return {"dur_s": round(len(mono) / 48000, 2), "rms_db": round(20 * np.log10(rms), 1), "peak_db": round(20 * np.log10(peak), 1),
            "silent_share": round(float(np.mean(20 * np.log10(blocks) < -55)), 2), "clip_share": round(float(np.mean(np.abs(x) > 0.999)), 4)}


def bad(a: dict, role: str) -> str:
    if a["rms_db"] < -50:
        return "near-silent"
    if a["clip_share"] > 0.002:
        return "clipped"
    if role == "bed" and a["silent_share"] > 0.3:
        return "bed with long silences"
    return ""


def fetch(sid: str, spec: dict) -> None:
    if spec.get("synth"):
        print(f"[PAPER_SFX_SYNTH] {sid} is generated, not downloaded — run: python {spec['synth']} --bank")
        return
    cands = [{"id": spec["fs_id"]}] if spec.get("fs_id") else F.search_freesound_cc0(spec["query"], 8, spec["dur"][0], spec["dur"][1])
    if not cands:
        print(f"[PAPER_SFX_NO_CC0] {sid}: no CC0 result for '{spec['query']}' in {spec['dur']} s — FIX: change query/dur in config/paper_sound.json")
        return
    for c in cands:
        meta = F.fetch_freesound_cc0(int(c["id"]), sid, spec["category"], {"palette_role": spec["role"], "query": spec["query"]})
        a = analyse(REPO / meta["file"])
        why = bad(a, spec["role"])
        m = F._load_manifest()
        m["sounds"][sid]["analysis"] = a
        F._save_manifest(m)
        if not why:
            print(f"   ok {a}")
            return
        print(f"[PAPER_SFX_BAD_CANDIDATE] {sid} #{c['id']}: {why} {a} — trying the next one")
    print(f"[PAPER_SFX_NO_GOOD] {sid}: every candidate failed analysis — kept the last one, FIX the query")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--status", action="store_true")
    ap.add_argument("--auto", action="store_true")
    ap.add_argument("--refetch", default="")
    a = ap.parse_args()
    have = F._load_manifest()["sounds"]
    ids = PALETTE["ids"]
    missing = [k for k in ids if k not in have or not (REPO / have[k]["file"]).exists()]
    if a.status or not (a.auto or a.refetch):
        print(f"[PAPER SOUND BANK] {len(ids) - len(missing)}/{len(ids)} present; missing: {', '.join(missing) or '-'}")
        return 0
    todo = [a.refetch] if a.refetch else missing
    for sid in todo:
        print(f"-> {sid} ({ids[sid]['role']}): '{ids[sid]['query']}' {ids[sid]['dur']} s")
        fetch(sid, ids[sid])
    F._save_manifest(F._load_manifest())
    return 0


if __name__ == "__main__":
    sys.exit(main())
