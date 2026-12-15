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
  python scripts/qa_paper_voice.py --cast              # CASTING + LINE DIRECTION (static, no audio): every tale
  python scripts/qa_paper_voice.py --self-test

Casting + direction (config/paper_voice.json; lesson L-CLA-030: a tale's voices are data, never an LLM's guess):
  [PAPER_VOICE_NARRATOR_LOCK]  the narrator is not Kancil on narrator.voice, or a narrator line names another voice
  [PAPER_VOICE_CAST_MISSING]   a speaking character (paper_characters role lead/cast/tale, or a line's who) has no cast entry
  [PAPER_VOICE_GENDER]         cast gender != paper_characters gender, or the voice's gender != the cast gender
  [PAPER_VOICE_AGE]            the voice's age is not allowed for the character's age (age_voice) and no age_reason
  [PAPER_VOICE_ENERGY]         cast energy not an integer 1-5
  [PAPER_VOICE_UNKNOWN]        the voice is not in scripts/tts_engine.py ELEVENLABS_VOICES
  [PAPER_VOICE_SHARED]         two trio voices are the same, a tale character uses a trio voice, or two speakers of one tale share one
  [PAPER_VOICE_CAST_CLASH]     the voice is locked to a toon recurring character (config/voice_direction.json) and no clash_reason
  [PAPER_VOICE_DIRECTION_MISSING] a line of a non-legacy tale has no emotion / energy / pace / intent
  [PAPER_VOICE_DIRECTION_BAD]  emotion not a voice emotion with a face (voice_direction emotions & paper_characters
                               dialogue.emotion), energy not 1-5, pace not a pace_factor key, or a forbidden engine key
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


# ---------------------------------------------------------------- casting + line direction (static)
def _load(rel: str) -> dict:
    return json.loads((REPO / rel).read_text(encoding="utf-8"))


def known_voices() -> dict:
    from voice_direction import known_voices as kv  # noqa: E402
    return kv()


def tale_docs() -> list[tuple[str, dict]]:
    out = []
    for f in sorted((REPO / "src/lab/paperworld/tales").glob("*/tale.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        out.append((d.get("id") or f.parent.name, d))
    return out


def tale_lines(doc: dict) -> list[dict]:
    acc: list[dict] = []

    def walk(o):
        if isinstance(o, dict):
            if "who" in o and "text" in o:
                acc.append(o)
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(doc.get("shots", []))
    walk(doc.get("lines", []))
    return acc


def check_cast(vdoc: dict, chars: dict, voices: dict, toon: dict, tales: list[tuple[str, dict]]) -> list[dict]:
    out: list[dict] = []
    F = lambda code, msg: out.append({"code": code, "msg": msg})  # noqa: E731
    nar, cast = vdoc["narrator"], vdoc["cast"]
    nar_ids = {nar["speaker"], *nar.get("aliases", [])}
    if nar["speaker"] != "kancil" or (cast.get("kancil") or {}).get("voice") != nar["voice"]:
        F("PAPER_VOICE_NARRATOR_LOCK", f"narrator must be kancil on one voice: narrator {nar['speaker']}/{nar['voice']}, cast.kancil {(cast.get('kancil') or {}).get('voice')}")
    face = set(chars["dialogue"]["emotion"])
    emos = {k for k in toon["emotions"] if not k.startswith("_")} & face
    forbid = set(toon["forbidden_line_keys"])
    recur = {v: k for k, v in toon["cast"]["recurring"].items()}
    gmap = {"m": "male", "f": "female"}
    for cid, ch in chars["characters"].items():
        if ch.get("role") in ("lead", "cast", "tale") and cid not in cast:
            F("PAPER_VOICE_CAST_MISSING", f"{cid} ({ch.get('role')}) has no entry in config/paper_voice.json cast: add gender/age/energy/voice")
    for cid, c in cast.items():
        if c.get("voice") not in voices:
            F("PAPER_VOICE_UNKNOWN", f"{cid}: voice '{c.get('voice')}' is not a known voice (scripts/tts_engine.py ELEVENLABS_VOICES)")
            continue
        vv = voices[c["voice"]]
        ch = chars["characters"].get(cid)
        if ch and ch.get("gender") != c.get("gender"):
            F("PAPER_VOICE_GENDER", f"{cid}: cast gender {c.get('gender')} but drawn {ch.get('gender')} (config/paper_characters.json)")
        if gmap.get(c.get("gender")) != vv.get("gender"):
            F("PAPER_VOICE_GENDER", f"{cid}: a {gmap.get(c.get('gender'), c.get('gender'))} character on the {vv.get('gender')} voice {c['voice']}")
        if vv.get("age") not in vdoc["age_voice"].get(c.get("age"), []) and not c.get("age_reason"):
            F("PAPER_VOICE_AGE", f"{cid}: age {c.get('age')} on a {vv.get('age')} voice ({c['voice']}): pick a voice in age_voice[{c.get('age')}] or give age_reason")
        if not isinstance(c.get("energy"), int) or not 1 <= c["energy"] <= 5:
            F("PAPER_VOICE_ENERGY", f"{cid}: energy {c.get('energy')!r} (integer 1-5)")
        if c["voice"] in recur and not c.get("clash_reason"):
            F("PAPER_VOICE_CAST_CLASH", f"{cid}: voice {c['voice']} is the toon channel's {recur[c['voice']]} (config/voice_direction.json cast.recurring)")
    trio = vdoc["trio"]
    tv = [cast.get(t, {}).get("voice") for t in trio]
    if len(set(tv)) != len(tv):
        F("PAPER_VOICE_SHARED", f"the trio {trio} must have three voices, got {tv}")
    for cid, c in cast.items():
        if cid not in trio and c.get("voice") in tv:
            F("PAPER_VOICE_SHARED", f"{cid} uses trio voice {c['voice']}: the trio is in every tale")
    legacy = set(vdoc["legacy_undirected"]["tales"])
    for tid, doc in tales:
        speakers: dict[str, str] = {}
        undirected = 0
        for ln in tale_lines(doc):
            who = "kancil" if ln["who"] in nar_ids else ln["who"]
            where = f"{tid}: '{ln['text'][:40]}'"
            if who not in cast:
                F("PAPER_VOICE_CAST_MISSING", f"{where} — speaker {ln['who']} has no cast entry")
                continue
            if who == "kancil" and ln.get("voice") and ln["voice"] != nar["voice"]:
                F("PAPER_VOICE_NARRATOR_LOCK", f"{where} — narrator line names voice {ln['voice']} (locked {nar['voice']})")
            speakers[who] = cast[who]["voice"]
            bad_keys = sorted(forbid & set(ln))
            if bad_keys:
                F("PAPER_VOICE_DIRECTION_BAD", f"{where} — forbidden engine key(s) {bad_keys}: write emotion/energy/pace/intent")
            missing = [k for k in ("emotion", "energy", "pace", "intent") if ln.get(k) in (None, "")]
            if missing:
                if tid in legacy and doc.get("direction_version") != 2:
                    undirected += 1
                else:
                    F("PAPER_VOICE_DIRECTION_MISSING", f"{where} — no {'/'.join(missing)} (direction_version 2: python scripts/voice_direction.py --brief)")
                continue
            if ln["emotion"] not in emos:
                F("PAPER_VOICE_DIRECTION_BAD", f"{where} — emotion '{ln['emotion']}' is not a voice emotion with a face (one of {sorted(emos)})")
            if not isinstance(ln["energy"], int) or not 1 <= ln["energy"] <= 5:
                F("PAPER_VOICE_DIRECTION_BAD", f"{where} — energy {ln['energy']!r} (integer 1-5)")
            if ln["pace"] not in toon["pace_factor"]:
                F("PAPER_VOICE_DIRECTION_BAD", f"{where} — pace '{ln['pace']}' (one of {list(toon['pace_factor'])})")
        byv: dict[str, list[str]] = {}
        for who, v in speakers.items():
            byv.setdefault(v, []).append(who)
        for v, whos in byv.items():
            if len(whos) > 1:
                F("PAPER_VOICE_SHARED", f"{tid}: {whos} share voice {v} inside one tale")
        if undirected:
            print(f"  note: {tid} is legacy (config/paper_voice.json legacy_undirected): {undirected} line(s) without direction, report only")
    return out


def cast_main() -> int:
    tales = tale_docs()
    iss = check_cast(_load("config/paper_voice.json"), _load("config/paper_characters.json"), known_voices(), _load("config/voice_direction.json"), tales)
    for i in iss:
        print(f'[{i["code"]}] {i["msg"]}', file=sys.stderr)
    if iss:
        print(f"[PAPER_VOICE CAST FAIL] {len(iss)} issue(s)", file=sys.stderr)
        return 1
    print(f"[PAPER_VOICE CAST PASS] narrator kancil locked, {len(_load('config/paper_voice.json')['cast'])} cast voices, {len(tales)} tale(s) checked")
    return 0


def cast_self_test() -> int:
    import copy
    base_v, chars, voices, toon = _load("config/paper_voice.json"), _load("config/paper_characters.json"), known_voices(), _load("config/voice_direction.json")
    line = {"who": "narrator", "text": "Dahulu kala di pantai.", "emotion": "neutral_narration", "energy": 3, "pace": "normal", "intent": "membuka dongeng"}
    tale = {"id": "uji", "direction_version": 2, "shots": [{"lines": [dict(line), dict(line, who="mande", text="Anakku pulang.", emotion="tender_soft", energy=2, intent="ibu memanggil")]}]}
    cases = [
        ("clean", "", lambda v, t: None),
        ("narrator not kancil", "PAPER_VOICE_NARRATOR_LOCK", lambda v, t: v["narrator"].__setitem__("voice", "id_male")),
        ("narrator line other voice", "PAPER_VOICE_NARRATOR_LOCK", lambda v, t: t["shots"][0]["lines"][0].__setitem__("voice", "id_male")),
        ("character without casting", "PAPER_VOICE_CAST_MISSING", lambda v, t: v["cast"].pop("mande")),
        ("unknown speaker", "PAPER_VOICE_CAST_MISSING", lambda v, t: t["shots"][0]["lines"][1].__setitem__("who", "harimau")),
        ("gender vs drawing", "PAPER_VOICE_GENDER", lambda v, t: v["cast"]["mande"].__setitem__("gender", "m")),
        ("gender vs voice", "PAPER_VOICE_GENDER", lambda v, t: v["cast"]["mande"].__setitem__("voice", "id_sesepuh_jawa")),
        ("age vs voice", "PAPER_VOICE_AGE", lambda v, t: v["cast"]["mande"].__setitem__("voice", "id_female_bibi")),
        ("energy out of band", "PAPER_VOICE_ENERGY", lambda v, t: v["cast"]["malin"].__setitem__("energy", 7)),
        ("unknown voice", "PAPER_VOICE_UNKNOWN", lambda v, t: v["cast"]["malin"].__setitem__("voice", "id_nope")),
        ("tale char on a trio voice", "PAPER_VOICE_SHARED", lambda v, t: v["cast"]["malin"].__setitem__("voice", "id_male_doc")),
        ("two speakers one voice", "PAPER_VOICE_SHARED", lambda v, t: (v["cast"]["malin"].__setitem__("voice", "id_male_young"), t["shots"][0]["lines"].append(dict(line, who="malin", text="Bukan ibuku.", emotion="angry", energy=4, intent="menyangkal")), v["cast"]["sawerigading"].__setitem__("voice", "id_male_young"), t["shots"][0]["lines"].append(dict(line, who="sawerigading", text="Aku berlayar.", emotion="authority", energy=4, intent="berangkat")))),
        ("toon lock clash", "PAPER_VOICE_CAST_CLASH", lambda v, t: v["cast"]["mande"].__setitem__("voice", "id_female_emak")),
        ("line without direction", "PAPER_VOICE_DIRECTION_MISSING", lambda v, t: t["shots"][0]["lines"][1].pop("emotion")),
        ("emotion with no face", "PAPER_VOICE_DIRECTION_BAD", lambda v, t: t["shots"][0]["lines"][1].__setitem__("emotion", "joyful")),
        ("energy not 1-5", "PAPER_VOICE_DIRECTION_BAD", lambda v, t: t["shots"][0]["lines"][1].__setitem__("energy", 9)),
        ("bad pace", "PAPER_VOICE_DIRECTION_BAD", lambda v, t: t["shots"][0]["lines"][1].__setitem__("pace", "turbo")),
        ("engine knob", "PAPER_VOICE_DIRECTION_BAD", lambda v, t: t["shots"][0]["lines"][1].__setitem__("speed", 1.2)),
    ]
    bad = 0
    for name, want, mut in cases:
        v, t = copy.deepcopy(base_v), copy.deepcopy(tale)
        mut(v, t)
        got = [i["code"] for i in check_cast(v, chars, voices, toon, [("uji", t)])]
        ok = (want in got) if want else not got
        bad += not ok
        print(f'{"ok  " if ok else "FAIL"} cast: {name:28} want [{want or "clean"}] got [{", ".join(sorted(set(got)))}]')
    return bad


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
            issues.append({"code": "PAPER_VOICE_BURIED", "frame": None, "msg": f'line "{r["text"]}" ({r["s"]}-{r["e"]} s) sits {r["voice_over_db"]} dB over the rest (< {bands["voice_over_db_min"]}) — FIX: a deeper duck (config/paper_sound.json score.duck_db / voice.duck_db) or a quieter bed under the line (findings I7)'})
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
    bad += cast_self_test()
    if bad:
        print(f"[PAPER_VOICE SELF-TEST FAIL] {bad} case(s)", file=sys.stderr)
        return 1
    print(f"[PAPER_VOICE SELF-TEST PASS] {len(cases)} mix cases + 18 casting/direction cases")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--words", default="")
    ap.add_argument("--sound", default="")
    ap.add_argument("--voice", default="")
    ap.add_argument("--report", default="")
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--cast", action="store_true", help="casting + line direction of every tale (static, no audio)")
    ap.add_argument("--scene", default="", help="a journey beat sheet (default: the fixture); passed to qa_paper_journey.mjs")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if a.cast:
        return cast_main()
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
