#!/usr/bin/env python3
"""ElevenLabs synthesis for Voice Direction v2 lines.json (called by tts_engine.py; never falls back to Edge).

Per line: compile (emotion, energy, pace) -> settings; honour pause_before and inline [beat] pauses; write
words.json (with `line`, `emotion` and a legacy `mood` label) and voice_meta.json (engine, model, hashes, the exact
compiled settings per line) so the acting gate and reviewers can see what was asked for and what was generated.

  python scripts/tts_directed.py --self-test      # offline: fake ElevenLabs, no API call, no credits
"""
from __future__ import annotations

import base64
import datetime
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import wave

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import tts_engine as T  # noqa: E402
import pronounce as PR  # noqa: E402
import voice_direction as VD  # noqa: E402


def _words_from_alignment(aln: dict) -> list[dict]:
    # Audio-tag tokens ([laughs], [sighs], ...) come back inside the alignment and are filtered out BEFORE
    # words.json — subtitles and lip-sync must never show them. Their audio stays in the waveform; only the
    # characters leave the word stream.
    aln = T.filter_alignment_tags(aln)
    words, cur, w_s, w_e = [], [], None, None
    for ch, cs, ce in zip(aln.get("characters", []), aln.get("character_start_times_seconds", []), aln.get("character_end_times_seconds", [])):
        if ch.isspace():
            if cur:
                words.append({"word": "".join(cur), "s": w_s, "e": w_e})
                cur, w_s, w_e = [], None, None
        else:
            if w_s is None:
                w_s = cs
            w_e = ce
            cur.append(ch)
    if cur:
        words.append({"word": "".join(cur), "s": w_s, "e": w_e})
    return words


def _decode(audio_bytes: bytes, output_format: str, tmp: str, tag: str) -> np.ndarray:
    if output_format.startswith("mp3"):
        raw = os.path.join(tmp, f"{tag}.mp3")
        pathlib.Path(raw).write_bytes(audio_bytes)
        return T.decode_audio_to_f64(raw, T.SR)
    raw = os.path.join(tmp, f"{tag}.pcm")
    pathlib.Path(raw).write_bytes(audio_bytes)
    wav = os.path.join(tmp, f"{tag}.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", "44100", "-ac", "1", "-i", raw, "-ar", str(T.SR), wav], check=True)
    return T.decode_audio_to_f64(wav, T.SR)


def synth_directed(ep_cfg: dict, lines_path: str, out_wav: str, out_words: str, *, fetch=None, api_key: str | None = None,
                   dcfg: dict | None = None, slug: str | None = None) -> dict:
    dcfg = dcfg or VD.load_config()
    errors, warns = VD.validate(ep_cfg, dcfg, slug=slug)
    for w in warns:
        print("  WARN " + w, flush=True)
    if errors:
        raise RuntimeError("[VOICE DIRECTION FAIL]\n  " + "\n  ".join(errors))
    el = dcfg["engine"]["elevenlabs"]
    fmt = ep_cfg.get("elevenlabs_output_format", "mp3_44100_128")
    if fetch is None:
        if not api_key:
            T.load_local_dotenv()
            api_key = os.environ.get("ELEVENLABS_API_KEY")
        if not api_key:
            raise RuntimeError("ELEVENLABS_API_KEY is required (gitignored .env or environment). Voice Direction v2 never falls back to Edge TTS.")
        tag_models = set(el.get("tag_models", {}))

        def fetch(text, vid, settings, model=None):
            return T._el_fetch_line(text, vid, model or ep_cfg.get("elevenlabs_model", el["default_model"]), api_key,
                                    mood="narrate", output_format=fmt, override_settings=settings,
                                    stability_only=(model in tag_models))

    SR = T.SR
    stems: list[np.ndarray] = []
    all_words: list[dict] = []
    meta_lines: list[dict] = []
    t = 0.0
    terms = PR.load_lexicon(ep_cfg.get("pronounce"))
    spoken_log: list[str] = []
    with tempfile.TemporaryDirectory() as tmp:
        for idx, ln in enumerate(ep_cfg["lines"]):
            c = VD.compile_line(ln, ep_cfg, dcfg)
            vid = T.ELEVENLABS_VOICES[c["voice_key"]]["id"]
            print(f"  [EL {idx + 1}/{len(ep_cfg['lines'])}] {ln['speaker']} ({c['voice_key']}/{c['emotion']} e{c['energy']} {c['pace']} {c['model']} speed {c['settings'].get('speed', '—')}): {ln['text'][:44]}", flush=True)
            if idx > 0 and c["pause_before"] > 0:
                n = int(round(c["pause_before"] * SR))
                gap = np.zeros(n)
                if ln.get("breath") or c["pause_before"] >= 0.13:
                    br = T.synth_breath_inhale(min(0.11, c["pause_before"] * 0.8), seed=idx + 17)
                    off = max(0, n - len(br) - int(0.015 * SR))
                    gap[off:off + len(br)] += br[: max(0, n - off)]
                stems.append(gap)
                t += c["pause_before"]
            for si, seg in enumerate(c["segments"]):
                units = PR.convert(seg["text"], terms)
                sent = PR.spoken_text(units)
                spoken_log.append(sent) if sent != seg["text"] else None
                data = fetch(sent, vid, c["settings"], c["model"])
                y_full = _decode(base64.b64decode(data["audio_base64"]), fmt, tmp, f"l{idx:03d}_{si}")
                nz = np.where(np.abs(y_full) > 0.01)[0]
                pad = int(SR * 0.012)
                a = max(0, int(nz[0]) - pad) if len(nz) else 0
                b = min(len(y_full), int(nz[-1]) + pad) if len(nz) else len(y_full)
                y = y_full[a:b]
                off_s, dur = a / SR, len(y) / SR
                aligned = _words_from_alignment(data.get("alignment", {}))
                ws = PR.regroup(units, aligned) if aligned else T.fallback_word_timings(seg["text"], dur)
                if not data.get("alignment", {}).get("characters"):
                    off_s = 0.0
                for w in ws:
                    s0 = max(0.0, float(w["s"]) - off_s)
                    e0 = max(s0 + 0.04, float(w["e"]) - off_s)
                    rec = {"word": w["word"], "s": round(t + min(s0, dur), 4), "e": round(t + min(e0, dur), 4), "speaker": ln["speaker"],
                           "mood": c["legacy_mood"], "emotion": c["emotion"], "line": idx}
                    if ln.get("voice_fx"):
                        rec["voice_fx"] = str(ln["voice_fx"])
                    all_words.append(rec)
                stems.append(y)
                t += dur
                if seg["gap_after"]:
                    stems.append(np.zeros(int(round(seg["gap_after"] * SR))))
                    t += seg["gap_after"]
            meta_lines.append({"line": idx, "speaker": ln["speaker"], "voice": c["voice_key"], "voice_id": vid, "model": c["model"], "emotion": c["emotion"], "energy": c["energy"],
                               "pace": c["pace"], "intent": ln["intent"], "pause_before": c["pause_before"], "beats": [s["gap_after"] for s in c["segments"] if s["gap_after"]],
                               "tags": VD.audio_tags(ln["text"]),
                               "settings": c["settings"]})

    full = np.concatenate(stems) if stems else np.zeros(SR)
    raw_wav = out_wav + ".raw.wav"
    os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)
    peak = max(1e-6, float(np.max(np.abs(full))))
    pcm16 = (np.clip(full / peak * 0.9, -1, 1) * 32767.0).astype("<i2")
    with wave.open(str(raw_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(int(SR))
        wf.writeframes(pcm16.tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw_wav, "-af", T.MASTER_VOCAL_AF_EL, "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s24le", out_wav], check=True)
    os.remove(raw_wav)
    pathlib.Path(out_words).write_text(json.dumps(all_words, ensure_ascii=False, indent=2), encoding="utf-8")
    meta = {
        "engine": "elevenlabs", "model": ep_cfg.get("elevenlabs_model", el["default_model"]), "direction_version": 2,
        "config_sha": VD.sha256_file(VD.CONFIG_PATH), "lines_sha": VD.sha256_file(pathlib.Path(lines_path)),
        "generated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(), "pronounced_as": spoken_log, "lines": meta_lines,
    }
    meta_path = os.path.join(os.path.dirname(os.path.abspath(out_wav)), "voice_meta.json")
    pathlib.Path(meta_path).write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"TTS (elevenlabs, directed v2) -> {out_wav} ({len(full) / SR:.2f}s), {len(all_words)} words -> {out_words}; meta -> {meta_path}")
    return meta


def fake_fetch_factory(sec_per_char: float = 0.052, log: list | None = None):
    """Offline stand-in for ElevenLabs: a tone whose duration follows speed, plus a character alignment. Used only by self-tests."""
    def fetch(text: str, vid: str, settings: dict, model: str | None = None) -> dict:
        if log is not None:
            log.append((text, vid, dict(settings), model))
        # v3/v4 lines are sent stability-only (no speed/style keys): their duration does not follow speed,
        # exactly like the real models, which ignore speed.
        dur = max(0.2, len(text) * sec_per_char / settings.get("speed", 1.0))
        sr = 44100
        tt = np.arange(int(sr * dur)) / sr
        y = 0.4 * np.sin(2 * np.pi * (140 + 60 * settings.get("style", 0.3)) * tt) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.5 * tt) ** 2)
        chars = list(text)
        per = dur / max(1, len(chars))
        return {
            "audio_base64": base64.b64encode((y * 32767).astype("<i2").tobytes()).decode(),
            "alignment": {"characters": chars, "character_start_times_seconds": [i * per for i in range(len(chars))],
                          "character_end_times_seconds": [(i + 1) * per for i in range(len(chars))]},
        }
    return fetch


def self_test() -> int:
    dcfg = VD.load_config()
    ep = VD._baseline()
    ep["elevenlabs_output_format"] = "pcm_44100"
    log: list = []
    with tempfile.TemporaryDirectory() as d:
        lp = os.path.join(d, "lines.json")
        pathlib.Path(lp).write_text(json.dumps(ep), encoding="utf-8")
        ow, ojson = os.path.join(d, "voice.wav"), os.path.join(d, "words.json")
        meta = synth_directed(ep, lp, ow, ojson, fetch=fake_fetch_factory(log=log), dcfg=dcfg)
        words = json.loads(pathlib.Path(ojson).read_text(encoding="utf-8"))
        assert meta["engine"] == "elevenlabs" and meta["lines_sha"] == VD.sha256_file(pathlib.Path(lp)), "meta must pin the exact lines.json"
        assert {w["line"] for w in words} == set(range(len(ep["lines"]))), "every line indexed in words.json"
        assert all("emotion" in w and "mood" in w and w["speaker"] for w in words), "speaker preserved (L119) + emotion + legacy mood"
        # settings reaching the engine == compiled settings, never raw knobs from the lines
        for (text, vid, settings, model), c in zip(log, [s for l in ep["lines"] for s in VD.compile_line(l, ep, dcfg)["segments"]]):
            if "speed" in settings:
                assert dcfg["limits"]["speed_min"] <= settings["speed"] <= dcfg["limits"]["speed_max"]
        assert len(log) == len(ep["lines"]) + 1, "the [beat] line is synthesized as two phrases"
        # pause_before honoured in the final timeline (last line declares 0.5 s)
        first_of_last = next(w for w in words if w["line"] == len(ep["lines"]) - 1)
        last_of_prev = [w for w in words if w["line"] == len(ep["lines"]) - 2][-1]
        gap = first_of_last["s"] - last_of_prev["e"]
        assert gap >= 0.45, f"declared pause_before 0.5 s, measured {gap:.2f} s"
        # inline beat honoured (0.45 s between the two phrases of the last line)
        lw = [w for w in words if w["line"] == len(ep["lines"]) - 1]
        gaps = [lw[i + 1]["s"] - lw[i]["e"] for i in range(len(lw) - 1)]
        assert max(gaps) >= 0.4, f"[beat 0.45] not present in timeline (max in-line gap {max(gaps):.2f})"
        # slow/low-energy lines are slower than fast/high-energy ones (engine received different speeds)
        speeds = {m["line"]: m["settings"]["speed"] for m in meta["lines"]}
        assert speeds[5] < speeds[2], "slow wonder line must be slower than the fast panic line"
        # v2 refuses to run without a key or fetch, and never falls back to Edge
        try:
            os.environ.pop("ELEVENLABS_API_KEY", None)
            T.load_local_dotenv = lambda: None
            synth_directed(ep, lp, ow, ojson, dcfg=dcfg)
            raise AssertionError("must require an API key")
        except RuntimeError as e:
            assert "ELEVENLABS_API_KEY" in str(e)
        bad = json.loads(json.dumps(ep))
        bad["lines"][0]["speed"] = 1.2
        try:
            synth_directed(bad, lp, ow, ojson, fetch=fake_fetch_factory(), dcfg=dcfg)
            raise AssertionError("raw knobs must be rejected before any synthesis")
        except RuntimeError as e:
            assert "VOICE_RAW_KNOB" in str(e)
        # pronunciation: the ENGINE gets spoken forms, words.json (subtitles) keeps the WRITTEN tokens
        pe = json.loads(json.dumps(ep))
        pe["pronounce"] = {"BPJS": "be pe jé es"}
        pe["lines"][1]["text"] = "Cabai Rp91.550 sekilo, kata RT-nya naik 50% di BPJS."
        plog: list = []
        pl, pw, pj = os.path.join(d, "p_lines.json"), os.path.join(d, "p_voice.wav"), os.path.join(d, "p_words.json")
        pathlib.Path(pl).write_text(json.dumps(pe), encoding="utf-8")
        pm = synth_directed(pe, pl, pw, pj, fetch=fake_fetch_factory(log=plog), dcfg=dcfg)
        sent = " ".join(t for t, _, _, _ in plog)
        assert "sembilan puluh satu ribu lima ratus lima puluh rupiah" in sent and "er té-nya" in sent and "lima puluh persen" in sent and "be pe jé es" in sent, sent
        assert "Rp91.550" not in sent and "RT-nya" not in sent
        pwords = json.loads(pathlib.Path(pj).read_text(encoding="utf-8"))
        l1 = [w["word"] for w in pwords if w["line"] == 1]
        assert l1 == pe["lines"][1]["text"].split(), f"subtitles must keep the written words, got {l1}"
        assert all(w["e"] > w["s"] for w in pwords) and pm["pronounced_as"], "timings valid and meta records what was spoken"
        # v3 (L174): tags are SENT to the engine, stability-only settings reach it, and the tag tokens are
        # filtered out of the alignment before words.json (subtitles never show "[laughs]")
        v3ep = json.loads(json.dumps(ep))
        v3ep["lines"] = [
            {**ep["lines"][0], "model": "eleven_v3", "text": "[excited] Gorengan naik lima ratus rupiah. Satu kampung ngamuk!"},
            {**ep["lines"][3], "model": "eleven_v3", "text": "[laughs] Warga datang membawa kalkulator seperti mau audit. [sighs] Aduh."},
            ep["lines"][5],
        ]
        vlog: list = []
        vl, vw, vj = os.path.join(d, "v_lines.json"), os.path.join(d, "v_voice.wav"), os.path.join(d, "v_words.json")
        pathlib.Path(vl).write_text(json.dumps(v3ep), encoding="utf-8")
        vm = synth_directed(v3ep, vl, vw, vj, fetch=fake_fetch_factory(log=vlog), dcfg=dcfg)
        assert [t for t, _, _, _ in vlog] == [
            "[excited] Gorengan naik lima ratus rupiah. Satu kampung ngamuk!",
            "[laughs] Warga datang membawa kalkulator seperti mau audit. [sighs] Aduh.",
            ep["lines"][5]["text"],
        ], "tags must reach the engine verbatim"
        assert [m for _, _, _, m in vlog] == ["eleven_v3", "eleven_v3", "eleven_multilingual_v2"], "per-line model must reach the engine"
        assert vm["lines"][0]["settings"] == {"stability": 0.5} and vm["lines"][0]["model"] == "eleven_v3", "v3 line must be stability-only"
        assert vm["lines"][0]["tags"] == ["excited"] and vm["lines"][1]["tags"] == ["laughs", "sighs"], "meta must record the tags"
        assert vm["lines"][2]["settings"].get("speed") is not None, "untagged v2 line keeps the full knob set"
        vwords = json.loads(pathlib.Path(vj).read_text(encoding="utf-8"))
        assert not any(w["word"].startswith("[") for w in vwords), f"tag tokens leaked into words.json: {[w['word'] for w in vwords if w['word'].startswith('[')]}"
        assert [w["word"] for w in vwords if w["line"] == 1] == "Warga datang membawa kalkulator seperti mau audit. Aduh.".split(), "line words keep the real words, tag audio stays in the waveform"
        assert all(w["e"] > w["s"] for w in vwords), "tag-filtered timings stay valid"
    print("[TTS DIRECTED SELF-TEST PASS] compiled settings reach the engine, pause_before + [beat] present in the timeline, meta pins lines.json, raw knobs and missing key rejected, pronunciation sent to the engine while subtitles keep the written words, v3 tags sent verbatim with stability-only settings and filtered out of words.json.")
    return 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    sys.exit(self_test() if "--self-test" in sys.argv else (print(__doc__) or 0))
