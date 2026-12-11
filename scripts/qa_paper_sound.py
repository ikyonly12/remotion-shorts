#!/usr/bin/env python3
"""qa_paper_sound.py — gate for a paper-world cue sheet (src/core/paperSound.ts) and its mix (scripts/paper_sound_mix.py).
Lesson L181, L-CLA-026 (score).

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
  -- phase 7b (MASTER_PLAN 6.3, findings I1-I6): the music, judged on the cue sheet and the mix report, before a render
  [PAPER_NO_SCORE]          the sheet has no score (src/core/paperScore.ts), it is static (no beats / theme / intensity
                            that moves), the mixer did not render it, or the mix's spectral flatness is > 3x the
                            reference (config/paper_quality.json audio, I1: beds + SFX only = noise, not music)
  [PAPER_SCORE_REGION_MISMATCH] the score's palette is not the tale's region's (config/paper_score.json regions /
                            islands) and the tale has no region_reason
  [PAPER_CUT_OFF_BEAT]      a cut, cloud skip, gunungan or dissolve sits more than tempo.cut_tolerance_frames from a beat
                            of the score (I6: the edit and the music breathe together)
  [PAPER_SCORE_ARC]         the score's level does not follow its planned intensity (r < arc.min_r) or spans less than
                            arc.min_span_db (I3: a valley before the climax)
  [PAPER_SUB_BASS_LOW] [PAPER_STEREO_NARROW] [PAPER_DYNAMIC_FLAT]  the mix report's media statistics (the same maths as
                            scripts/ref_scan.py audio_stats) outside the reference bands (I2, I4, I3)

  python scripts/qa_paper_sound.py <cues.json> [--mix-report report.json]
  python scripts/qa_paper_sound.py --self-test
  python scripts/qa_paper_sound.py --chain [fixture]   the phase-7b exit chain on a fixture, no render: cue sheet
                                                       (travel: qa_paper_travel.mjs --cues; C: qa_paperlab_framing.mjs
                                                       --cues) -> paper_sound_mix.py -> this gate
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
SCORE = json.loads((REPO / "config/paper_score.json").read_text(encoding="utf-8"))
QUALITY = json.loads((REPO / "config/paper_quality.json").read_text(encoding="utf-8"))
CC0 = {"CC0-1.0", "CC0"}
sys.path.insert(0, str(REPO / "scripts"))


def _bench_audio() -> dict:
    try:
        return json.loads((REPO / QUALITY["bench"]).read_text(encoding="utf-8")).get("audio") or {}
    except (OSError, KeyError, ValueError):
        return {}


def check_score(sheet: dict, report: dict | None, F, bench: dict | None = None) -> None:
    """phase 7b: the music of the sheet and of the mix (see the docstring codes)."""
    sc = sheet.get("score")
    if not sc:
        F("PAPER_NO_SCORE", "sheet", "no score in the cue sheet", "buildScoreSheet (src/core/paperScore.ts) in the cue builder: tale -> palette, cuts -> beats, arc -> intensity")
    else:
        I = [k[1] for k in sc.get("intensity", [])]
        if not sc.get("beats") or not sc.get("theme") or not I or max(I) - min(I) < 0.2:
            F("PAPER_NO_SCORE", "sheet", f"static score: {len(sc.get('beats', []))} beats, theme {len(sc.get('theme', []))} notes, intensity span {max(I) - min(I) if I else 0:.2f}",
              "the score needs a beat grid, a theme and an intensity curve that moves (anchors from the story)")
        from paper_score import palette_for, tale_region  # noqa: E402
        want = palette_for(tale_region(sc.get("tale"))) if sc.get("tale") else None
        if sc.get("palette") not in SCORE["regions"]:
            F("PAPER_SCORE_REGION_MISMATCH", "score", f"palette '{sc.get('palette')}' is not in config/paper_score.json regions", "palette = a region id with instruments")
        elif want and sc["palette"] != want and not sc.get("region_reason") and not (SCORE["tales"].get(sc["tale"]) or {}).get("region_reason"):
            F("PAPER_SCORE_REGION_MISMATCH", "score", f"tale {sc['tale']} is in {tale_region(sc['tale'])} (palette {want}) but scored with {sc['palette']}",
              "score the tale with its own region's instruments, or give tales[id].region + region_reason in config/paper_score.json")
        fps, tol = sheet["fps"], SCORE["tempo"]["cut_tolerance_frames"]
        ev = sheet["events"]
        beatsF = [b * fps for b in sc.get("beats", [])]
        for kind, fs in (("cut", ev.get("cut", [])), ("cloud skip", ev.get("skips", [])), ("gunungan", ev.get("gunungan", [])), ("dissolve", ev.get("dissolves", []))):
            for f in fs:
                if not beatsF or min(abs(f - b) for b in beatsF) > tol:
                    d = min((abs(f - b) for b in beatsF), default=float("inf"))
                    F("PAPER_CUT_OFF_BEAT", f"frame {f} ({kind})", f"nearest beat {d:.1f} frames away (tolerance {tol})", "fitBeats: every cut is an edge of a tempo section (src/core/paperScore.ts)")
    if not report:
        return
    if sc and "score" not in report:
        F("PAPER_NO_SCORE", "mix", "the sheet has a score but the mix report has none", "re-run scripts/paper_sound_mix.py (it renders the score bus)")
    sa = report.get("score_arc")
    A = SCORE["arc"]
    if sa and (sa["r"] < A["min_r"] or sa["span_db"] < A["min_span_db"]):
        F("PAPER_SCORE_ARC", "mix", f"score level vs intensity r {sa['r']:.2f}, span {sa['span_db']:.1f} dB (need r >= {A['min_r']}, >= {A['min_span_db']} dB)",
          "arc.level_db / layers in config/paper_score.json; the arc anchors (travel_arc / shot moods) need a valley and a peak")
    if report.get("media"):
        from qa_paper_media import judge  # noqa: E402
        for i in judge(QUALITY["audio"], report["media"], bench if bench is not None else _bench_audio()):
            if i["code"] == "PAPER_LOUDNESS":
                continue  # judged against the channel target above
            F(i["code"], "mix media", f"{i['metric']} {i['why']} (findings {', '.join(i['finding']) or '-'})", i["fix"])


def check(sheet: dict, manifest: dict, report: dict | None = None, bench: dict | None = None) -> list[dict]:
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
    check_score(sheet, report, F, bench)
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
        "events": {"popups": [10], "impacts": [30], "strikes": [40], "gunungan": [50], "dissolves": [], "moods": [{"frame": 0, "mood": "hangat_kampung"}]},
        "score": {"version": 1, "fps": 30, "frames": 60, "tale": SCORE["self_test_tale"], "region": "sumatra_barat", "palette": "sumatra_barat", "seed": 1,
                  "theme": [0, 2, 1, 0], "intensity": [[0, 0.3], [40, 0.1], [50, 1.0], [60, 0.5]], "beats": [0.0, 0.6, 1.2, 1.6667], "accents": [{"t": 1.6667, "frame": 50, "kind": "gunungan"}]}}
    bench = {"flatness": 0.023, "sub_bass_pct": 46.0, "stereo_side_mid_db": -2.8, "dyn_range_db": 10.9, "lufs": -14.0}
    rep = {"lufs": -14.2, "target_lufs": -14.2, "peak_db": -1.2, "silent_windows_s": [],
           "score": {"palette": "sumatra_barat"}, "score_arc": {"r": 0.85, "span_db": 11.0, "windows": 12},
           "media": {"lufs": -14.2, "flatness": 0.05, "sub_bass_pct": 38.0, "stereo_side_mid_db": -1.5, "dyn_range_db": 10.0}}
    cases = {
        "PAPER_SFX_MISSING": lambda s, r: s["cues"].append({"id": "nope", "frame": 5, "gain_db": 0}),
        "PAPER_SFX_LICENSE": lambda s, r: s["cues"].append({"id": "bad_nc", "frame": 5, "gain_db": 0}),
        "PAPER_SFX_UNSYNCED": lambda s, r: s["events"]["popups"].append(20),
        "PAPER_SILENCE_GAP": lambda s, r: [c.__setitem__("end", 40) for c in s["cues"] if c.get("end")],
        "PAPER_SFX_MOOD_MISMATCH": lambda s, r: s["cues"].pop(0),
        "PAPER_LOUDNESS": lambda s, r: r.__setitem__("lufs", -20.0),
        "PAPER_SOUND_ARC": lambda s, r: r.__setitem__("arc", [{"mood": "duka", "energy": 0.1, "level_db": -10}, {"mood": "badai", "energy": 0.9, "level_db": -18}, {"mood": "tenang_pagi", "energy": 0.15, "level_db": -12}]),
        "PAPER_NO_SCORE": lambda s, r: s.pop("score"),
        "PAPER_NO_SCORE (static)": lambda s, r: s["score"].__setitem__("intensity", [[0, 0.5], [60, 0.5]]),
        "PAPER_NO_SCORE (mix flat)": lambda s, r: r["media"].__setitem__("flatness", 0.3),
        "PAPER_NO_SCORE (not mixed)": lambda s, r: r.pop("score"),
        "PAPER_SCORE_REGION_MISMATCH": lambda s, r: s["score"].__setitem__("palette", "papua"),
        "PAPER_CUT_OFF_BEAT": lambda s, r: s["events"]["gunungan"].__setitem__(0, 42) or s["cues"].append({"id": "whoosh_soft", "frame": 32, "gain_db": 0}),
        "PAPER_SCORE_ARC": lambda s, r: r.__setitem__("score_arc", {"r": 0.2, "span_db": 3.0, "windows": 12}),
        "PAPER_SUB_BASS_LOW": lambda s, r: r["media"].__setitem__("sub_bass_pct", 10.0),
        "PAPER_STEREO_NARROW": lambda s, r: r["media"].__setitem__("stereo_side_mid_db", -9.0),
        "PAPER_DYNAMIC_FLAT": lambda s, r: r["media"].__setitem__("dyn_range_db", 3.0),
    }
    bad = 0
    clean = check(copy.deepcopy(base), man, copy.deepcopy(rep), bench)
    print("ok   clean sheet passes" if not clean else f"FAIL clean sheet: {clean}")
    bad += bool(clean)
    for code, mut in cases.items():
        s, r = copy.deepcopy(base), copy.deepcopy(rep)
        mut(s, r)
        ok = any(f["code"] == code.split(" ")[0] for f in check(s, man, r, bench))
        bad += not ok
        print(f"{'ok  ' if ok else 'FAIL'} {code}")
    print(f"[PAPER SOUND SELF-TEST {'FAIL' if bad else 'PASS'}] {len(cases) + 1} cases")
    return 1 if bad else 0


def chain(fixture: str) -> int:
    import subprocess
    import tempfile
    d = pathlib.Path(tempfile.mkdtemp(prefix="paper_sound_"))
    cues, wav, rep = d / "cues.json", d / "mix.wav", d / "report.json"
    build = ["node", "scripts/qa_paper_travel.mjs", "--cues", str(cues)] if fixture == "travel" else ["node", "scripts/qa_paperlab_framing.mjs", "--fixture", fixture, "--cues", str(cues)]
    for cmd in (build, [sys.executable, "scripts/paper_sound_mix.py", str(cues), "--out", str(wav), "--report", str(rep)]):
        r = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
        print((r.stdout + r.stderr).strip())
        if r.returncode:
            print(f"[PAPER SOUND CHAIN FAIL] {' '.join(cmd[:2])} exited {r.returncode}")
            return 1
    sheet = json.loads(cues.read_text(encoding="utf-8"))
    man = json.loads((REPO / "public/sfx/MANIFEST.json").read_text(encoding="utf-8"))["sounds"]
    f = check(sheet, man, json.loads(rep.read_text(encoding="utf-8")))
    for x in f:
        print(f"[{x['code']}] {x['where']}: {x['what']} — FIX: {x['fix']}")
    print(f"[PAPER SOUND CHAIN {'FAIL' if f else 'PASS'}] fixture {fixture}: cue sheet -> mix -> gate (stem {wav})")
    return 1 if f else 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("cues", nargs="?")
    ap.add_argument("--mix-report", default="")
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--chain", nargs="?", const="travel", default=None)
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if a.chain:
        return chain(a.chain)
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
