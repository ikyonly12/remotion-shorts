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

## 2. Camera, Motion, & Pattern Interrupts
- **Continuous Motion**: Avoid frozen static camera holds. Within a single location beat, apply gentle continuous glides, subtle `pushK` push-ins, or damped handheld sway (`handheldSway()` in `src/core/camera.ts`).
- **Motivated Camera Diversity**: Vary shot height and lens (`FOV 38°–68°`): elevated establishing crane, low foreground track/curb reveal (`lowRevealShot`), over-the-shoulder two-shot (`twoShotDialogue`), shallow-DOF reaction close-up (`cInf: 5.0–6.2`), and mild Dutch tension tilts (`dutchReactionShot`).
- **Location / Time Transitions**: Cross-dissolve swiftly (`6–8` frames) via `ShotSpec.xfade`.
- **Visual Micro-Beats (every 2–3s)**: Expression transitions, eye blinks (`blinkAt`), pose changes, prop swaps, mood shifts, or crisp `<CalloutOverlay />` emphasis.

---

## 3. Expressive TTS & Exact Word Timestamps
- Never compress audio timing destructively via `atempo`. Instead, tune per-line phrasing, pauses, and pitch in `src/series/<slug>/voice/lines.json`.
- Supported styles in `scripts/tts_engine.py`: `hook`, `narrate`, `amused`, `intense`, `soft`, `wonder`, `punchline`, `dialogue`.
- **Edge Neural Voices (Free Tuning)**:
  - Indonesian (`id`): `id-ID-ArdiNeural` (documentary/storyteller), `id-ID-GadisNeural` (warm narrator/dialogue).
  - English (`en`): `en-US-AndrewMultilingualNeural` / `en-US-GuyNeural`, `en-US-AvaMultilingualNeural` / `en-US-JennyNeural`.
- **Target Speech Rhythm**: Natural journalistic storytelling at ~`3.0–3.8 words/s` with tight inter-phrase gaps (`<= 0.50s` max dead air, verified by `check_and_render.py`).

---

## 4. Word-Highlighted Subtitles (`src/core/Subtitles.tsx`)
- Render single rhythmic chunks of `2–4` words in lower-third safe zone (`bottomPx ~ 420` at `1080x1920`).
- Current spoken word highlights in bright gold (`#FACC15`) against `#FFFFFF` bold condensed sans-serif with clean dark outline.
- Keep `watermark` subtle below subtitles (never overlapping captions) and test horizontal margin safety with `node scripts/test_subtitles.mjs <words.json>`.

---

## 5. Story-Adaptive Music & Broadcast Mastering (`scripts/audio_core/`)
- Define narrative energy changes in `src/series/<slug>/audio/audio_plan.json` via **`sections[]`** (`hook`, `groove`, `drop`, `tense`, `peak`, `payoff`), matching `MoodRecipe.audioHint` (`ambienceTag`, `bgmDensity`, `suggestedBpm`).
- Blend continuous ambience beds (forest morning, interior rain, storm rail wind, campfire crackle, city rooftop breeze) + timestamped foley events + reactive ducking (`-3 to -4 dB` under speech—music remains warm and audible, never muting to dead air).
- Master output (`audio/mix.wav`) via `scripts/audio_core/hybrid_mix.py` to broadcast **`-14.2 LUFS`** integrated loudness and **`<= -1.0 dBTP`** true peak.
