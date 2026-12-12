#!/usr/bin/env python3
"""Expressive TTS & Word-Timestamp Engine (Free Edge-TTS Phrase-Sculpted Prosody + ElevenLabs Production Adapter).

Why phrase-sculpted prosody instead of ffmpeg `atempo`:
- Applying `atempo` globally flattens pitch contour and rushes storytelling beats.
- Instead, we split narration into short intonation phrases (`hook`, `narrate`, `amused`, `intense`,
  `soft`, `wonder`, `punchline`, `dialogue`), apply natural per-phrase rate/pitch/speaker directly in
  neural synthesis, insert precise comedic/breath pauses, capture exact WordBoundary timings, and stitch
  into a 48 kHz broadcast-ready `voice.wav` + `words.json`.

Input JSON format (`lines.json`):
{
  "lang": "id",                 // "id" or "en"
  "default_voice": "id_male",   // preset key or full voice name
  "lines": [
    {
      "text": "Tiap sore dia mancing di got depan rumah Pak RT.",
      "mood": "hook",
      "pause": 0.14,
      "speaker": "narrator"
    },
    {
      "text": "Mas, itu got, bukan empang!",
      "mood": "dialogue",
      "voice": "id_male_alt",
      "pause": 0.22,
      "speaker": "pak_rt"
    }
  ]
}
"""
import argparse
import asyncio
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
import urllib.parse
import urllib.request
import wave
import numpy as np

SR = 48000

# Audio tags (ElevenLabs v3/v4 stage directions, e.g. [laughs], [sighs]) — written as [tag] tokens inside a
# line's text and sent verbatim to the API. They come back inside the character alignment and MUST be filtered
# out before words.json, or subtitles/lip-sync would show "[laughs]". [beat ...] is an inline pause handled
# by the v2 compiler (never sent to the engine), so it is excluded here too.
AUDIO_TAG_RE = re.compile(r"\[(?!beat(?:\s+[0-9]*\.?[0-9]+)?\])[^\]\[]+\]")


def filter_alignment_tags(aln: dict) -> dict:
    """Drop [...] audio-tag characters from an ElevenLabs alignment dict, keeping everything else (including
    the tag's own timestamps) out of the word stream. Durations are untouched: the tag's audio (a laugh, a
    sigh) stays in the waveform; only its characters leave the alignment. No-op when the line has no tags."""
    chars = aln.get("characters", [])
    starts = aln.get("character_start_times_seconds", [])
    ends = aln.get("character_end_times_seconds", [])
    if not chars or len(chars) != len(starts) or len(chars) != len(ends):
        return aln
    drop = [False] * len(chars)
    for m in AUDIO_TAG_RE.finditer("".join(chars)):
        for i in range(m.start(), m.end()):
            drop[i] = True
    if not any(drop):
        return aln
    keep = [i for i, d in enumerate(drop) if not d]
    return {
        "characters": [chars[i] for i in keep],
        "character_start_times_seconds": [starts[i] for i in keep],
        "character_end_times_seconds": [ends[i] for i in keep],
    }


def tag_model_stability(model_id: str) -> float:
    """Stability a v3/v4 line is sent with (config/voice_direction.json tag_models; 0.5 fallback)."""
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import voice_direction as _vd

        return float(_vd.load_config()["engine"]["elevenlabs"]["tag_models"][model_id]["stability"])
    except Exception:
        return 0.5


def load_local_dotenv() -> None:
    """Silently loads key=value pairs from gitignored project `.env` into os.environ (overrides stale OS env locally; CI uses os.environ when no `.env` exists)."""
    candidates = [
        pathlib.Path.cwd() / ".env",
        pathlib.Path(__file__).resolve().parent.parent / ".env",
    ]
    for env_path in candidates:
        if not env_path.is_file():
            continue
        for raw in env_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and v:
                os.environ[k] = v
        break


VOICE_PRESETS = {
    # Bahasa Indonesia (Edge TTS native bases + tuned weights)
    "id_male": "id-ID-ArdiNeural",
    "id_female": "id-ID-GadisNeural",
    "id_male_alt": "id-ID-ArdiNeural",
    "id_female_alt": "id-ID-GadisNeural",
    # English
    "en_male": "en-US-AndrewMultilingualNeural",
    "en_male_deep": "en-US-BrianMultilingualNeural",
    "en_male_energetic": "en-US-GuyNeural",
    "en_female": "en-US-AvaMultilingualNeural",
    "en_female_bright": "en-US-AriaNeural",
}

# Verified ElevenLabs production voice personas with Character Archetype Metadata (v3.0 Casting Matrix).
# Public voice IDs only; API key lives strictly in gitignored `.env`.
ELEVENLABS_VOICES = {
    # Bahasa Indonesia — Storytellers & Character Archetypes (age x gender x energy)
    "id_male": {"id": "R86jddkroI9bJwXFfjsr", "name": "Saos cocol - Expressive Storyteller", "gender": "male", "age": "young", "energy": "expressive", "roles": ["narrator", "hook"]},
    "id_male_doc": {"id": "W8aRyPTvOnlcvcu0uYX3", "name": "DQ - Documenter", "gender": "male", "age": "young", "energy": "confident", "roles": ["narrator", "doc"]},
    "id_male_smooth": {"id": "HmwgE8AfbDbaZpgAi4Bn", "name": "Den - Expressive & Clear", "gender": "male", "age": "young", "energy": "energetic", "roles": ["narrator", "youth"]},
    "id_male_alt": {"id": "gQQvBatMocMgEreeSqHb", "name": "Baron - Calm & Mature", "gender": "male", "age": "middle_aged", "energy": "calm", "roles": ["calm_adult"]},
    "id_male_casual": {"id": "Bwqn6cc0SdnxwdEP80mf", "name": "Lucky Adrian - Casual Storyteller", "gender": "male", "age": "middle_aged", "energy": "expressive", "roles": ["narrator", "casual_adult"]},
    "id_male_warm": {"id": "uzkxbhFCx9Ni2LANf1zB", "name": "Fikri - Warm & Steady Storyteller", "gender": "male", "age": "middle_aged", "energy": "calm", "roles": ["narrator", "calm_adult"]},
    "id_male_young": {"id": "c2RkS6PiHQTOV2e57rF5", "name": "Raihan - College Student", "gender": "male", "age": "young", "energy": "casual", "roles": ["student", "youth"]},
    "id_male_energetic": {"id": "fHqaEXjP4DmuroXR1CwH", "name": "Misskiners - Gen-Z Chill", "gender": "male", "age": "young", "energy": "casual", "roles": ["youth"]},
    "id_female": {"id": "52LXmmR0nGnIcDs1TL3f", "name": "Anjani - Calm Young Female", "gender": "female", "age": "young", "energy": "calm", "roles": ["young_female", "narrator_female"]},
    "id_female_alt": {"id": "XfCZjUv5sDvo6hkmjV6d", "name": "Dhawa - Soft Cinematic Female", "gender": "female", "age": "young", "energy": "calm", "roles": ["soft_female"]},
    # v3.0 Authentic Indonesian Kampung Character Voices (Shared Library -> Added to Account)
    "id_ibu_sepuh": {"id": "37ZTcFBU288KqDf2Y681", "name": "Mama Mini - Warm Husky Mother", "gender": "female", "age": "old", "energy": "expressive", "roles": ["ibu_warung", "emak", "elder_female"]},
    "id_ibu_gosip": {"id": "GUayVlRERCW3lAyesWtW", "name": "Arirang - Playful & Bubbly", "gender": "female", "age": "middle_aged", "energy": "energetic", "roles": ["ibu_gosip", "ibu_warung", "excited_female"]},
    # Season C "Anak yang Difitnah" — Bu Ratna (bendahara pengajian, 40-50an): hangat-dermawan di depan umum, tajam saat menuduh. Audisi 2026-12-11 (v3, stability 0.5): menang atas Arirang/Mama Mini/Dewi — kontras emosi tuduhan vs lembut paling besar (F0-std 64.5 Hz, lift loudness jelas, pacing paling deliberate). Suara shared "Ratna - Striking and Assured", sudah di-add ke akun.
    "id_female_ratna": {"id": "ByhtTqAIWVBpr3VOqHjx", "name": "Ratna - Striking and Assured", "gender": "female", "age": "middle_aged", "energy": "expressive", "roles": ["bu_ratna", "ibu_pengajian", "authority_female"]},
    # Season "Rumah Emak Dijual Kakakku" — casting BARU audisi 2026-12-12 (v3, stability 0.5, sample di ~/workspace/viral-kampung/casting-rumah-emak/). Laras 29: Selva adult warm/soft/clear, pace tercepat kandidat muda (24 kata/11,36 dtk=2,11 wps, F0med 262 Hz) vs Naya/Citra/Dewi30 ~1,8 wps; runner-up Siti (aksen Jawa halus, 1,96 wps). Emak Sumi 74: Ningsih warm-witty raspy-deep (16 kata/8,08 dtk=1,98 wps, F0med 193 Hz, F0-std 59) — ceplas-ceplos, kontras jelas dari Laras; Tuminah ditolak (1,09 wps, terlalu lambat), Mama Mini F0med 286 Hz terdengar lebih muda. Nadia 15: Aita youthful expressive (18 kata/7,52 dtk=2,39 wps, F0med 271 Hz, F0-std 59,5) vs Kira 2,12/Cahaya 1,77 wps. Bibi: Dewi confident-crisp middle_aged (sudah di akun), beda dari Bu Wati id_ibu_gosip. Semua shared voice sudah di-add ke akun ElevenLabs. JANGAN pakai id_female_ratna/id_ibu_gosip untuk Laras/Emak/Nadia (VOICE_CAST_DUP).
    "id_female_laras": {"id": "mbdh5HInFmsjrJvieKX4", "name": "Selva - Calm, Warm & Clear", "gender": "female", "age": "young", "energy": "calm", "roles": ["laras", "young_female", "penjahit"]},
    "id_female_emak": {"id": "bJDJ2culDF5curzpPboT", "name": "Ningsih - Warm and Witty", "gender": "female", "age": "old", "energy": "expressive", "roles": ["emak_sumi", "elder_female", "nenek"]},
    "id_female_nadia": {"id": "ffTJE9l3Kt2ipEM32UOc", "name": "Aita - Youthful, Expressive and Friendly", "gender": "female", "age": "young", "energy": "energetic", "roles": ["nadia", "teen_female", "remaja"]},
    "id_female_bibi": {"id": "CSlPPC9GZWa8lANCoCbz", "name": "Dewi - Confident and Crisp", "gender": "female", "age": "middle_aged", "energy": "confident", "roles": ["bibi", "authority_female", "keluarga_besar"]},
    "id_bapak_tegas": {"id": "sxYRUJ3RFLJ2dEsIEqsa", "name": "Tigor - Deep Masculine Crisp", "gender": "male", "age": "middle_aged", "energy": "stern", "roles": ["pak_rt", "angry_male", "authority"]},
    "id_bapak_jawa": {"id": "4hS23Muwz8lyRmm6e832", "name": "Alul - Warm Javanese Bapak", "gender": "male", "age": "middle_aged", "energy": "warm", "roles": ["bapak_kampung", "elder_chill", "warga"]},
    "id_sesepuh_jawa": {"id": "dgTSn4AlkvZkqa3gYPpC", "name": "Dk Tirta - Deep Javanese Elder", "gender": "male", "age": "old", "energy": "warm", "roles": ["sesepuh", "bapak_kampung", "wise_elder"]},
    "id_pemuda_enerjik": {"id": "iFV5nnQxbIfbR6ypzV7J", "name": "Ryan - Spirited Energetic Youth", "gender": "male", "age": "young", "energy": "energetic", "roles": ["pemuda", "shock_youth", "racer"]},
    "id_warga_heboh": {"id": "iosIJW5fLfXgUX0A76C9", "name": "Arsal - Fast & Excited Villager", "gender": "male", "age": "middle_aged", "energy": "energetic", "roles": ["warga_heboh", "gossip_male", "narrator_fast"]},
    # English — professional personas
    "en_male": {"id": "c6SfcYrb2t09NHXiT80T", "name": "Jarnathan - Confident and Versatile", "gender": "male", "age": "middle_aged", "energy": "expressive", "roles": ["narrator"]},
    "en_male_alt": {"id": "l3OCvamakRoSUNIIz75n", "name": "Brad - Warm, Trusted Storyteller", "gender": "male", "age": "middle_aged", "energy": "warm", "roles": ["narrator", "elder"]},
    "en_male_narrator": {"id": "Exv6tD1bSqqEOJlb8Ez7", "name": "Ben Chamsou - Narrator & Storyteller", "gender": "male", "age": "middle_aged", "energy": "calm", "roles": ["narrator"]},
    "en_female": {"id": "DODLEQrClDo8wCz460ld", "name": "Lauren B - Friendly & Comforting", "gender": "female", "age": "middle_aged", "energy": "warm", "roles": ["female"]},
    "en_female_alt": {"id": "r1KmysJdVYZjJCm4mL3b", "name": "Jessica - Playful, Bright, Warm", "gender": "female", "age": "young", "energy": "energetic", "roles": ["energetic_female"]},
}

ELEVENLABS_MOOD_SETTINGS = {
    "hook": {"stability": 0.36, "similarity_boost": 0.78, "style": 0.44, "speed": 1.14, "use_speaker_boost": True},
    "narrate": {"stability": 0.46, "similarity_boost": 0.78, "style": 0.28, "speed": 1.12, "use_speaker_boost": True},
    "amused": {"stability": 0.34, "similarity_boost": 0.78, "style": 0.48, "speed": 1.14, "use_speaker_boost": True},
    "intense": {"stability": 0.30, "similarity_boost": 0.80, "style": 0.56, "speed": 1.16, "use_speaker_boost": True},
    "soft": {"stability": 0.54, "similarity_boost": 0.76, "style": 0.20, "speed": 1.05, "use_speaker_boost": True},
    "wonder": {"stability": 0.42, "similarity_boost": 0.78, "style": 0.36, "speed": 1.10, "use_speaker_boost": True},
    "punchline": {"stability": 0.34, "similarity_boost": 0.80, "style": 0.50, "speed": 1.13, "use_speaker_boost": True},
    "dialogue": {"stability": 0.34, "similarity_boost": 0.80, "style": 0.48, "speed": 1.11, "use_speaker_boost": True},
    "dialogue_deep": {"stability": 0.40, "similarity_boost": 0.80, "style": 0.42, "speed": 1.08, "use_speaker_boost": True},
    # v3.0 Expressive Character Acting Presets (high emotional range, age-matched speed!)
    "angry": {"stability": 0.25, "similarity_boost": 0.82, "style": 0.72, "speed": 1.11, "use_speaker_boost": True},
    "gossip": {"stability": 0.27, "similarity_boost": 0.80, "style": 0.68, "speed": 1.15, "use_speaker_boost": True},
    "shock": {"stability": 0.26, "similarity_boost": 0.80, "style": 0.65, "speed": 1.14, "use_speaker_boost": True},
    "elder_chill": {"stability": 0.44, "similarity_boost": 0.80, "style": 0.36, "speed": 1.03, "use_speaker_boost": True},
    "whisper_conspire": {"stability": 0.48, "similarity_boost": 0.78, "style": 0.34, "speed": 1.04, "use_speaker_boost": True},
}

_HIGH_ENERGY_MOODS = {"angry", "gossip", "shock", "intense"}
_SHARED_SYNC_TARGETS = {
    "37ZTcFBU288KqDf2Y681": "Mama Mini (Ibu Kampung)",
    "GUayVlRERCW3lAyesWtW": "Arirang (Ibu Gosip)",
    "sxYRUJ3RFLJ2dEsIEqsa": "Tigor (Pak RT Tegas)",
    "4hS23Muwz8lyRmm6e832": "Alul (Bapak Jawa Santai)",
    "dgTSn4AlkvZkqa3gYPpC": "Dk Tirta (Sesepuh Jawa)",
    "iFV5nnQxbIfbR6ypzV7J": "Ryan (Pemuda Enerjik)",
    "iosIJW5fLfXgUX0A76C9": "Arsal (Warga Heboh)",
}

# Story-genre baseline offsets so every story doesn't use the exact same cadence
STORY_STYLES = {
    "casual_story": {"rate_delta": 0, "pitch_delta": 0, "pause_scale": 1.0},
    "village_gossip": {"rate_delta": 2, "pitch_delta": 2, "pause_scale": 0.9},
    "documentary": {"rate_delta": -3, "pitch_delta": -1, "pause_scale": 1.05},
    "mystery": {"rate_delta": -5, "pitch_delta": -3, "pause_scale": 1.2},
    "chaotic_comedy": {"rate_delta": 4, "pitch_delta": 3, "pause_scale": 0.85},
}

# Brisk, conversational short-form prosody with natural breathing/comedic pauses (targets LRA 3.2-5.0 LU)
MOOD_PROSODY = {
    "hook": {"rate": "+15%", "pitch": "+3Hz", "pause": 0.24},
    "narrate": {"rate": "+13%", "pitch": "+0Hz", "pause": 0.14},
    "amused": {"rate": "+15%", "pitch": "+4Hz", "pause": 0.18},
    "intense": {"rate": "+19%", "pitch": "+2Hz", "pause": 0.10},
    "soft": {"rate": "+5%", "pitch": "-3Hz", "pause": 0.28},
    "wonder": {"rate": "+10%", "pitch": "+4Hz", "pause": 0.26},
    "punchline": {"rate": "+11%", "pitch": "-2Hz", "pause": 0.36},
    "dialogue": {"rate": "+14%", "pitch": "+3Hz", "pause": 0.22},
    "dialogue_deep": {"rate": "+8%", "pitch": "-5Hz", "pause": 0.24},
}

# Clean broadcast master chain (removes <250Hz TTS mud, lifts 2.8kHz presence + 5.8kHz air, preserves dynamics)
MASTER_VOCAL_AF_EDGE = (
    "highpass=f=120,"
    "equalizer=f=185:t=q:w=1.1:g=-5.5,"
    "equalizer=f=2800:t=q:w=1.1:g=4.2,"
    "equalizer=f=5800:t=q:w=1.3:g=2.4,"
    "acompressor=threshold=-16dB:ratio=1.7:attack=12:release=150:makeup=1.0,"
    "loudnorm=I=-14.6:TP=-1.5:LRA=8"
)
MASTER_VOCAL_AF_EL = (
    "highpass=f=100,"
    "equalizer=f=190:t=q:w=1.2:g=-3.0,"
    "equalizer=f=2900:t=q:w=1.2:g=2.6,"
    "equalizer=f=6000:t=q:w=1.4:g=1.4,"
    "acompressor=threshold=-16dB:ratio=1.6:attack=12:release=150:makeup=1.0,"
    "loudnorm=I=-14.6:TP=-1.5:LRA=8"
)

# Vocal weight / formant chains (duration-preserving via rubberband) to separate characters cleanly without bass mud
WEIGHT_FILTERS = {
    "neutral": "",
    "warm": "highpass=f=95,equalizer=f=210:t=q:w=1.2:g=-1.5,equalizer=f=2800:t=q:w=1.2:g=1.8",
    "bright_youth": "rubberband=pitch=1.15:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=220:t=q:w=1.2:g=-3.0,equalizer=f=3200:t=q:w=1.2:g=2.6",
    "heavy": "rubberband=pitch=0.84:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=180:t=q:w=1.2:g=-1.5,equalizer=f=2400:t=q:w=1.2:g=2.0",
    "gruff": "rubberband=pitch=0.79:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=170:t=q:w=1.1:g=-1.0,equalizer=f=2500:t=q:w=1.1:g=2.8",
    "elder_gravel": "rubberband=pitch=0.89:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=240:t=q:w=1.2:g=1.8,equalizer=f=1900:t=q:w=1.1:g=-1.5,equalizer=f=3400:t=q:w=1.3:g=2.2",
    "light": "rubberband=pitch=1.12:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=220:t=q:w=1.2:g=-3.0,equalizer=f=3200:t=q:w=1.2:g=2.4",
    "cross_male": "rubberband=pitch=0.72:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=180:t=q:w=1.1:g=-1.0,equalizer=f=2400:t=q:w=1.2:g=2.2",
    "cross_female": "rubberband=pitch=1.34:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=200:t=q:w=1.1:g=-4.5,equalizer=f=3100:t=q:w=1.3:g=2.8",
}

_DISTINCT_SPEAKER_WEIGHTS = ("heavy", "bright_youth", "gruff", "light")


def decode_audio_to_f64(path: str, sr: int = SR, audio_filter: str = "") -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", path]
    if audio_filter:
        cmd += ["-af", audio_filter]
    cmd += ["-ac", "1", "-ar", str(sr), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def synth_breath_inhale(dur: float = 0.11, level: float = 0.022, seed: int = 1) -> np.ndarray:
    """Subtle organic soft inhale to bridge major dramatic phrases without dead digital gaps."""
    r = np.random.default_rng(seed)
    n = max(1, int(round(dur * SR)))
    t = np.linspace(0.0, 1.0, n)
    env = np.sin(np.pi * t) ** 1.6
    w = r.normal(0.0, 1.0, n)
    tmp_in = w.astype(np.float32).tobytes()
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "bandpass=f=1350:width_type=h:w=900", "-f", "f32le", "-"]
    filt = np.frombuffer(subprocess.run(cmd, input=tmp_in, capture_output=True, check=True).stdout, dtype=np.float32).astype(np.float64)
    if len(filt) != n:
        filt = np.resize(filt, n)
    pk = max(1e-6, float(np.max(np.abs(filt))))
    return (filt / pk) * env * level


def trim_edge_silence(y: np.ndarray, thresh: float = 0.008, pad_ms: int = 18) -> np.ndarray:
    if len(y) == 0:
        return y
    idx = np.where(np.abs(y) > thresh)[0]
    if len(idx) == 0:
        return y
    pad = int(SR * pad_ms / 1000)
    a = max(0, int(idx[0]) - pad)
    b = min(len(y), int(idx[-1]) + pad)
    return y[a:b]


def _shift_rate(rate_str: str, delta: int) -> str:
    if not delta:
        return rate_str
    m = int(rate_str.replace("%", "").replace("+", ""))
    val = max(-30, min(40, m + delta))
    return f"{val:+d}%"


def _shift_pitch(pitch_str: str, delta: int) -> str:
    if not delta:
        return pitch_str
    m = int(pitch_str.replace("Hz", "").replace("+", ""))
    val = max(-25, min(25, m + delta))
    return f"{val:+d}Hz"


def resolve_voice(spec: dict, default_key: str, lang: str, story_style: str = "casual_story") -> tuple[str, dict]:
    mood_name = spec.get("mood", "narrate")
    pros = dict(MOOD_PROSODY.get(mood_name, MOOD_PROSODY["narrate"]))
    st_cfg = STORY_STYLES.get(story_style, STORY_STYLES["casual_story"])
    v_key = spec.get("voice") or default_key or ("id_male" if lang == "id" else "en_male")
    voice = VOICE_PRESETS.get(v_key, v_key)
    weight = spec.get("weight")
    if not weight:
        if v_key == "id_male_alt":
            weight = "heavy"
        elif v_key == "id_female_alt":
            weight = "light"
        elif spec.get("speaker", "narrator") not in ("narrator", "narator") and mood_name in ("dialogue", "dialogue_deep"):
            weight = "heavy" if mood_name == "dialogue_deep" else "light"
        else:
            weight = "warm"
    pros["weight"] = weight
    pros["rate"] = _shift_rate(pros["rate"], st_cfg["rate_delta"])
    pros["pitch"] = _shift_pitch(pros["pitch"], st_cfg["pitch_delta"])
    pros["pause"] = round(float(pros["pause"]) * st_cfg["pause_scale"], 3)
    if v_key == "id_male_alt" and "pitch" not in spec:
        pros["pitch"] = "-5Hz"
    if v_key == "id_female_alt" and "pitch" not in spec:
        pros["pitch"] = "+5Hz"
    if "rate" in spec:
        pros["rate"] = spec["rate"]
    if "pitch" in spec:
        pros["pitch"] = spec["pitch"]
    return voice, pros


async def _stream_edge_once(text: str, voice: str, rate: str, pitch: str, tmp_mp3: str):
    import edge_tts

    comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    words = []
    with open(tmp_mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"] / 10_000_000.0
                d = chunk["duration"] / 10_000_000.0
                words.append({"word": chunk["text"], "s": s, "e": s + max(0.05, d)})
    return words


async def synth_edge_line(text: str, voice: str, rate: str, pitch: str, tmp_mp3: str):
    last_err = None
    for attempt in range(4):
        clean_text = text if attempt < 2 else text.replace("...", ",")
        try:
            words = await asyncio.wait_for(_stream_edge_once(clean_text, voice, rate, pitch, tmp_mp3), timeout=18.0)
            if os.path.getsize(tmp_mp3) > 0:
                return words
        except Exception as exc:
            last_err = exc
        await asyncio.sleep(0.8 * (attempt + 1))
    raise RuntimeError(f"Edge TTS failed after retries for {text!r}: {last_err}")


def fallback_word_timings(text: str, dur: float) -> list[dict]:
    toks = [t for t in text.strip().split() if t]
    if not toks:
        return []
    weights = [max(2, len(t.strip(".,!?;:—…"))) for t in toks]
    tot = sum(weights)
    cur = 0.0
    out = []
    for tok, w in zip(toks, weights):
        d = dur * (w / tot)
        out.append({"word": tok, "s": round(cur, 4), "e": round(cur + d, 4)})
        cur += d
    return out


def ensure_speaker_timbre_diversity(cfg: dict) -> dict[str, str]:
    """Guarantees distinct speaking characters never share identical Edge voice + weight timbre."""
    lang = cfg.get("lang", "id")
    default_v = cfg.get("default_voice", "id_male" if lang == "id" else "en_male")
    story_style = cfg.get("story_style", "casual_story")
    used_profiles: dict[tuple[str, str], str] = {}
    auto_weights: dict[str, str] = {}
    rot_idx = 0
    for line in cfg.get("lines", []):
        sp = str(line.get("speaker", "narrator")).strip().lower()
        voice, pros = resolve_voice(line, default_v, lang, story_style=story_style)
        key = (voice, pros["weight"])
        if sp in auto_weights:
            continue
        if key in used_profiles and used_profiles[key] != sp:
            # Collision: assign a distinct formant-shifted character weight automatically
            for _ in range(len(_DISTINCT_SPEAKER_WEIGHTS)):
                cand = _DISTINCT_SPEAKER_WEIGHTS[rot_idx % len(_DISTINCT_SPEAKER_WEIGHTS)]
                rot_idx += 1
                if (voice, cand) not in used_profiles:
                    auto_weights[sp] = cand
                    used_profiles[(voice, cand)] = sp
                    print(
                        f"  [VOICE_DIVERSITY] Speaker '{sp}' collided with '{used_profiles[key]}' on {voice}/{pros['weight']} -> auto-shifted to weight='{cand}'",
                        flush=True,
                    )
                    break
        else:
            used_profiles[key] = sp
    return auto_weights


async def run_edge(cfg: dict, out_wav: str, out_words: str):
    lang = cfg.get("lang", "id")
    default_v = cfg.get("default_voice", "id_male" if lang == "id" else "en_male")
    story_style = cfg.get("story_style", "casual_story")
    lines = cfg["lines"]
    auto_weights = ensure_speaker_timbre_diversity(cfg)

    stems = []
    all_words = []
    t_cursor = 0.0

    with tempfile.TemporaryDirectory() as tmp:
        for idx, line in enumerate(lines):
            text = line["text"].strip()
            if not text:
                continue
            sp_key = str(line.get("speaker", "narrator")).strip().lower()
            line_eff = dict(line)
            if sp_key in auto_weights and "weight" not in line_eff:
                line_eff["weight"] = auto_weights[sp_key]
            voice, pros = resolve_voice(line_eff, default_v, lang, story_style=story_style)
            mp3_path = os.path.join(tmp, f"line_{idx:03d}.mp3")
            print(f"  [TTS {idx+1}/{len(lines)}] {voice} ({line.get('mood','narrate')}/{pros['weight']}): {text[:42]}...", flush=True)
            w_raw = await synth_edge_line(text, voice, pros["rate"], pros["pitch"], mp3_path)
            flt = WEIGHT_FILTERS.get(pros["weight"], "")
            y_full = decode_audio_to_f64(mp3_path, SR, audio_filter=flt)

            # Find leading/trailing speech tightly so there is zero robotic lag between lines
            idx_nz = np.where(np.abs(y_full) > 0.012)[0]
            pad = int(SR * 0.010)
            trim_a = max(0, int(idx_nz[0]) - pad) if len(idx_nz) else 0
            trim_b = min(len(y_full), int(idx_nz[-1]) + pad) if len(idx_nz) else len(y_full)
            y = y_full[trim_a:trim_b]
            trim_off_s = trim_a / SR
            line_dur = len(y) / SR

            if not w_raw:
                w_raw = fallback_word_timings(text, line_dur)
                trim_off_s = 0.0

            speaker = line.get("speaker", "narrator")
            vfx = line.get("voice_fx")
            for w in w_raw:
                ws = max(0.0, w["s"] - trim_off_s)
                we = max(ws + 0.04, w["e"] - trim_off_s)
                rec = {
                    "word": w["word"],
                    "s": round(t_cursor + min(ws, line_dur), 4),
                    "e": round(t_cursor + min(we, line_dur), 4),
                    "speaker": speaker,
                    "mood": line.get("mood", "narrate"),
                }
                if vfx:
                    rec["voice_fx"] = str(vfx)
                all_words.append(rec)

            pause = float(line.get("pause", pros["pause"]))
            stems.append(y)
            if pause > 0:
                gap_samples = int(round(pause * SR))
                gap = np.zeros(gap_samples, dtype=np.float64)
                if line.get("breath") or (pause >= 0.13 and idx < len(lines) - 1):
                    br = synth_breath_inhale(min(0.11, pause * 0.8), seed=idx + 17)
                    offset = max(0, gap_samples - len(br) - int(0.015 * SR))
                    gap[offset: offset + len(br)] += br[: max(0, gap_samples - offset)]
                stems.append(gap)
            t_cursor += line_dur + pause

    full = np.concatenate(stems) if stems else np.zeros(SR, dtype=np.float64)
    # Write intermediate mono then warm-master to stereo 48kHz (HPF 85Hz, de-harsh 4.8kHz, warm presence, compression)
    raw_wav = out_wav + ".raw.wav"
    peak = max(1e-6, float(np.max(np.abs(full))))
    pcm = np.clip(full / peak * 0.9, -1.0, 1.0)
    with wave.open(raw_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((pcm * 32767.0).astype("<i2").tobytes())

    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", raw_wav,
        "-af", MASTER_VOCAL_AF_EDGE,
        "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s24le", out_wav,
    ], check=True)
    os.remove(raw_wav)

    with open(out_words, "w", encoding="utf-8") as f:
        json.dump(all_words, f, ensure_ascii=False, indent=2)

    print(f"TTS (edge) -> {out_wav} ({len(full)/SR:.2f}s), {len(all_words)} words -> {out_words}")


def _el_fetch_line(
    text: str,
    voice_id: str,
    model_id: str,
    api_key: str,
    mood: str = "narrate",
    output_format: str = "mp3_44100_128",
    override_settings: dict | None = None,
    stability_only: bool = False,
) -> dict:
    qs = urllib.parse.urlencode({"output_format": output_format})
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps?{qs}"
    if stability_only:
        # v3/v4 honour ONLY stability (speed/style/similarity_boost/use_speaker_boost are ignored by the
        # model), so they are not sent at all — only stability reaches the API.
        settings = {"stability": (override_settings or {}).get("stability", 0.5)}
    else:
        settings = dict(ELEVENLABS_MOOD_SETTINGS.get(mood, ELEVENLABS_MOOD_SETTINGS["narrate"]))
        if override_settings:
            settings.update(override_settings)
    payload = json.dumps({
        "text": text,
        "model_id": model_id,
        "voice_settings": settings,
    }).encode("utf-8")
    req = urllib.request.Request(url, data=payload, method="POST", headers={
        "xi-api-key": api_key,
        "Content-Type": "application/json",
        # urllib's default User-Agent gets the connection cut mid-body by the
        # API edge (RemoteDisconnected / IncompleteRead); a real UA header
        # returns 200. Verified 2026-12-06 on harbolnas-duabelas-duabelas.
        "User-Agent": "remotion-shorts-tts/1.0",
        "Accept": "application/json",
    })
    last_err: Exception | None = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as exc:
            last_err = exc
            if attempt < 2:
                print(f"    [EL RETRY {attempt+1}/2] transient error ({exc}), retrying...", flush=True)
    # urllib via the sandbox egress proxy truncates large audio responses
    # (IncompleteRead / RemoteDisconnected); curl completes the same request
    # reliably. Fall back to curl once per line. The API key is passed via
    # curl --config on stdin (never argv / never logged).
    try:
        return _el_fetch_curl(url, payload, api_key)
    except Exception as exc:
        raise last_err if last_err else exc


def _el_fetch_curl(url: str, payload: bytes, api_key: str) -> dict:
    """One-shot ElevenLabs fetch via curl (fallback when urllib is truncated)."""
    cfg = (
        f'header = "xi-api-key: {api_key}"\n'
        'header = "Content-Type: application/json"\n'
        'header = "User-Agent: remotion-shorts-tts/1.0"\n'
        'header = "Accept: application/json"\n'
    )
    with tempfile.NamedTemporaryFile("wb", suffix=".json", delete=False) as f:
        f.write(payload)
        data_path = f.name
    try:
        proc = subprocess.run(
            ["curl", "-sS", "-K", "-", "--max-time", "60", "-X", "POST", url,
             "-d", f"@{data_path}", "-w", "\n%{http_code}"],
            input=cfg.encode("utf-8"), capture_output=True, timeout=75,
        )
        out = proc.stdout.decode("utf-8", errors="replace")
        body, _, code = out.rpartition("\n")
        if proc.returncode != 0 or code.strip() != "200":
            raise RuntimeError(
                f"ElevenLabs curl fallback failed (HTTP {code.strip() or '?'}"
                f", curl rc={proc.returncode}): {proc.stderr.decode('utf-8', errors='replace')[:200]}"
            )
        return json.loads(body)
    finally:
        os.unlink(data_path)


def _resolve_elevenlabs_voice_id(line: dict, cfg: dict, lang: str) -> str:
    speaker = str(line.get("speaker", "narrator"))
    default_key = cfg.get("default_voice", "id_male" if lang == "id" else "en_male")
    v_key = str(line.get("voice") or default_key)
    voice_map = cfg.get("elevenlabs_voices", {})
    default_vid = cfg.get("elevenlabs_voice_id") or os.environ.get("ELEVENLABS_VOICE_ID", "")

    cand = (
        line.get("elevenlabs_voice_id")
        or voice_map.get(speaker)
        or voice_map.get(v_key)
        or (ELEVENLABS_VOICES.get(v_key) or {}).get("id")
        or default_vid
        or (ELEVENLABS_VOICES.get(default_key) or {}).get("id")
        or ELEVENLABS_VOICES["id_male" if lang == "id" else "en_male"]["id"]
    )
    if cand in ELEVENLABS_VOICES:
        return ELEVENLABS_VOICES[cand]["id"]
    return str(cand)


def run_elevenlabs(cfg: dict, out_wav: str, out_words: str):
    import base64

    load_local_dotenv()
    api_key = os.environ.get("ELEVENLABS_API_KEY")
    if not api_key:
        raise RuntimeError(
            "ELEVENLABS_API_KEY is required for --engine elevenlabs (set in gitignored .env or environment)"
        )

    lang = cfg.get("lang", "id")
    model_id = cfg.get("elevenlabs_model", "eleven_multilingual_v2")
    output_format = cfg.get("elevenlabs_output_format", "mp3_44100_128")
    story_style = cfg.get("story_style", "casual_story")
    lines = cfg["lines"]

    stems = []
    all_words = []
    t_cursor = 0.0

    with tempfile.TemporaryDirectory() as tmp:
        for idx, line in enumerate(lines):
            text = line["text"].strip()
            if not text:
                continue
            speaker = line.get("speaker", "narrator")
            mood = line.get("mood", "narrate")
            vid = _resolve_elevenlabs_voice_id(line, cfg, lang)
            if not vid:
                raise RuntimeError(f"No ElevenLabs voice ID mapped for speaker={speaker!r}")

            _, pros = resolve_voice(line, cfg.get("default_voice", ""), lang, story_style=story_style)
            # Per-line model (v3/v4 for tagged lines; episode default otherwise). A tag-model line is sent
            # stability-only — the v2 mood knobs (speed/style/similarity) are ignored by v3/v4, so they are
            # not sent at all. Legacy lines without a model field behave exactly as before.
            line_model = str(line.get("model") or model_id)
            is_tag_model = line_model in ("eleven_v3", "eleven_v4")
            line_override = {"stability": tag_model_stability(line_model)} if is_tag_model else line.get("voice_settings")
            print(f"  [EL {idx+1}/{len(lines)}] {speaker} ({vid[:8]}.../{mood}/{line_model}): {text[:44]}...", flush=True)
            data = _el_fetch_line(
                text,
                vid,
                line_model,
                api_key,
                mood=mood,
                output_format=output_format,
                override_settings=line_override,
                stability_only=is_tag_model,
            )
            audio_bytes = base64.b64decode(data["audio_base64"])
            ext = "mp3" if output_format.startswith("mp3") else "pcm"
            raw_file = os.path.join(tmp, f"el_{idx:03d}.{ext}")
            with open(raw_file, "wb") as f:
                f.write(audio_bytes)

            # Only apply rubberband weight filter if explicitly requested in line (preserve authentic ElevenLabs timbres)
            explicit_weight = line.get("weight")
            flt = WEIGHT_FILTERS.get(explicit_weight, "") if explicit_weight else ""
            if ext == "mp3":
                y_full = decode_audio_to_f64(raw_file, SR, audio_filter=flt)
            else:
                tmp_wav = os.path.join(tmp, f"el_{idx:03d}.wav")
                subprocess.run([
                    "ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", raw_file,
                    "-ar", str(SR), tmp_wav,
                ], check=True)
                y_full = decode_audio_to_f64(tmp_wav, SR, audio_filter=flt)
            idx_nz = np.where(np.abs(y_full) > 0.01)[0]
            pad = int(SR * 0.012)
            trim_a = max(0, int(idx_nz[0]) - pad) if len(idx_nz) else 0
            trim_b = min(len(y_full), int(idx_nz[-1]) + pad) if len(idx_nz) else len(y_full)
            y = y_full[trim_a:trim_b]
            trim_off_s = trim_a / SR
            line_dur = len(y) / SR

            aln = filter_alignment_tags(data.get("alignment", {}))
            chars = aln.get("characters", [])
            starts = aln.get("character_start_times_seconds", [])
            ends = aln.get("character_end_times_seconds", [])
            cur_ch, w_s, w_e = [], None, None
            line_words = []
            for ch, cs, ce in zip(chars, starts, ends):
                if ch.isspace():
                    if cur_ch:
                        line_words.append({"word": "".join(cur_ch), "s": w_s, "e": w_e})
                        cur_ch, w_s, w_e = [], None, None
                else:
                    if w_s is None:
                        w_s = cs
                    w_e = ce
                    cur_ch.append(ch)
            if cur_ch:
                line_words.append({"word": "".join(cur_ch), "s": w_s, "e": w_e})
            if not line_words:
                line_words = fallback_word_timings(text, line_dur)
                trim_off_s = 0.0

            vfx = line.get("voice_fx")
            for w in line_words:
                ws = max(0.0, float(w["s"]) - trim_off_s)
                we = max(ws + 0.04, float(w["e"]) - trim_off_s)
                rec = {
                    "word": w["word"],
                    "s": round(t_cursor + min(ws, line_dur), 4),
                    "e": round(t_cursor + min(we, line_dur), 4),
                    "speaker": speaker,
                    "mood": line.get("mood", "narrate"),
                }
                if vfx:
                    rec["voice_fx"] = str(vfx)
                all_words.append(rec)

            pause = float(line.get("pause", pros["pause"]))
            stems.append(y)
            if pause > 0:
                gap_samples = int(round(pause * SR))
                gap = np.zeros(gap_samples, dtype=np.float64)
                if line.get("breath") or (pause >= 0.13 and idx < len(lines) - 1):
                    br = synth_breath_inhale(min(0.11, pause * 0.8), seed=idx + 17)
                    offset = max(0, gap_samples - len(br) - int(0.015 * SR))
                    gap[offset: offset + len(br)] += br[: max(0, gap_samples - offset)]
                stems.append(gap)
            t_cursor += line_dur + pause

    full = np.concatenate(stems) if stems else np.zeros(SR, dtype=np.float64)
    raw_wav = out_wav + ".raw.wav"
    peak = max(1e-6, float(np.max(np.abs(full))))
    pcm = np.clip(full / peak * 0.9, -1.0, 1.0)
    with wave.open(raw_wav, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes((pcm * 32767.0).astype("<i2").tobytes())
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", raw_wav,
        "-af", MASTER_VOCAL_AF_EL,
        "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s24le", out_wav,
    ], check=True)
    os.remove(raw_wav)

    with open(out_words, "w", encoding="utf-8") as f:
        json.dump(all_words, f, ensure_ascii=False, indent=2)
    print(f"TTS (elevenlabs) -> {out_wav} ({len(full)/SR:.2f}s), {len(all_words)} words -> {out_words}")


def validate_voice_casting(cfg: dict) -> list[str]:
    """[VOICE_CAST_FIT v3.2] Checks voice-archetype fit, distinct character casting, and elder age alignment."""
    warnings: list[str] = []
    default_key = cfg.get("default_voice", "id_male")
    voice_to_speaker: dict[str, str] = {}
    for idx, line in enumerate(cfg.get("lines", [])):
        mood = str(line.get("mood", "narrate")).lower()
        sp = str(line.get("speaker", "narrator")).lower()
        v_key = str(line.get("voice") or default_key)
        meta = ELEVENLABS_VOICES.get(v_key)
        if not meta or sp in ("narrator", "narator"):
            continue
        if mood in _HIGH_ENERGY_MOODS and meta.get("energy") == "calm":
            warnings.append(
                f"Line #{idx+1} speaker={sp!r} mood={mood!r} uses calm voice {v_key!r} ({meta['name']}) — cast to id_bapak_tegas / id_ibu_gosip / id_pemuda_enerjik / id_warga_heboh!"
            )
        if any(k in sp for k in ("mbah", "kakek", "eyang", "aki", "nenek", "opo", "opa", "oma")) and meta.get("age") == "young":
            warnings.append(
                f"Line #{idx+1} elder speaker={sp!r} uses young voice {v_key!r} — use id_sesepuh_jawa / id_ibu_sepuh (optionally weight='elder_gravel')!"
            )
        prev_sp = voice_to_speaker.get(v_key)
        if prev_sp and prev_sp != sp:
            warnings.append(
                f"Line #{idx+1} speaker={sp!r} reuses identical voice {v_key!r} already cast to {prev_sp!r} — assign distinct voice personas for clear timbre contrast!"
            )
        else:
            voice_to_speaker[v_key] = sp
    return warnings


def sync_character_voices_to_account() -> int:
    """Adds curated Indonesian character voices from ElevenLabs Shared Voice Library into account library."""
    load_local_dotenv()
    api_key = os.environ.get("ELEVENLABS_API_KEY")
    if not api_key:
        raise RuntimeError("ELEVENLABS_API_KEY is required in gitignored .env")
    req_cur = urllib.request.Request("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": api_key})
    cur = {v["voice_id"]: v["name"] for v in json.loads(urllib.request.urlopen(req_cur, timeout=20).read().decode()).get("voices", [])}
    req_sh = urllib.request.Request("https://api.elevenlabs.io/v1/shared-voices?language=id&page_size=40", headers={"xi-api-key": api_key})
    shared = {v["voice_id"]: v for v in json.loads(urllib.request.urlopen(req_sh, timeout=20).read().decode()).get("voices", [])}

    added = 0
    for vid, label in _SHARED_SYNC_TARGETS.items():
        if vid in cur:
            print(f"  [EL LIB OK] Already present: {vid} ({cur[vid]})")
            continue
        meta = shared.get(vid)
        if not meta or not meta.get("public_owner_id"):
            print(f"  [EL LIB SKIP] Not found in shared library page: {vid} ({label})")
            continue
        add_url = f"https://api.elevenlabs.io/v1/voices/add/{meta['public_owner_id']}/{vid}"
        payload = json.dumps({"new_name": label, "bookmarked": True}).encode("utf-8")
        try:
            resp = urllib.request.urlopen(
                urllib.request.Request(add_url, data=payload, method="POST", headers={"xi-api-key": api_key, "Content-Type": "application/json"}),
                timeout=20,
            )
            res = json.loads(resp.read().decode("utf-8"))
            print(f"  [EL LIB ADDED] {label} -> voice_id={res.get('voice_id', vid)}")
            added += 1
        except Exception as exc:
            print(f"  [EL LIB WARN] Could not add {label} ({vid}): {exc}")
    print(f"[EL CHARACTER SYNC DONE] Added {added} new character voices (total targets: {len(_SHARED_SYNC_TARGETS)})")
    return 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input_json", nargs="?", help="Path to lines.json")
    ap.add_argument("--out-wav", default="")
    ap.add_argument("--out-words", default="")
    ap.add_argument("--engine", choices=["edge", "elevenlabs"], default="edge")
    ap.add_argument("--sync-character-voices", action="store_true", help="Add v3.0 Indonesian character voices into ElevenLabs library")
    ap.add_argument("--check-casting", action="store_true", help="Validate voice-character archetype fit without synthesizing")
    ap.add_argument("--check-direction", action="store_true", help="Validate Voice Direction v2 (config/voice_direction.json) without synthesizing")
    args = ap.parse_args()

    if args.sync_character_voices:
        sys.exit(sync_character_voices_to_account())

    if not args.input_json:
        ap.error("input_json is required unless --sync-character-voices is used")

    with open(args.input_json, "r", encoding="utf-8-sig") as f:
        cfg = json.load(f)

    if cfg.get("direction_version") == 2:
        # Voice Direction v2: one validator, one compiler, ElevenLabs only. Edge is never a silent fallback.
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import voice_direction as VD

        if args.check_casting or args.check_direction:
            sys.exit(VD.cmd_check(args.input_json))
        if args.engine == "edge":
            sys.exit("[VOICE_ENGINE_EDGE_FORBIDDEN] lines.json is Voice Direction v2: use --engine elevenlabs (Edge TTS cannot perform the directed emotions).")
        if not args.out_wav or not args.out_words:
            ap.error("--out-wav and --out-words are required to synthesize")
        import tts_directed

        _, slug = VD.resolve_input(args.input_json)
        try:
            tts_directed.synth_directed(cfg, args.input_json, args.out_wav, args.out_words, slug=slug)
        except RuntimeError as exc:
            sys.exit(str(exc))
        return

    if args.check_direction:
        sys.exit("[VOICE_DIRECTION_VERSION] this lines.json is legacy (no direction_version: 2); see `python scripts/voice_direction.py --brief`")

    cast_warns = validate_voice_casting(cfg)
    if cast_warns:
        print("[VOICE_CAST_FIT WARNINGS]:", *cast_warns, sep="\n  ")
        if args.check_casting:
            sys.exit(1)
    elif args.check_casting:
        print("[VOICE_CAST_FIT PASS] All dialogue character voices match role & emotion.")
        sys.exit(0)

    os.makedirs(os.path.dirname(os.path.abspath(args.out_wav)), exist_ok=True)
    os.makedirs(os.path.dirname(os.path.abspath(args.out_words)), exist_ok=True)

    if args.engine == "edge":
        asyncio.run(run_edge(cfg, args.out_wav, args.out_words))
    else:
        run_elevenlabs(cfg, args.out_wav, args.out_words)


if __name__ == "__main__":
    main()
