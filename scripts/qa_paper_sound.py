#!/usr/bin/env python3
"""qa_paper_sound.py — gate for a paper-world cue sheet (src/core/paperSound.ts) and its mix (scripts/paper_sound_mix.py).
Lesson L181.

  [PAPER_SFX_MISSING]       a cue names an id that is not in public/sfx/MANIFEST.json (or its file is gone)
  [PAPER_SFX_LICENSE]       a cue's sound is not CC0 (user rule 2026-12-06: freesound CC0 only; generated synth = CC0)
  [PAPER_SFX_UNSYNCED]      the picture does something with no sound on it: a pop-up without paper_fold within +-2 frames,
                            an impact without impact_boom/sting within +-1, a lightning flash without thunder 0..45 frames
                            after, a gunungan without whoosh/kenong
  [PAPER_SILENCE_GAP]       a frame with no bed under it (cue spans), or the mix has a 250 ms window below -55 dBFS
  [PAPER_SFX_MOOD_MISMATCH] the beds at a mood key are not that mood's beds (config/paper_moods.json) — hand-edited cues
  [PAPER_SOUND_ARC]         the mix does not follow the mood curve: per-mood level vs mood energy r < 0.6, or the
                            wildest mood is < 4 dB louder than the calmest (measured 2026-12-06: grief louder than storm)
  [PAPER_LOUDNESS]          mix integrated loudness off target by > 1 LU, or peak above the true-peak ceiling

  python scripts/qa_paper_sound.py <cues.json> [--mix-report report.json]
  python scripts/qa_paper_sound.py --self-test
"""
from __future__ import annotations

import argparse
import copy
import json
import pathlib
import sys

REPO = pathlib.Path(__file__).resolve().parent.parent
MOODS = json.loads((REPO / "config/paper_moods.json").read_text(encoding="utf-8"))["moods"]
PALETTE = json.loads((REPO / "config/paper_sound.json").read_text(encoding="utf-8"))
CC0 = {"CC0-1.0", "CC0"}


def check(sheet: dict, manifest: dict, report: dict | None = None) -> list[dict]:
    out: list[dict] = []
    F = lambda code, where, what, fix: out.append({"code": code, "where": where, "what": what, "fix": fix})  # noqa: E731
    cues, ev = sheet["cues"], sheet["events"]
    for c in cues:
        m = manifest.get(c["id"])
        if not m or not (REPO / m["file"]).exists():
            F("PAPER_SFX_MISSING", f"frame {c['frame']}", f"'{c['id']}'", "python scripts/paper_sound_bank.py --auto (or gamelan_synth.py --bank)")
        elif m.get("license") not in CC0:
            F("PAPER_SFX_LICENSE", f"'{c['id']}'", f"license {m.get('license')}", "replace it with a CC0 sound (freesound CC0 or the synth)")
    near = lambda ids, f, lo, hi: any(c["id"] in ids and lo <= c["frame"] - f <= hi for c in cues)  # noqa: E731
    for f in sorted(set(ev["popups"])):
        if not near({"paper_fold"}, f, -2, 2):
            F("PAPER_SFX_UNSYNCED", f"frame {f}", "pop-up with no paper_fold", "rebuild cues from the world (buildPaperCues)")
    for f in ev["impacts"]:
        if not near({"impact_boom", "sting_angklung"}, f, -1, 1):
            F("PAPER_SFX_UNSYNCED", f"frame {f}", "impact with no hit sound", "impact cues come from shot.impacts")
    for f in ev["strikes"]:
        if not near({"thunder"}, f, 0, 45):
            F("PAPER_SFX_UNSYNCED", f"frame {f}", "lightning flash with no thunder", "thunder follows every strike")
    for f in ev["gunungan"]:
        if not near({"whoosh_soft", "sting_kenong"}, f, -12, 2):
            F("PAPER_SFX_UNSYNCED", f"frame {f}", "gunungan with no sound", "whoosh as it rises, kenong as it covers the cut")
    roles = {k: v.get("role") for k, v in PALETTE["ids"].items()}
    cover = [0] * sheet["frames"]
    for c in cues:
        if roles.get(c["id"]) == "bed" and c.get("end") is not None:
            for f in range(max(0, c["frame"]), min(sheet["frames"], c["end"])):
                cover[f] += 1
    gaps = [f for f, k in enumerate(cover) if k == 0]
    if gaps:
        F("PAPER_SILENCE_GAP", f"frames {gaps[0]}..{gaps[-1]}", f"{len(gaps)} frame(s) without a bed", "every mood has a bed; spans must touch")
    for mk in ev["moods"]:
        want = set(MOODS[mk["mood"]]["sound"]["bed"])
        have = {c["id"] for c in cues if c.get("end") is not None and c["frame"] == mk["frame"] and roles.get(c["id"]) == "bed"}
        if want != have:
            F("PAPER_SFX_MOOD_MISMATCH", f"frame {mk['frame']} ({mk['mood']})", f"beds {sorted(have)} vs mood {sorted(want)}", "rebuild cues; never hand-edit beds")
    if report:
        arc = report.get("arc") or []
        if len(arc) >= 3:
            import numpy as np
            e = np.array([a["energy"] for a in arc])
            lv = np.array([a["level_db"] for a in arc])
            r = float(np.corrcoef(e, lv)[0, 1]) if e.std() > 0 and lv.std() > 0 else 0.0
            span = float(lv[int(np.argmax(e))] - lv[int(np.argmin(e))])
            if r < 0.6 or span < 4:
                levels = ", ".join("%s %s" % (a["mood"], a["level_db"]) for a in arc)
                F("PAPER_SOUND_ARC", "mix", f"energy~level r {r:.2f}, wildest-calmest {span:+.1f} dB ({levels})", "bed_db from energy (paper_moods), stingers scale with energy; check a loud one-shot in a calm mood")
        if report["silent_windows_s"]:
            F("PAPER_SILENCE_GAP", "mix", f"silent windows at {report['silent_windows_s'][:6]} s", "a bed dropped out (check fades / loop length)")
        if abs(report["lufs"] - report["target_lufs"]) > 1 or report["peak_db"] > PALETTE.get("true_peak_db", -1.0) + 0.1:
            F("PAPER_LOUDNESS", "mix", f"{report['lufs']} LUFS (target {report['target_lufs']}), peak {report['peak_db']} dBFS", "re-run the mixer (normalise + limiter)")
    return out


def self_test() -> int:
    man = {"paper_fold": {"file": "config/paper_sound.json", "license": "CC0-1.0"}, "amb_kampung_day": {"file": "config/paper_sound.json", "license": "CC0-1.0"},
           "mus_gamelan_lancaran": {"file": "config/paper_sound.json", "license": "CC0-1.0"}, "amb_bamboo_chime": {"file": "config/paper_sound.json", "license": "CC0-1.0"},
           "impact_boom": {"file": "config/paper_sound.json", "license": "CC0-1.0"}, "thunder": {"file": "config/paper_sound.json", "license": "CC0-1.0"},
           "whoosh_soft": {"file": "config/paper_sound.json", "license": "CC0-1.0"}, "bad_nc": {"file": "config/paper_sound.json", "license": "CC-BY-NC-4.0"}}
    beds = MOODS["hangat_kampung"]["sound"]["bed"]
    base = {"fps": 30, "frames": 60, "cues": [{"id": b, "frame": 0, "end": 60, "gain_db": 0} for b in beds] + [
        {"id": "paper_fold", "frame": 10, "gain_db": 0}, {"id": "impact_boom", "frame": 30, "gain_db": 0}, {"id": "thunder", "frame": 45, "gain_db": 0},
        {"id": "whoosh_soft", "frame": 48, "gain_db": 0}],
        "events": {"popups": [10], "impacts": [30], "strikes": [40], "gunungan": [50], "dissolves": [], "moods": [{"frame": 0, "mood": "hangat_kampung"}]}}
    rep = {"lufs": -14.2, "target_lufs": -14.2, "peak_db": -1.2, "silent_windows_s": []}
    cases = {
        "PAPER_SFX_MISSING": lambda s, r: s["cues"].append({"id": "nope", "frame": 5, "gain_db": 0}),
        "PAPER_SFX_LICENSE": lambda s, r: s["cues"].append({"id": "bad_nc", "frame": 5, "gain_db": 0}),
        "PAPER_SFX_UNSYNCED": lambda s, r: s["events"]["popups"].append(20),
        "PAPER_SILENCE_GAP": lambda s, r: [c.__setitem__("end", 40) for c in s["cues"] if c.get("end")],
        "PAPER_SFX_MOOD_MISMATCH": lambda s, r: s["cues"].pop(0),
        "PAPER_LOUDNESS": lambda s, r: r.__setitem__("lufs", -20.0),
        "PAPER_SOUND_ARC": lambda s, r: r.__setitem__("arc", [{"mood": "duka", "energy": 0.1, "level_db": -10}, {"mood": "badai", "energy": 0.9, "level_db": -18}, {"mood": "tenang_pagi", "energy": 0.15, "level_db": -12}]),
    }
    bad = 0
    clean = check(copy.deepcopy(base), man, dict(rep))
    print("ok   clean sheet passes" if not clean else f"FAIL clean sheet: {clean}")
    bad += bool(clean)
    for code, mut in cases.items():
        s, r = copy.deepcopy(base), dict(rep)
        mut(s, r)
        ok = any(f["code"] == code for f in check(s, man, r))
        bad += not ok
        print(f"{'ok  ' if ok else 'FAIL'} {code}")
    print(f"[PAPER SOUND SELF-TEST {'FAIL' if bad else 'PASS'}] {len(cases) + 1} cases")
    return 1 if bad else 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("cues", nargs="?")
    ap.add_argument("--mix-report", default="")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not a.cues:
        ap.error("cues.json required")
    sheet = json.loads(pathlib.Path(a.cues).read_text(encoding="utf-8"))
    man = json.loads((REPO / "public/sfx/MANIFEST.json").read_text(encoding="utf-8"))["sounds"]
    rep = json.loads(pathlib.Path(a.mix_report).read_text(encoding="utf-8")) if a.mix_report else None
    f = check(sheet, man, rep)
    for x in f:
        print(f"[{x['code']}] {x['where']}: {x['what']} — FIX: {x['fix']}")
    print(f"[PAPER SOUND {'FAIL' if f else 'PASS'}] {len(sheet['cues'])} cues, {len(sheet['events']['popups'])} pop-ups, {len(sheet['events']['impacts'])} impacts{', mix checked' if rep else ''}")
    return 1 if f else 0


if __name__ == "__main__":
    sys.exit(main())
