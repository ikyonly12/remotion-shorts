# Narrative Pacing, Voiceover, Subtitle & Adaptive Score Guide

Empirical standards for high-retention 1080x1920 30fps animated story shorts across English (`en`) and Bahasa Indonesia (`id`).

---

## 1. Story & Script Structure (`SCRIPT.md`)
- **Runtime**: 50–75 seconds (`1500–2250` frames at `30 fps`), voice starting near frames `1–6` (no slow logo intros or trailing end cards).
- **Narrative Formula (~160–220 spoken words)**:
  1. **Hook (0–4s)**: Paradox, surprising historical origin, or prediction error immediately in sentence 1 (~10–16 words).
  2. **Concrete Setting (1–2 lines)**: Named everyman or specific location/era cues, present tense.
  3. **Escalation (3–5 beats)**: Short character reactions/dialogue lines, escalating absurdity or stakes.
  4. **Mechanism Pivot ("You see," / "Ternyata,...")**: Reveal the true physics, design, biology, or psychology behind the mystery via an everyday visual analogy.
  5. **Callback / Ironic Payoff**: Crisp 1–2 sentence closing punchline tied back to the opening hook.
- Ground any factual claims with source citations at the top of `SCRIPT.md`.

---

## 2. Camera, Motion, & Pattern Interrupts (`v2.1.0`)
- **Continuous Motion & Optical Dissolves**: Avoid frozen static holds AND avoid jarring hard jump-cuts on every 1.5s sentence. Drive continuous motion inside every shot via `driftCam()`, `speakerCloseShot()`, `pushK`, and `handheldSway()`, and join beat/location changes with smooth `smoothDissolveShots()` (`xfade: 8–14` frames, `0.27–0.47s`, or `24f` for dream/underwater transitions).
- **Framing Hierarchy**: Follow reference pacing (**~60%+ MCU/MS**, **~30% medium/two-shot**, **~10% wide establish**). Whenever a character speaks dialogue in their own voice, frame them via `speakerCloseShot()` + `speechLipAt()` lip-sync so viewers immediately identify the speaker.
- **Visual Micro-Beats (every 2–3s)**: Expression transitions, phonetic lip-sync (`speechLipAt`), eye blinks (`blinkAt`), real locomotion (`locomotionPhase`), pose/vehicle action (`ride_bike`/`ride_moto`), or physical 3D analogy props (`createComicClockBoard3D`).

---

## 3. Expressive TTS, Multi-Speaker Timbre & Broadcast Vocal EQ (`v2.1.0`)
- Never compress audio timing destructively via `atempo`. Instead, tune per-line phrasing, pauses, and distinct speaker weights in `src/series/<slug>/voice/lines.json`.
- **Broadcast Vocal Clarity EQ (`tts_engine.py`)**: Raw Edge neural voices accumulate sub-250Hz chest mud (`~40% <250Hz`). `MASTER_VOCAL_AF_EDGE` applies `highpass=120Hz`, `-5.5 dB @ 185Hz` mud cut, `+4.2 dB @ 2.8kHz` conversational presence, `+2.4 dB @ 5.8kHz` air, and gentle `1.7:1` compression (`loudnorm I=-14.6:LRA=8`), lifting spectral centroid toward `2100–2500 Hz` and preserving lively vocal crest (`>= 15 dB`).
- **Mandatory Multi-Speaker Separation**: Never give two distinct characters identical voice + weight. `ensure_speaker_timbre_diversity()` in `scripts/tts_engine.py` auto-shifts colliding Edge speakers onto distinct formant weights (`heavy`, `bright_youth`, `gruff`, `light`). In `--engine elevenlabs` production mode (reads `ELEVENLABS_API_KEY` silently from gitignored `.env`, outputs `mp3_44100_128` + exact character alignment), map distinct real native voice presets per role (`id_male`, `id_male_doc`, `id_male_alt`, `id_male_casual`, `id_male_young`, `id_female`, `id_female_alt`, `en_male`, `en_female`) so every character has an unmistakable natural timbre.
- **Breathing & Comedic Pauses (`LRA 3.0–5.0 LU`)**: Include deliberate `0.20–0.45s` pauses around hooks, dialogue turns, and punchlines so loudness range breathes dynamically instead of flattening into a `1.8 LU` wall-of-sound.

---

## 4. Word-Highlighted Subtitles & Persistent Watermark (`src/core/Subtitles.tsx`)
- Render single rhythmic chunks of `2–4` words in lower-third safe zone (`bottomPx ~ 420` at `1080x1920`).
- Current spoken word highlights in bright gold (`#FACC15`) against `#FFFFFF` bold sans with dark outline.
- Watermark (`@handle`) renders independently of subtitle gaps (`if (!active && !watermark) return null`) pinned at a fixed `bottom` offset so it NEVER flickers or jumps during breath pauses or tail frames.

---

## 5. Story-Adaptive Music, Headroom & Broadcast Mastering (`scripts/audio_core/`)
- Define narrative energy changes in `src/series/<slug>/audio/audio_plan.json` via **`sections[]`** (`hook`, `groove`, `drop`, `tense`, `peak`, `payoff`), matching `MoodRecipe.audioHint`.
- **Reference-Calibrated Headroom (`hybrid_mix.py`)**:
  - Hero Voice: **`-14.6 LUFS`**
  - BGM Bed: **`-24.5 LUFS`** in speech gaps, ducking **`-5.5 dB`** to **`~ -29.5..-30.0 LUFS`** under speech (**`14–16 dB` vocal-to-BGM SNR**, lifting warmly in comedic pauses without ever drowning dialogue).
  - Continuous ambience loops (`loop: true`) automatically duck `-4.5 dB` during speech.
- Master output (`audio/mix.wav`) via `scripts/audio_core/hybrid_mix.py` (`4x resample_poly` true-peak lookahead limiter) to broadcast **`-14.2 LUFS`** and strictly **`<= -1.0 dBTP`**.
