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
import subprocess
import sys
import tempfile
import urllib.request
import numpy as np
from scipy.io import wavfile

SR = 48000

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

# User-preferred ElevenLabs production voice personas
ELEVENLABS_VOICES = {
    "id_male": {"name": "Zephlyn - Calm, Neutral and Measured"},
    "id_female": {"name": "Mawar - Warm Educator & Storyteller"},
    "en_male": {"name": "Jarnathan - Confident and Versatile"},
    "en_female": {"name": "Lauren - Friendly, Comforting and Soft"},
}

# Story-genre baseline offsets so every story doesn't use the exact same cadence
STORY_STYLES = {
    "casual_story": {"rate_delta": 0, "pitch_delta": 0, "pause_scale": 1.0},
    "village_gossip": {"rate_delta": 2, "pitch_delta": 2, "pause_scale": 0.9},
    "documentary": {"rate_delta": -3, "pitch_delta": -1, "pause_scale": 1.05},
    "mystery": {"rate_delta": -5, "pitch_delta": -3, "pause_scale": 1.2},
    "chaotic_comedy": {"rate_delta": 4, "pitch_delta": 3, "pause_scale": 0.85},
}

# Brisk, conversational short-form prosody (~3.3-3.9 words/s, tight gaps)
MOOD_PROSODY = {
    "hook": {"rate": "+16%", "pitch": "+3Hz", "pause": 0.08},
    "narrate": {"rate": "+14%", "pitch": "+0Hz", "pause": 0.06},
    "amused": {"rate": "+16%", "pitch": "+4Hz", "pause": 0.08},
    "intense": {"rate": "+20%", "pitch": "+2Hz", "pause": 0.05},
    "soft": {"rate": "+6%", "pitch": "-3Hz", "pause": 0.14},
    "wonder": {"rate": "+11%", "pitch": "+4Hz", "pause": 0.11},
    "punchline": {"rate": "+12%", "pitch": "-2Hz", "pause": 0.15},
    "dialogue": {"rate": "+15%", "pitch": "+3Hz", "pause": 0.08},
    "dialogue_deep": {"rate": "+9%", "pitch": "-5Hz", "pause": 0.09},
}

# Vocal weight / formant chains (duration-preserving via rubberband) to separate characters from narrator
WEIGHT_FILTERS = {
    "neutral": "",
    "warm": "equalizer=f=175:t=q:w=1.2:g=2.5,equalizer=f=4800:t=q:w=1.5:g=-2.5",
    "heavy": "rubberband=pitch=0.87:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=145:t=q:w=1.1:g=4.5,equalizer=f=4400:t=q:w=1.4:g=-3.0",
    "gruff": "rubberband=pitch=0.82:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=130:t=q:w=1.0:g=5.0,equalizer=f=2400:t=q:w=1.2:g=2.0",
    "light": "rubberband=pitch=1.10:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=220:t=q:w=1.2:g=-2.0,equalizer=f=3200:t=q:w=1.2:g=2.2",
    "cross_male": "rubberband=pitch=0.72:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=135:t=q:w=1.0:g=5.0,equalizer=f=4200:t=q:w=1.4:g=-3.5",
    "cross_female": "rubberband=pitch=1.34:formant=shifted:pitchq=quality:transients=crisp,equalizer=f=180:t=q:w=1.1:g=-4.5,equalizer=f=3000:t=q:w=1.3:g=2.5",
}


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


async def run_edge(cfg: dict, out_wav: str, out_words: str):
    lang = cfg.get("lang", "id")
    default_v = cfg.get("default_voice", "id_male" if lang == "id" else "en_male")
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
            voice, pros = resolve_voice(line, default_v, lang, story_style=story_style)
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
            for w in w_raw:
                ws = max(0.0, w["s"] - trim_off_s)
                we = max(ws + 0.04, w["e"] - trim_off_s)
                all_words.append({
                    "word": w["word"],
                    "s": round(t_cursor + min(ws, line_dur), 4),
                    "e": round(t_cursor + min(we, line_dur), 4),
                    "speaker": speaker,
                    "mood": line.get("mood", "narrate"),
                })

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
    wavfile.write(raw_wav, SR, (pcm * 32767.0).astype(np.int16))

    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", raw_wav,
        "-af", "highpass=f=85,equalizer=f=175:t=q:w=1.2:g=2.0,equalizer=f=4800:t=q:w=1.5:g=-2.8,acompressor=threshold=-18dB:ratio=2.6:attack=8:release=110:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=5",
        "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s24le", out_wav,
    ], check=True)
    os.remove(raw_wav)

    with open(out_words, "w", encoding="utf-8") as f:
        json.dump(all_words, f, ensure_ascii=False, indent=2)

    print(f"TTS (edge) -> {out_wav} ({len(full)/SR:.2f}s), {len(all_words)} words -> {out_words}")


def _el_fetch_line(text: str, voice_id: str, model_id: str, api_key: str) -> dict:
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps"
    payload = json.dumps({
        "text": text,
        "model_id": model_id,
        "output_format": "pcm_44100",
    }).encode("utf-8")
    req = urllib.request.Request(url, data=payload, method="POST", headers={
        "xi-api-key": api_key,
        "Content-Type": "application/json",
    })
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode("utf-8"))


def run_elevenlabs(cfg: dict, out_wav: str, out_words: str):
    import base64

    api_key = os.environ.get("ELEVENLABS_API_KEY")
    if not api_key:
        raise RuntimeError("ELEVENLABS_API_KEY environment variable is required for --engine elevenlabs")

    lang = cfg.get("lang", "id")
    default_vid = cfg.get("elevenlabs_voice_id", os.environ.get("ELEVENLABS_VOICE_ID", ""))
    voice_map = cfg.get("elevenlabs_voices", {})
    model_id = cfg.get("elevenlabs_model", "eleven_multilingual_v2" if lang == "id" else "eleven_v3")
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
            v_key = line.get("voice", cfg.get("default_voice", "id_male" if lang == "id" else "en_male"))
            vid = (
                line.get("elevenlabs_voice_id")
                or voice_map.get(speaker)
                or voice_map.get(v_key)
                or default_vid
            )
            if not vid:
                raise RuntimeError(f"No ElevenLabs voice ID mapped for speaker={speaker!r} / voice={v_key!r}")

            _, pros = resolve_voice(line, cfg.get("default_voice", ""), lang, story_style=story_style)
            data = _el_fetch_line(text, vid, model_id, api_key)
            audio_bytes = base64.b64decode(data["audio_base64"])
            raw_pcm = os.path.join(tmp, f"el_{idx:03d}.pcm")
            tmp_wav = os.path.join(tmp, f"el_{idx:03d}.wav")
            with open(raw_pcm, "wb") as f:
                f.write(audio_bytes)
            subprocess.run([
                "ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", raw_pcm,
                "-ar", str(SR), tmp_wav,
            ], check=True)

            flt = WEIGHT_FILTERS.get(pros["weight"], "")
            y_full = decode_audio_to_f64(tmp_wav, SR, audio_filter=flt)
            idx_nz = np.where(np.abs(y_full) > 0.01)[0]
            pad = int(SR * 0.012)
            trim_a = max(0, int(idx_nz[0]) - pad) if len(idx_nz) else 0
            trim_b = min(len(y_full), int(idx_nz[-1]) + pad) if len(idx_nz) else len(y_full)
            y = y_full[trim_a:trim_b]
            trim_off_s = trim_a / SR
            line_dur = len(y) / SR

            aln = data.get("alignment", {})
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

            for w in line_words:
                ws = max(0.0, float(w["s"]) - trim_off_s)
                we = max(ws + 0.04, float(w["e"]) - trim_off_s)
                all_words.append({
                    "word": w["word"],
                    "s": round(t_cursor + min(ws, line_dur), 4),
                    "e": round(t_cursor + min(we, line_dur), 4),
                    "speaker": speaker,
                    "mood": line.get("mood", "narrate"),
                })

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
    wavfile.write(raw_wav, SR, (pcm * 32767.0).astype(np.int16))
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-i", raw_wav,
        "-af", "highpass=f=85,equalizer=f=175:t=q:w=1.2:g=1.8,equalizer=f=4800:t=q:w=1.5:g=-2.2,acompressor=threshold=-18dB:ratio=2.4:attack=8:release=110:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=5",
        "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s24le", out_wav,
    ], check=True)
    os.remove(raw_wav)

    with open(out_words, "w", encoding="utf-8") as f:
        json.dump(all_words, f, ensure_ascii=False, indent=2)
    print(f"TTS (elevenlabs) -> {out_wav} ({len(full)/SR:.2f}s), {len(all_words)} words -> {out_words}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input_json", help="Path to lines.json")
    ap.add_argument("--out-wav", required=True)
    ap.add_argument("--out-words", required=True)
    ap.add_argument("--engine", choices=["edge", "elevenlabs"], default="edge")
    args = ap.parse_args()

    os.makedirs(os.path.dirname(os.path.abspath(args.out_wav)), exist_ok=True)
    os.makedirs(os.path.dirname(os.path.abspath(args.out_words)), exist_ok=True)
    with open(args.input_json, "r", encoding="utf-8-sig") as f:
        cfg = json.load(f)

    if args.engine == "edge":
        asyncio.run(run_edge(cfg, args.out_wav, args.out_words))
    else:
        run_elevenlabs(cfg, args.out_wav, args.out_words)


if __name__ == "__main__":
    main()
