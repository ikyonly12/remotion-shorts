#!/usr/bin/env python3
"""Voice Direction v2 — validate, compile and brief.

An authoring LLM writes INTENT per line (emotion + energy + pace + intent sentence, optional pause_before and
inline [beat] pauses). This module turns that into engine settings, deterministically, from
config/voice_direction.json. Raw engine knobs in lines.json are forbidden, so two different LLMs that write the
same direction get the same voice.

  python scripts/voice_direction.py --brief                       # emotion table to read before writing lines.json
  python scripts/voice_direction.py check <slug|lines.json>       # validate (exit 1 on errors)
  python scripts/voice_direction.py compile <slug|lines.json>     # preview compiled settings per line (no API call)
  python scripts/voice_direction.py --self-test
"""
from __future__ import annotations

import copy
import difflib
import hashlib
import json
import pathlib
import re
import statistics
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "config" / "voice_direction.json"
BEAT_RE = re.compile(r"\[beat(?:\s+([0-9]*\.?[0-9]+))?\]")
BRACKET_RE = re.compile(r"\[([^\]\[]+)\]")
SPEAKER_RE = re.compile(r"^[a-z][a-z0-9_]*$")
BUILTIN_LEGACY = {"bridge", "town", "lampu"}


# ───────────────────────────── config / helpers ─────────────────────────────
def load_config(path: pathlib.Path | None = None) -> dict:
    with open(path or CONFIG_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def sha256_file(path: pathlib.Path) -> str:
    return hashlib.sha256(pathlib.Path(path).read_bytes().replace(b"\r\n", b"\n")).hexdigest()


def legacy_slugs(root: pathlib.Path = ROOT) -> set[str]:
    out = set(BUILTIN_LEGACY)
    try:
        sf = json.loads((root / "config" / "story_formats.json").read_text(encoding="utf-8"))
        out |= set(sf.get("legacy", {}).get("episodes", []))
    except (OSError, ValueError):
        pass
    return out


def is_v2(ep_cfg: dict) -> bool:
    return ep_cfg.get("direction_version") == 2


def audio_tags(text: str) -> list[str]:
    """Audio-tag tokens in a line's text, e.g. ['laughs', 'sighs'] for '[laughs] ... [sighs] ...'.

    `[beat ...]` is an inline pause, not a tag, and is excluded. The tag tokens are passed verbatim to a
    v3/v4 engine and filtered out of the alignment before words.json (see tts_engine.filter_alignment_tags)."""
    out = []
    for m in BRACKET_RE.finditer(text or ""):
        inner = m.group(1).strip()
        if inner == "beat" or inner.startswith("beat "):
            continue
        out.append(inner)
    return out


def vocalization_tags(text: str, dcfg: dict) -> list[str]:
    """Tags that are audible vocalization (a laugh, sigh, whisper, ...). [pause]/[long pause] are silence —
    the user complaint was exactly 'cuma punya jeda' — so they do NOT count for [ACTING_NO_VOCALIZATION]."""
    pause = {t.strip().lower() for t in dcfg.get("audio_tags", {}).get("pause_tags", [])}
    return [t for t in audio_tags(text) if t.strip().lower() not in pause]


def resolve_model(line: dict, ep_cfg: dict, dcfg: dict) -> str:
    """Per-line model wins; otherwise the episode model; otherwise the engine default (v2 — old episodes unchanged)."""
    el = dcfg["engine"]["elevenlabs"]
    return str(line.get("model") or ep_cfg.get("elevenlabs_model") or el["default_model"])


def channel_pool_for(slug: str | None, root: pathlib.Path = ROOT) -> list[str] | None:
    if not slug:
        return None
    try:
        fmt = json.loads((root / "src" / "series" / slug / "FORMAT.json").read_text(encoding="utf-8"))
        chans = json.loads((root / "config" / "channels.json").read_text(encoding="utf-8"))["channels"]
        return next(c["voice"]["narrator_pool"] for c in chans if c["id"] == fmt.get("channel"))
    except (OSError, ValueError, StopIteration, KeyError):
        return None


def known_voices() -> dict:
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
    from tts_engine import ELEVENLABS_VOICES  # lazy: tts_engine imports this module too

    return ELEVENLABS_VOICES


def is_narrator(speaker: str) -> bool:
    return speaker == "narrator"


# L123 — a speaker id that NAMES a gender must be voiced by a voice of that gender (and drawn as that gender:
# `scripts/qa_cast_gender.mjs` checks the on-screen Outfit). "mbah_"/"dukun"/neutral ids are not guessed.
FEMALE_PREFIXES = ("bu_", "ibu_", "mbak_", "mbok_", "neng_", "nenek_", "teh_", "eyang_putri", "emak_", "ceu_", "kak_putri")
MALE_PREFIXES = ("pak_", "bapak_", "mas_", "bang_", "kang_", "om_", "kakek_", "cak_", "eyang_kakung", "aa_")


def speaker_gender_hint(speaker: str) -> str | None:
    s = speaker.lower()
    if s.startswith(FEMALE_PREFIXES):
        return "female"
    if s.startswith(MALE_PREFIXES):
        return "male"
    return None


def voice_gender(voices: dict, key: str) -> str | None:
    v = voices.get(key)
    return v.get("gender") if isinstance(v, dict) else None


def resolve_voice_key(line: dict, ep_cfg: dict, dcfg: dict) -> str:
    sp = str(line.get("speaker", "narrator"))
    locked = dcfg["cast"]["recurring"].get(sp)
    if locked:
        return locked
    if is_narrator(sp):
        return str(line.get("voice") or ep_cfg.get("default_voice") or dcfg["cast"]["narrator_default"])
    return str(line.get("voice") or "")


# ───────────────────────────── beats ─────────────────────────────
def split_beats(text: str, dcfg: dict) -> list[dict]:
    """'A! [beat 0.4] B.' -> [{'text':'A!','gap_after':0.4}, {'text':'B.','gap_after':None}]"""
    lim = dcfg["limits"]
    out, pos = [], 0
    for m in BEAT_RE.finditer(text):
        out.append({"text": text[pos:m.start()].strip(), "gap_after": float(m.group(1)) if m.group(1) else lim["beat_default_s"]})
        pos = m.end()
    out.append({"text": text[pos:].strip(), "gap_after": None})
    return out


# ───────────────────────────── compile ─────────────────────────────
def _clamp(x: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, x))


def compile_line(line: dict, ep_cfg: dict, dcfg: dict) -> dict:
    """Deterministic: (emotion, energy, pace, voice) -> engine settings. No randomness, no model judgement."""
    emo = dcfg["emotions"][line["emotion"]]
    energy = int(line.get("energy", 3))
    pace = line.get("pace", "normal")
    en, lim, el = dcfg["energy"], dcfg["limits"], dcfg["engine"]["elevenlabs"]
    step = energy - 3
    voice_key = resolve_voice_key(line, ep_cfg, dcfg)
    model = resolve_model(line, ep_cfg, dcfg)
    tag_cfg = el.get("tag_models", {})
    if model in tag_cfg:
        # v3/v4: ONLY stability is honoured by the model (speed/style/similarity_boost are ignored by the API,
        # so they are not sent at all). Emotion/energy/pace still shape the line — through the audio tags in the
        # text and the punctuation — never through knobs the model cannot hear.
        settings = {"stability": round(float(tag_cfg[model]["stability"]), 3)}
    else:
        calib = dcfg.get("voice_calibration", {}).get(voice_key, {}).get("speed_mult", 1.0)
        speed = emo["speed"] * (1 + en["speed_per_step"] * step) * dcfg["pace_factor"][pace] * calib
        settings = {
            "stability": round(_clamp(emo["stability"] + en["stability_per_step"] * step, el["stability_min"], el["stability_max"]), 3),
            "similarity_boost": el["similarity_boost"],
            "style": round(_clamp(emo["style"] + en["style_per_step"] * step, 0.0, el.get("style_max", 1.0)), 3),
            "speed": round(_clamp(speed, lim["speed_min"], lim["speed_max"]), 3),
            "use_speaker_boost": el["use_speaker_boost"],
        }
    pause = line.get("pause_before", emo["pause_before"])
    return {
        "voice_key": voice_key,
        "model": model,
        "emotion": line["emotion"],
        "energy": energy,
        "pace": pace,
        "legacy_mood": emo["legacy_mood"],
        "settings": settings,
        "pause_before": round(_clamp(float(pause), 0.0, lim["pause_max_s"]), 3),
        "segments": split_beats(str(line["text"]), dcfg),
    }


# ───────────────────────────── validate ─────────────────────────────
def validate(ep_cfg: dict, dcfg: dict, *, slug: str | None = None, root: pathlib.Path = ROOT,
             voices: dict | None = None, narrator_pool: list[str] | None = None) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warns: list[str] = []
    lim = dcfg["limits"]
    voices = voices if voices is not None else known_voices()
    if narrator_pool is None:
        narrator_pool = channel_pool_for(slug, root)

    if ep_cfg.get("direction_version") != 2:
        return [f"[VOICE_DIRECTION_VERSION] lines.json must declare \"direction_version\": 2 (see `python scripts/voice_direction.py --brief`)"], warns
    for k in ep_cfg:
        if k not in dcfg["allowed_top_keys"]:
            errors.append(f"[VOICE_UNKNOWN_KEY] top-level key {k!r} is not allowed (allowed: {', '.join(dcfg['allowed_top_keys'])})")
    model = ep_cfg.get("elevenlabs_model", dcfg["engine"]["elevenlabs"]["default_model"])
    if model not in dcfg["engine"]["elevenlabs"]["allowed_models"]:
        errors.append(f"[VOICE_MODEL] elevenlabs_model {model!r} not in allowed {dcfg['engine']['elevenlabs']['allowed_models']}")
    lines = ep_cfg.get("lines")
    if not isinstance(lines, list) or not lines:
        return errors + ["[VOICE_LINES] 'lines' must be a non-empty array"], warns
    pron = ep_cfg.get("pronounce", {})
    if not isinstance(pron, dict) or not all(isinstance(k, str) and isinstance(v, str) and v.strip() for k, v in pron.items()):
        errors.append("[VOICE_PRONOUNCE] 'pronounce' must be an object {\"written term\": \"how it is spoken\"}")
        pron = {}
    try:
        import pronounce as PR
        terms = PR.load_lexicon(pron)
        miss = sorted({a for ln in lines if isinstance(ln, dict) for a in PR.unknown_tokens(str(ln.get("text", "")), terms)})
        if miss:
            warns.append(f"[VOICE_PRONOUNCE_ACRONYM] ALL-CAPS tokens the engine will guess how to say: {', '.join(miss)} — add them to config/pronunciation.json or this episode's \"pronounce\" (e.g. \"BPJS\": \"be pe jé es\")")
    except ImportError:
        pass

    emotions = dcfg["emotions"]
    allowed_keys = set(dcfg["allowed_line_keys"])
    forbidden = set(dcfg["forbidden_line_keys"])
    speaker_voice: dict[str, str] = {}
    narrator_voice = None
    intents: list[str] = []
    seen_emotions: list[str] = []
    narrator_emotions: list[str] = []
    energies: list[int] = []

    for i, ln in enumerate(lines, 1):
        where = f"line #{i}"
        if not isinstance(ln, dict):
            errors.append(f"[VOICE_LINES] {where} must be an object")
            continue
        for k in ln:
            if k in forbidden:
                errors.append(f"[VOICE_RAW_KNOB] {where}: '{k}' is an engine knob — write emotion/energy/pace/pause_before instead; it is compiled from config/voice_direction.json")
            elif k not in allowed_keys:
                errors.append(f"[VOICE_UNKNOWN_KEY] {where}: key {k!r} is not allowed (allowed: {', '.join(sorted(allowed_keys))})")
        text = ln.get("text")
        if not isinstance(text, str) or not text.strip():
            errors.append(f"[VOICE_TEXT] {where}: text missing")
            continue
        sp = ln.get("speaker", "")
        if not isinstance(sp, str) or not SPEAKER_RE.match(sp) or (sp.startswith("nar") and sp != "narrator"):
            errors.append(f"[VOICE_SPEAKER_KEY] {where}: speaker {sp!r} must be snake_case; the narrator is exactly 'narrator' (not 'narator')")
            continue

        emo_id = ln.get("emotion")
        if emo_id not in emotions:
            close = difflib.get_close_matches(str(emo_id), list(emotions), n=3)
            errors.append(f"[VOICE_EMOTION_UNKNOWN] {where}: emotion {emo_id!r} is not defined{(' — did you mean ' + ', '.join(close)) if close else ''}. Allowed: {', '.join(emotions)}")
        else:
            seen_emotions.append(emo_id)
            if is_narrator(sp):
                narrator_emotions.append(emo_id)
        en = ln.get("energy")
        if not isinstance(en, int) or isinstance(en, bool) or not 1 <= en <= 5:
            errors.append(f"[VOICE_ENERGY] {where}: energy must be an integer 1..5 (3 = neutral), got {en!r}")
        else:
            energies.append(en)
        if ln.get("pace", "normal") not in dcfg["pace_factor"]:
            errors.append(f"[VOICE_PACE] {where}: pace must be one of {list(dcfg['pace_factor'])}")
        # per-line model (v3/v4 for tagged lines, v2 default) + audio tags
        lm = resolve_model(ln, ep_cfg, dcfg)
        if lm not in dcfg["engine"]["elevenlabs"]["allowed_models"]:
            errors.append(f"[VOICE_MODEL] {where}: model {lm!r} not in allowed {dcfg['engine']['elevenlabs']['allowed_models']}")
        tags = audio_tags(text)
        if tags:
            allowed_tags = {t.strip().lower() for t in dcfg.get("audio_tags", {}).get("allowed", [])}
            for t in tags:
                if allowed_tags and t.strip().lower() not in allowed_tags:
                    errors.append(f"[VOICE_TAG_UNKNOWN] {where}: audio tag [{t}] is not in config audio_tags.allowed (ElevenLabs v3/v4 tags only) — an unknown tag is read aloud or ignored")
            if lm not in dcfg["engine"]["elevenlabs"].get("tag_models", {}):
                errors.append(f"[VOICE_TAG_MODEL] {where}: audio tag(s) {tags} need a tag model (eleven_v3/eleven_v4) — line model is {lm!r}, and eleven_multilingual_v2 would read '[laughs]' aloud as words")
        intent = ln.get("intent")
        if not isinstance(intent, str) or len(intent.strip()) < lim["intent_min_chars"] or len(intent.split()) < lim["intent_min_words"]:
            errors.append(f"[VOICE_INTENT] {where}: write one sentence of INTENT (what the speaker feels/wants, ≥{lim['intent_min_words']} words) — it is the contract a reviewer checks the audio against")
        else:
            intents.append(re.sub(r"\W+", " ", intent.lower()).strip())
        if "pause_before" in ln:
            pb = ln["pause_before"]
            if not isinstance(pb, (int, float)) or isinstance(pb, bool) or not 0 <= pb <= lim["pause_max_s"]:
                errors.append(f"[VOICE_PAUSE] {where}: pause_before must be 0..{lim['pause_max_s']} seconds")
        beats = list(BEAT_RE.finditer(text))
        if len(beats) > lim["max_beats_per_line"]:
            errors.append(f"[VOICE_BEAT] {where}: at most {lim['max_beats_per_line']} [beat] markers per line")
        for b in beats:
            if b.group(1) and not lim["beat_min_s"] <= float(b.group(1)) <= lim["beat_max_s"]:
                errors.append(f"[VOICE_BEAT] {where}: [beat {b.group(1)}] outside {lim['beat_min_s']}..{lim['beat_max_s']} s")
        if beats and any(not s["text"] for s in split_beats(text, dcfg)):
            errors.append(f"[VOICE_BEAT] {where}: a [beat] cannot be first, last, or doubled — it sits BETWEEN two phrases")
        plain = BEAT_RE.sub(" ", text)
        if emo_id in emotions:
            ar = emotions[emo_id]["arousal"]
            if ar == "high" and not re.search(r"[!?]", plain):
                warns.append(f"[VOICE_EMOTION_TEXT] {where}: '{emo_id}' (high arousal) but the text has no ! or ? — the engine reads punctuation")
            if ar == "low" and "!" in plain:
                warns.append(f"[VOICE_EMOTION_TEXT] {where}: '{emo_id}' (low arousal) but the text contains '!' — it will be read louder than directed")
            if emo_id in ("deadpan", "realization") and "pause_before" in ln and ln["pause_before"] < 0.25:
                warns.append(f"[VOICE_TIMING] {where}: '{emo_id}' lands on a pause; pause_before < 0.25 s wastes the joke")

        # casting
        voice_key = resolve_voice_key(ln, ep_cfg, dcfg)
        locked = dcfg["cast"]["recurring"].get(sp)
        if locked and ln.get("voice") and ln["voice"] != locked:
            errors.append(f"[VOICE_CAST_LOCK] {where}: recurring character '{sp}' is locked to voice '{locked}', line says '{ln['voice']}'")
        if not voice_key:
            errors.append(f"[VOICE_UNKNOWN_VOICE] {where}: speaker '{sp}' is not a recurring character, so the line must name a 'voice'")
        elif voice_key not in voices:
            errors.append(f"[VOICE_UNKNOWN_VOICE] {where}: voice {voice_key!r} is not in ELEVENLABS_VOICES")
        else:
            if is_narrator(sp):
                if narrator_voice is not None and narrator_voice != voice_key:
                    errors.append(f"[VOICE_NARRATOR_SWITCH] {where}: the narrator changes voice mid-episode ({narrator_voice} → {voice_key})")
                narrator_voice = voice_key
                if narrator_pool and voice_key not in narrator_pool:
                    errors.append(f"[VOICE_NARRATOR_POOL] {where}: narrator voice {voice_key!r} is not in this channel's narrator_pool {narrator_pool}")
            else:
                if speaker_voice.setdefault(sp, voice_key) != voice_key:
                    errors.append(f"[VOICE_SPEAKER_SWITCH] {where}: '{sp}' changes voice mid-episode")
                hint, vg = speaker_gender_hint(sp), voice_gender(voices, voice_key)
                if hint and vg and hint != vg and not any(e.startswith(f"[VOICE_GENDER_MISMATCH] speaker '{sp}'") for e in errors):
                    errors.append(f"[VOICE_GENDER_MISMATCH] speaker '{sp}' is a {hint} character (id prefix) but voice '{voice_key}' is {vg} — pick a {hint} voice (`python scripts/voice_direction.py --brief` lists the cast); the on-screen Outfit must say gender: \"{hint}\" too")
    # audio tags are a spice, not the dish: 5-8 tagged lines per episode (L174). More, and every line
    # performs instead of talking.
    n_tagged = sum(1 for ln in lines if isinstance(ln, dict) and isinstance(ln.get("text"), str) and audio_tags(ln["text"]))
    if n_tagged > lim.get("max_tagged_lines", 8):
        warns.append(f"[VOICE_TAG_COUNT] {n_tagged} lines carry audio tags (max {lim.get('max_tagged_lines', 8)}) — tag only the 5-8 lines that truly need a laugh/sigh/whisper, or the episode turns theatrical")
    # duplicate voices across different speakers (narrator included)
    owners: dict[str, set[str]] = {}
    for sp, v in speaker_voice.items():
        owners.setdefault(v, set()).add(sp)
    if narrator_voice:
        owners.setdefault(narrator_voice, set()).add("narrator")
    for v, sps in owners.items():
        if len(sps) > 1:
            errors.append(f"[VOICE_CAST_DUP] voice {v!r} is used by {sorted(sps)} — every speaker (narrator included) needs a distinct voice")

    # anti-flat arc: diversity floors only, no prescribed order (prescribing an arc would re-create the template problem)
    n = len(lines)
    if n >= 6 and len(set(seen_emotions)) < lim["min_distinct_emotions_episode"]:
        errors.append(f"[VOICE_FLAT_ARC] only {len(set(seen_emotions))} distinct emotions across {n} lines (need ≥ {lim['min_distinct_emotions_episode']})")
    if len(narrator_emotions) >= 4 and len(set(narrator_emotions)) < lim["min_distinct_emotions_narrator"]:
        errors.append(f"[VOICE_FLAT_ARC] the narrator uses only {len(set(narrator_emotions))} distinct emotions (need ≥ {lim['min_distinct_emotions_narrator']})")
    if seen_emotions:
        top, cnt = max(((e, seen_emotions.count(e)) for e in set(seen_emotions)), key=lambda t: t[1])
        if n >= 6 and cnt / len(seen_emotions) > lim["max_share_same_emotion"]:
            errors.append(f"[VOICE_FLAT_ARC] '{top}' is {cnt}/{len(seen_emotions)} of all lines (max share {lim['max_share_same_emotion']:.0%})")
    if n >= 6 and len(set(intents)) / max(1, len(intents)) < lim["intent_min_unique_share"]:
        errors.append(f"[VOICE_INTENT] intents are copy-pasted ({len(set(intents))} unique of {len(intents)}); each line has its own intent")
    if n >= 6 and len(set(energies)) == 1:
        warns.append(f"[VOICE_FLAT_ARC] every line has energy {energies[0]} — energy should move with the story")
    return errors, warns


# ───────────────────────────── io / cli ─────────────────────────────
def resolve_input(arg: str) -> tuple[pathlib.Path, str | None]:
    p = pathlib.Path(arg)
    if p.suffix == ".json" and p.exists():
        parts = p.resolve().parts
        slug = parts[parts.index("series") + 1] if "series" in parts else None
        return p, slug
    cand = ROOT / "src" / "series" / arg / "voice" / "lines.json"
    if cand.exists():
        return cand, arg
    raise SystemExit(f"cannot find lines.json for {arg!r}")


def brief(dcfg: dict) -> str:
    lim = dcfg["limits"]
    out = [
        "VOICE DIRECTION v2 — write INTENT per line; never engine knobs.",
        "",
        'lines.json: { "direction_version": 2, "lang": "id", "default_voice": "<narrator voice from the channel pool>", "lines": [ ... ] }',
        'line: { "text", "speaker", "emotion", "energy" 1-5, "pace" slower|slow|normal|fast|faster, "intent" (one sentence), optional "pause_before" (s), "voice_fx", "breath", "voice" (non-recurring speakers only), "model" (per-line override) }',
        'MODEL (L174): default eleven_multilingual_v2 (no audio tags — emotion is only 3 global knobs). eleven_v3 = dialog karakter + narator bagian cerita (hook, punchline, emosi); eleven_v4 = konten sejarah. v3/v4 read AUDIO TAGS in the text: "[laughs] ... [sighs] Aduh, ..." — only stability 0.5 is sent (speed/style/similarity are ignored by the model, so they are not sent at all). Tag only 5-8 lines/episode; a high-emotion line (energy 4-5 or amused/excited/panic/angry/hook_punchy) WITHOUT a vocalization tag FAILS [ACTING_NO_VOCALIZATION]. Tags are filtered out of the alignment before words.json — subtitles never show "[laughs]". [pause] is silence, not vocalization. Take 1 only, no retakes; v3 runs slower, so keep the script ~150-165 words to stay under 72 s.',
        f'inline pause inside a line: "Eh, uang saya hilang! [beat 0.45] Loh, saya kan RT-nya." (≤ {lim["max_beats_per_line"]} per line, {lim["beat_min_s"]}-{lim["beat_max_s"]} s)',
        "FORBIDDEN in lines: " + ", ".join(dcfg["forbidden_line_keys"]) + "  (they are compiled from the direction)",
        f'Floors (not a prescribed arc): ≥ {lim["min_distinct_emotions_episode"]} distinct emotions per episode, ≥ {lim["min_distinct_emotions_narrator"]} for the narrator, no emotion on > {lim["max_share_same_emotion"]:.0%} of lines, a distinct intent per line.',
        "Locked recurring cast: " + ", ".join(f"{k}→{v}" for k, v in dcfg["cast"]["recurring"].items()) + f' (narrator: pick from the channel pool, default {dcfg["cast"]["narrator_default"]})',
        "",
        f'{"emotion":18} {"arousal":7} {"speed":>5} {"pause":>5}  use',
    ]
    for k, e in dcfg["emotions"].items():
        out.append(f'{k:18} {e["arousal"]:7} {e["speed"]:5.2f} {e["pause_before"]:5.2f}  {e["use"]}')
    paces = " · ".join(f"{k} ×{v:.2f}" for k, v in dcfg["pace_factor"].items())
    out += ["", f"energy: 1 very low … 3 neutral … 5 very high (moves style/stability/speed around the emotion). pace: {paces}.",
            "Tempo is yours to set from the narration: let panic/excitement run faster and heavy facts/jokes breathe, but keep the whole episode middle-to-fast — shorts die when they drag.",
            "To make a joke land: lower arousal + a slightly slower pace on that one beat + a real pause_before / [beat]. Extremes are capped for ARTICULATION (stability floor / style cap / speed cap): stacking energy 5 on every line does not make it more alive, it makes words slur."]
    return "\n".join(out)


def cmd_check(arg: str) -> int:
    path, slug = resolve_input(arg)
    cfg = json.loads(path.read_text(encoding="utf-8-sig"))
    errors, warns = validate(cfg, load_config(), slug=slug)
    for w in warns:
        print("  WARN " + w)
    if errors:
        print(f"[VOICE DIRECTION FAIL] {path}")
        for e in errors:
            print("  " + e)
        return 1
    print(f"[VOICE DIRECTION PASS] {path} — {len(cfg['lines'])} lines, {len(set(l['emotion'] for l in cfg['lines']))} emotions")
    return 0


def cmd_compile(arg: str) -> int:
    path, slug = resolve_input(arg)
    cfg = json.loads(path.read_text(encoding="utf-8-sig"))
    dcfg = load_config()
    errors, _ = validate(cfg, dcfg, slug=slug)
    if errors:
        print("\n".join(errors))
        return 1
    print(f'{"#":>2} {"speaker":10} {"voice":16} {"model":17} {"emotion":17} e pace   speed stab  style pause  text')
    for i, ln in enumerate(cfg["lines"], 1):
        c = compile_line(ln, cfg, dcfg)
        s = c["settings"]
        print(f'{i:2} {ln["speaker"][:10]:10} {c["voice_key"][:16]:16} {c["model"][:17]:17} {c["emotion"]:17} {c["energy"]} {c["pace"]:6} {s.get("speed", float("nan")):5.2f} {s["stability"]:.2f} {s.get("style", float("nan")):.2f} {c["pause_before"]:.2f}   {ln["text"][:52]}')
    return 0


# ───────────────────────────── self-test ─────────────────────────────
def _baseline() -> dict:
    def L(sp, emo, en, text, intent, pace="normal", **kw):
        d = {"text": text, "speaker": sp, "emotion": emo, "energy": en, "pace": pace, "intent": intent}
        d.update(kw)
        return d
    return {
        "direction_version": 2, "lang": "id", "default_voice": "id_male_doc",
        "lines": [
            L("narrator", "hook_punchy", 4, "Gorengan naik lima ratus rupiah. Satu kampung ngamuk!", "Menyambar perhatian dengan absurditas harga."),
            L("narrator", "neutral_narration", 3, "Sore itu Bu Siti menempel harga baru di etalase.", "Menggelar situasi dengan hangat dan jelas."),
            L("bu_siti", "panic", 4, "Maaf ya, Bu! Cabai lagi mahal, saya juga pusing!", "Panik membela diri di depan kerumunan.", pace="fast"),
            L("narrator", "amused", 3, "Warga datang membawa kalkulator seperti mau audit.", "Geli melihat kekacauan yang berlebihan."),
            L("pak_rt", "authority", 4, "Tenang! Tenang! Rapat darurat RT malam ini!", "Menenangkan massa dengan suara berat."),
            L("narrator", "wonder_awe", 2, "Padahal otak kita memang begitu. Rugi terasa lebih sakit.", "Takjub pelan saat fakta terungkap.", pace="slow"),
            L("narrator", "explain_calm", 3, "Para ilmuwan menyebutnya loss aversion.", "Menjelaskan istilah dengan tenang."),
            L("pak_rt", "realization", 3, "Eh, uang saya lima ratus hilang! [beat 0.45] Loh, saya kan RT-nya.", "Sadar mendadak bahwa dia ikut korban.", pace="slow", pause_before=0.5),
        ],
    }


def _expect(label: str, errors: list[str], tag: str | None) -> None:
    if tag is None:
        assert not errors, f"{label}: expected PASS, got {errors}"
    else:
        assert any(e.startswith(f"[{tag}]") for e in errors), f"{label}: expected [{tag}], got {errors}"


def self_test() -> int:
    d = load_config()
    voices = known_voices()
    pool = ["id_male_doc", "id_male", "id_male_warm", "id_male_casual"]
    run = lambda cfg, **kw: validate(cfg, d, voices=voices, narrator_pool=kw.get("pool", pool))
    base = _baseline()
    _expect("baseline", run(base)[0], None)

    def mut(fn):
        c = copy.deepcopy(base)
        fn(c)
        return c

    controls = [
        ("version", lambda c: c.pop("direction_version"), "VOICE_DIRECTION_VERSION"),
        ("raw voice_settings", lambda c: c["lines"][0].update(voice_settings={"speed": 1.2}), "VOICE_RAW_KNOB"),
        ("raw speed", lambda c: c["lines"][1].update(speed=1.15), "VOICE_RAW_KNOB"),
        ("legacy mood key", lambda c: c["lines"][2].update(mood="excited"), "VOICE_RAW_KNOB"),
        ("unknown key", lambda c: c["lines"][2].update(volume=9), "VOICE_UNKNOWN_KEY"),
        ("unknown top key", lambda c: c.update(story_style="x"), "VOICE_UNKNOWN_KEY"),
        ("unknown emotion", lambda c: c["lines"][3].update(emotion="excitedd"), "VOICE_EMOTION_UNKNOWN"),
        ("energy range", lambda c: c["lines"][3].update(energy=9), "VOICE_ENERGY"),
        ("energy type", lambda c: c["lines"][3].update(energy="high"), "VOICE_ENERGY"),
        ("pace", lambda c: c["lines"][3].update(pace="turbo"), "VOICE_PACE"),
        ("intent missing", lambda c: c["lines"][4].pop("intent"), "VOICE_INTENT"),
        ("intent too short", lambda c: c["lines"][4].update(intent="marah"), "VOICE_INTENT"),
        ("pause range", lambda c: c["lines"][4].update(pause_before=3), "VOICE_PAUSE"),
        ("beat at end", lambda c: c["lines"][4].update(text="Tenang! [beat]"), "VOICE_BEAT"),
        ("beat too long", lambda c: c["lines"][4].update(text="A! [beat 2.5] B!"), "VOICE_BEAT"),
        ("too many beats", lambda c: c["lines"][4].update(text="A [beat] B [beat] C [beat] D"), "VOICE_BEAT"),
        ("speaker key", lambda c: c["lines"][0].update(speaker="narator"), "VOICE_SPEAKER_KEY"),
        ("cast lock", lambda c: c["lines"][4].update(voice="id_male_alt"), "VOICE_CAST_LOCK"),
        ("unknown voice", lambda c: c["lines"][0].update(voice="id_nonexistent"), "VOICE_UNKNOWN_VOICE"),
        ("non-recurring needs voice", lambda c: c["lines"][2].update(speaker="mas_baru"), "VOICE_UNKNOWN_VOICE"),
        ("narrator pool", lambda c: c.update(default_voice="id_female"), "VOICE_NARRATOR_POOL"),
        ("narrator switch", lambda c: c["lines"][1].update(voice="id_male"), "VOICE_NARRATOR_SWITCH"),
        ("gender mismatch (ibu with a male voice)", lambda c: c["lines"][2].update(speaker="bu_baru", voice="id_bapak_tegas"), "VOICE_GENDER_MISMATCH"),
        ("gender mismatch (pak with a female voice)", lambda c: c["lines"][2].update(speaker="pak_baru", voice="id_ibu_gosip"), "VOICE_GENDER_MISMATCH"),
        ("duplicate voice", lambda c: (c["lines"][2].update(speaker="mas_baru", voice="id_male_warm")), "VOICE_CAST_DUP"),  # id_male_warm = pak_rt locked voice (season Rumah Emak)
        ("flat arc (episode)", lambda c: [l.update(emotion="neutral_narration") for l in c["lines"]], "VOICE_FLAT_ARC"),
        ("copy-pasted intent", lambda c: [l.update(intent="Bercerita dengan datar saja.") for l in c["lines"]], "VOICE_INTENT"),
    ]
    for label, fn, tag in controls:
        _expect(label, run(mut(fn))[0], tag)
    # ── v3/v4 (L174): per-line model, stability-only compile, tags ──
    v3 = mut(lambda c: (c["lines"][3].update(model="eleven_v3", text="[laughs] Warga datang membawa kalkulator seperti mau audit. [laughs] Diukur!"),
                        c["lines"][0].update(model="eleven_v3", text="[excited] Gorengan naik lima ratus rupiah. Satu kampung ngamuk!")))
    _expect("v3 tagged lines", run(v3)[0], None)
    _expect("tag on v2 line", run(mut(lambda c: c["lines"][3].update(text="[laughs] Warga datang membawa kalkulator.")))[0], "VOICE_TAG_MODEL")
    _expect("unknown tag", run(mut(lambda c: c["lines"][3].update(model="eleven_v3", text="[teleports] Warga datang.")))[0], "VOICE_TAG_UNKNOWN")
    _expect("unknown model", run(mut(lambda c: c["lines"][3].update(model="eleven_v99")))[0], "VOICE_MODEL")
    _expect("unknown episode model", run(mut(lambda c: c.update(elevenlabs_model="eleven_v99")))[0], "VOICE_MODEL")
    assert not any("VOICE_TAG_COUNT" in x for x in run(v3)[1]), "2 tagged lines must not warn"
    d_low = copy.deepcopy(d)
    d_low["limits"]["max_tagged_lines"] = 1
    assert any("VOICE_TAG_COUNT" in x for x in validate(v3, d_low, voices=voices, narrator_pool=pool)[1]), "2 tagged lines over a limit of 1 must warn [VOICE_TAG_COUNT]"
    cv3 = compile_line({**base["lines"][3], "model": "eleven_v3", "text": "[laughs] x"}, base, d)
    assert cv3["settings"] == {"stability": 0.5} and cv3["model"] == "eleven_v3", cv3
    cv4 = compile_line({**base["lines"][3], "model": "eleven_v4", "text": "[sighs] x"}, base, d)
    assert cv4["settings"] == {"stability": 0.5} and cv4["model"] == "eleven_v4", cv4
    assert compile_line(base["lines"][0], base, d)["settings"].get("speed") is not None and compile_line(base["lines"][0], base, d)["model"] == "eleven_multilingual_v2", "no model field = episode default v2"
    ep3 = copy.deepcopy(base)
    ep3["elevenlabs_model"] = "eleven_v3"
    assert compile_line(base["lines"][1], ep3, d)["model"] == "eleven_v3", "episode model applies to lines without their own"
    assert audio_tags("[laughs] A! [beat 0.4] B. [sighs]") == ["laughs", "sighs"], "beats are not tags"
    assert vocalization_tags("[pause] A. [laughs] B.", d) == ["laughs"], "[pause] is silence, not vocalization"
    # flat narrator but varied characters
    c = mut(lambda c: [l.update(emotion="neutral_narration") for l in c["lines"] if l["speaker"] == "narrator"])
    _expect("flat narrator", run(c)[0], "VOICE_FLAT_ARC")
    # warnings (non-fatal)
    w = run(mut(lambda c: c["lines"][2].update(text="Maaf ya Bu cabai lagi mahal saya juga pusing")))[1]
    assert any("VOICE_EMOTION_TEXT" in x for x in w), "high-arousal without ! ? should warn"
    w = run(mut(lambda c: c["lines"][5].update(text="Padahal otak kita memang begitu!")))[1]
    assert any("VOICE_EMOTION_TEXT" in x for x in w), "low-arousal with ! should warn"
    # pool is optional (no channel known)
    _expect("no pool", validate(mut(lambda c: c.update(default_voice="id_female")), d, voices=voices, narrator_pool=None)[0], None)

    # ── compile: deterministic, monotone, clamped, capped ──
    cl = lambda **kw: compile_line({"text": "x", "speaker": "narrator", "emotion": "neutral_narration", "energy": 3, "pace": "normal", **kw}, base, d)
    assert cl() == cl(), "compile must be deterministic"
    assert cl(pace="slow")["settings"]["speed"] < cl()["settings"]["speed"] < cl(pace="fast")["settings"]["speed"]
    assert cl(energy=1)["settings"]["style"] < cl(energy=3)["settings"]["style"] < cl(energy=5)["settings"]["style"]
    assert cl(energy=1)["settings"]["stability"] > cl(energy=5)["settings"]["stability"]
    for emo in d["emotions"]:
        for en in (1, 5):
            for pace in d["pace_factor"]:
                s = cl(emotion=emo, energy=en, pace=pace)["settings"]
                assert d["limits"]["speed_min"] <= s["speed"] <= d["limits"]["speed_max"], (emo, en, pace, s)
                assert 0.0 <= s["style"] <= 1.0 and d["engine"]["elevenlabs"]["stability_min"] <= s["stability"] <= d["engine"]["elevenlabs"]["stability_max"]
    assert max(cl(emotion=e, energy=5, pace="fast")["settings"]["speed"] for e in d["emotions"]) <= d["limits"]["speed_max"], "speed cap comes from config limits"
    assert cl(emotion="deadpan")["settings"]["speed"] < cl(emotion="excited")["settings"]["speed"], "emotions must differ audibly in tempo"
    assert cl(emotion="deadpan")["pause_before"] > cl(emotion="excited")["pause_before"]
    assert cl(pause_before=0.7)["pause_before"] == 0.7
    assert cl(speaker="pak_rt")["voice_key"] == "id_male_warm", "recurring cast resolves to its locked voice (pak_rt=id_male_warm, season Rumah Emak)"
    d2 = copy.deepcopy(d)
    d2["voice_calibration"]["id_male_doc"]["speed_mult"] = 0.9
    assert compile_line({"text": "x", "speaker": "narrator", "emotion": "neutral_narration", "energy": 3}, base, d2)["settings"]["speed"] < cl()["settings"]["speed"]
    segs = split_beats("Eh, hilang! [beat 0.45] Loh, saya kan RT-nya.", d)
    assert [s["text"] for s in segs] == ["Eh, hilang!", "Loh, saya kan RT-nya."] and segs[0]["gap_after"] == 0.45 and segs[1]["gap_after"] is None
    assert split_beats("A [beat] B", d)[0]["gap_after"] == d["limits"]["beat_default_s"]
    # config coherence
    for k, v in d["legacy_mood_map"].items():
        if k != "_doc":
            emo, en = v
            assert emo in d["emotions"] and 1 <= en <= 5, k
    for k, e in d["emotions"].items():
        assert e["arousal"] in ("low", "mid", "high") and e["legacy_mood"] in d["legacy_mood_map"], k
    for sp, v in d["cast"]["recurring"].items():
        assert v in voices, f"cast.recurring {sp} → unknown voice {v}"
    assert d["cast"]["narrator_default"] in voices
    print(f"[VOICE DIRECTION SELF-TEST PASS] {len(controls) + 3 + 13} negative controls, warnings, compile determinism/monotonicity/clamps/cap, beats, cast lock, config coherence ({len(d['emotions'])} emotions), v3/v4 per-line model + stability-only compile + tag validation.")
    return 0


def main(argv: list[str]) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    if argv[0] == "--brief":
        print(brief(load_config()))
        return 0
    if argv[0] == "--self-test":
        return self_test()
    if argv[0] in ("check", "compile") and len(argv) == 2:
        return cmd_check(argv[1]) if argv[0] == "check" else cmd_compile(argv[1])
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
