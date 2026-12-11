#!/usr/bin/env python3
"""qa_paper_voice.py — I7: the narration sits on top of the score and the score makes room (MASTER_PLAN phase 9).

The voice is mixed with the journey's sound (scripts/paper_sound_mix.py --voice: beds + music duck under speech) and
measured line by line:
  voice over the rest   the voice must sit voice.voice_over_db_min dB above everything else while it speaks
                        [PAPER_VOICE_BURIED]
  ducking               everything else must dip at least voice.duck_min_db under the line, against the same mix with
                        no voice [PAPER_DUCK_SHALLOW]
Bands: config/paper_journey.json "voice". The voice is separated from the mix by least squares (it is known), so the
rest = mix - gain x voice.

Until the real narration exists (ElevenLabs: costs money, the user's call), the voice is a PROXY built from the
journey's subtitle words (qa_paper_journey.mjs --cues): a voiced buzz at a speaking pitch, one syllable bump per vowel,
speech-band filtered, at voice.proxy_rms_db. It proves the mix leaves room for a voice at that level and that the
ducking engages; the real voice file replaces it with --voice and no other change.

Usage:
  python scripts/qa_paper_voice.py                     # builds the cues itself (node scripts/qa_paper_journey.mjs)
  python scripts/qa_paper_voice.py --scene my.json     # the same for any journey beat sheet
  python scripts/qa_paper_voice.py --words w.json --sound s.json [--voice narration.wav] [--report r.json]
  python scripts/qa_paper_voice.py --self-test
"""
from __future__ import annotations

import argparse
import json
import pathlib
import subprocess
import sys
import tempfile

import numpy as np
from scipy.signal import butter, sosfilt

REPO = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO / "scripts"))
import paper_sound_mix as MIX  # noqa: E402

SR = MIX.SR
BANDS = json.loads((REPO / "config/paper_journey.json").read_text(encoding="utf-8"))["voice"]
VOWELS = set("aiueoAIUEO")


def proxy_voice(words: list[dict], n: int, rms_db: float, seed: int = 7) -> np.ndarray:
    """speech-shaped stand-in: harmonic buzz (F0 ~ 150 Hz, gently gliding), syllable bumps per vowel, 250-3800 Hz"""
    rng = np.random.default_rng(seed)
    t = np.arange(n) / SR
    f0 = 150 + 18 * np.sin(2 * np.pi * 0.7 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    buzz = sum(np.sin(k * ph) / k for k in range(1, 16)) + 0.08 * rng.standard_normal(n)
    env = np.zeros(n)
    for w in words:
        a, b = int(w["s"] * SR), min(n, int(w["e"] * SR))
        if b <= a:
            continue
        syl = max(1, sum(1 for ch in w["word"] if ch in VOWELS))
        x = np.linspace(0, syl * np.pi, b - a)
        env[a:b] = np.maximum(env[a:b], 0.35 + 0.65 * np.abs(np.sin(x)))
    sos = butter(4, [250, 3800], btype="band", fs=SR, output="sos")
    v = sosfilt(sos, buzz) * env
    on = env > 0
    v *= 10 ** (rms_db / 20) / (np.sqrt(np.mean(v[on] ** 2)) + 1e-12)
    return np.stack([v, v], axis=1)


def lines_of(words: list[dict]) -> list[tuple[float, float, str]]:
    out: dict[int, list] = {}
    for w in words:
        out.setdefault(w["line"], []).append(w)
    return [(min(x["s"] for x in ws), max(x["e"] for x in ws), " ".join(x["word"] for x in ws)) for ws in out.values()]


def rms(x: np.ndarray) -> float:
    return float(np.sqrt(np.mean(x ** 2) + 1e-18))


def measure(out_v: np.ndarray, out_0: np.ndarray, voice: np.ndarray, lines: list[tuple[float, float, str]]) -> dict:
    """voice-over-rest and duck depth per line. out_v = mix with the voice, out_0 = the same mix with none."""
    n = min(len(out_v), len(out_0), len(voice))
    out_v, out_0, voice = out_v[:n], out_0[:n], voice[:n]
    speech = np.zeros(n, bool)
    for s, e, _ in lines:
        speech[int(s * SR): int(e * SR)] = True
    g = float(np.sum(out_v[speech] * voice[speech]) / (np.sum(voice[speech] ** 2) + 1e-18))
    rest = out_v - g * voice
    # level match of the no-voice mix to the rest where nobody speaks (0.4 s clear of any line: past the release)
    clear = ~speech
    pad = int(0.4 * SR)
    idx = np.flatnonzero(speech)
    if len(idx):
        edges = np.flatnonzero(np.diff(speech.astype(int)))
        for k in edges:
            clear[max(0, k - pad): k + pad] = False
    k0 = rms(rest[clear]) / rms(out_0[clear]) if clear.any() else 1.0
    rows = []
    for s, e, text in lines:
        a, b = int(s * SR), min(n, int(e * SR))
        if b - a < SR // 10:
            continue
        over = 20 * np.log10(rms(g * voice[a:b]) / rms(rest[a:b]))
        duck = 20 * np.log10(rms(k0 * out_0[a:b]) / rms(rest[a:b]))
        rows.append({"s": round(s, 2), "e": round(e, 2), "text": text, "voice_over_db": round(float(over), 2), "duck_db": round(float(duck), 2)})
    return {"gain": round(g, 4), "lines": rows}


def verdict(rep: dict, bands: dict = BANDS) -> list[dict]:
    issues = []
    for r in rep["lines"]:
        if r["voice_over_db"] < bands["voice_over_db_min"]:
            issues.append({"code": "PAPER_VOICE_BURIED", "frame": None, "msg": f'line "{r["text"]}" ({r["s"]}-{r["e"]} s) sits {r["voice_over_db"]} dB over the rest (< {bands["voice_over_db_min"]}) — FIX: a deeper duck (config/paper_score.json duck_db) or a quieter bed under the line (findings I7)'})
        if r["duck_db"] < bands["duck_min_db"]:
            issues.append({"code": "PAPER_DUCK_SHALLOW", "frame": None, "msg": f'under line "{r["text"]}" the rest dips {r["duck_db"]} dB (< {bands["duck_min_db"]}) — FIX: the mixer ducks beds + music under speech (paper_sound_mix.py --voice) (findings I7)'})
    return issues


def load_audio(path: str) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def run(words_doc: dict, sheet: dict, voice: np.ndarray | None, proxy_db: float) -> tuple[dict, list[dict]]:
    out_0, _ = MIX.mix(sheet, None)
    n = len(out_0)
    words = [w for w in words_doc["words"] if w["s"] < n / SR]
    if voice is None:
        voice = proxy_voice(words, n, proxy_db)
    voice = voice[:n] if len(voice) >= n else np.pad(voice, ((0, n - len(voice)), (0, 0)))
    out_v, _ = MIX.mix(sheet, voice)
    lines = [ln for ln in lines_of(words) if ln[1] <= n / SR + 1e-6]
    rep = measure(out_v, out_0, voice, lines)
    rep["proxy"] = voice is not None
    rep["seconds"] = round(n / SR, 2)
    rep["lines_after_sound"] = [w["word"] for w in words_doc["words"] if w["s"] >= n / SR]
    return rep, verdict(rep)


def self_test() -> int:
    """synthetic beds: a voice at the band level must pass, a buried one and an un-ducked mix must each be caught"""
    rng = np.random.default_rng(3)
    n = SR * 6
    bed = sosfilt(butter(2, [80, 6000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * 0.05
    out_0 = np.stack([bed, bed], axis=1)
    words = [{"word": "Badai", "s": 1.0, "e": 1.5, "line": 0}, {"word": "datang", "s": 1.5, "e": 2.2, "line": 0}, {"word": "lagi.", "s": 3.0, "e": 3.6, "line": 1}]
    lines = lines_of(words)
    v = proxy_voice(words, n, 20 * np.log10(rms(out_0)) + 6)
    duck = np.ones(n)
    for s, e, _ in lines:
        duck[int(s * SR): int(e * SR)] = 10 ** (-6 / 20)
    cases = []
    good = out_0 * duck[:, None] + v
    cases.append(("voice over a ducked bed", "", verdict(measure(good, out_0, v, lines))))
    cases.append(("buried voice", "PAPER_VOICE_BURIED", verdict(measure(out_0 * duck[:, None] + v * 0.1, out_0, v * 0.1, lines))))
    cases.append(("no ducking", "PAPER_DUCK_SHALLOW", verdict(measure(out_0 + v, out_0, v, lines))))
    bad = 0
    for name, want, iss in cases:
        got = [i["code"] for i in iss]
        ok = (want in got) if want else not got
        bad += not ok
        print(f'{"ok  " if ok else "FAIL"} {name:26} want [{want or "clean"}] got [{", ".join(got)}]')
    if bad:
        print(f"[PAPER_VOICE SELF-TEST FAIL] {bad} case(s)", file=sys.stderr)
        return 1
    print(f"[PAPER_VOICE SELF-TEST PASS] {len(cases)} cases")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--words", default="")
    ap.add_argument("--sound", default="")
    ap.add_argument("--voice", default="")
    ap.add_argument("--report", default="")
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--scene", default="", help="a journey beat sheet (default: the fixture); passed to qa_paper_journey.mjs")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="paper_voice_"))
    words_p, sound_p = a.words, a.sound
    scene_arg = ["--scene", str(pathlib.Path(a.scene).resolve())] if a.scene else []

    def journey(*cmd: str) -> bool:
        r = subprocess.run(["node", "scripts/qa_paper_journey.mjs", *cmd, *scene_arg], cwd=REPO, capture_output=True, text=True)
        if r.returncode:
            print((r.stdout + r.stderr).strip(), file=sys.stderr)
            print(f"[PAPER_VOICE FAIL] qa_paper_journey.mjs {cmd[0]} failed on this sheet: fix the journey gate first", file=sys.stderr)
        return r.returncode == 0
    if not words_p:
        words_p = str(tmp / "words.json")
        if not journey("--cues", words_p):
            return 1
    if not sound_p:
        sound_p = str(tmp / "sound.json")
        if not journey("--sound-cues", sound_p):
            return 1
    words_doc = json.loads(pathlib.Path(words_p).read_text(encoding="utf-8"))
    sheet = json.loads(pathlib.Path(sound_p).read_text(encoding="utf-8"))
    voice = load_audio(a.voice) if a.voice else None
    rep, issues = run(words_doc, sheet, voice, BANDS["proxy_rms_db"])
    rep["proxy"] = not a.voice
    if a.report:
        pathlib.Path(a.report).write_text(json.dumps({**rep, "issues": issues}, indent=1), encoding="utf-8")
    for r in rep["lines"]:
        print(f'  {r["s"]:6.2f}-{r["e"]:6.2f}  voice +{r["voice_over_db"]:5.1f} dB  duck {r["duck_db"]:4.1f} dB  {r["text"]}')
    if rep["lines_after_sound"]:
        print(f'  note: {len(rep["lines_after_sound"])} word(s) fall after the travel sound ({rep["seconds"]} s, the tale has its own sound): {" ".join(rep["lines_after_sound"])}')
    for i in issues:
        print(f'[{i["code"]}] {i["msg"]}', file=sys.stderr)
    tag = "proxy voice" if rep["proxy"] else "narration"
    if issues:
        print(f"[PAPER_VOICE FAIL] {len(issues)} issue(s) ({tag})", file=sys.stderr)
        return 1
    print(f"[PAPER_VOICE PASS] {tag}: every line sits >= {BANDS['voice_over_db_min']} dB over the mix, the rest ducks >= {BANDS['duck_min_db']} dB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
