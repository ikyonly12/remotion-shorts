# Narrative Pacing, Voiceover, Subtitle & Adaptive Score Guide (`v3.2.0`)

Empirical standards for high-retention 1080×1920 30fps animated story shorts across English (`en`) and Bahasa Indonesia (`id`), safe for **commercial YouTube monetization**.

---

## 1. Story & Script Structure (`SCRIPT.md`)
- **Runtime**: 55–72 seconds (`1650–2160` frames at `30 fps`), voice starting near frames `1–6` (no slow logo intros or trailing end cards).
- **Narrative Formula (~165–220 spoken words, pacing `>= 2.95 words/s`, `max_gap <= 0.45s`)**:
  1. **Hook (0–4s)**: Paradox, surprising everyday quirk, or prediction error immediately in sentence 1 (~10–16 words).
  2. **Concrete Setting (1–2 lines)**: Named everyman + specific regional/contextual place cues.
  3. **Escalation (3–5 beats)**: Short expressive character dialogue turns + at least 1 **Creative World Cutaway** (e.g. bedroom, interior, close-up mechanism).
  4. **Mechanism Pivot ("You see," / "Ternyata,...")**: Reveal the true reason/physics/comedy behind the quirk.
  5. **Callback / Ironic Payoff**: Crisp 1–2 sentence closing punchline tied back to the opening hook.

---

## 2. Camera Grammar v3, Transitions & Framing Hygiene (`v3.2.0`)
- **Rule B Transitions — Dissolve Across Locations, Cut Only on the Same Subject (`v3.3.1-rule-b`, L040)**: When the shot changes physical location (`sceneA !== sceneB`) or main subject, use a CROSS-DISSOLVE (`transition: "dissolve"`, 12f default via `resolveShotTransitions()` / `transitionRule="rule-b"` on `ShortComposition`) — NEVER a jump cut. A hard cut is allowed ONLY when the camera stays on the SAME subject and only the shot size and/or camera angle changes, and the incoming shot MUST carry its own camera movement (push-in / drift / reframing) so the cut reads as intentional (`transition: "cut"`). Declare `scene:` on EVERY shot and `subject:` wherever one subject dominates, or the QA gate cannot see the change. A 12f dissolve briefly double-exposes 2D actors — that is the intended, standard dissolve look, NOT a defect; do NOT "fix" it back to a hard cut. Gate: `node scripts/qa_transitions.mjs <story.ts>` (hard-fails opted-in episodes, legacy episodes warn only).
- **Whip-Pan Safety**: Ensure `whipPanMix` trajectory never passes directly through a foreground actor's head.
- **Framing & Edge-Crop Hygiene**:
  - Target `16–24` shots across `>= 4` distinct Camera Grammar v3 families (`craneSweepShot`, `corridorPerspectiveShot`, `lowRevealShot`, `dutchActionShot`, `foregroundFrameShot`, `overShoulderShot`, `macroInsertShot`, `speakerCloseShot`, `twoShotDialogue`, `cutawayBrollShot`).
  - Keep hero props cleanly inside inner safe framing (`|ndcX| <= 0.72`) and check `passiveActors` against `[EDGE_CROP_ACTOR]` so bystander heads are never sliced in half at the screen border.
  - Transition active speaking actor poses every **`<= 2.2s`** via `poseAtBeat()` (`[POSE_FREEZE]`).

---

## 3. Expressive TTS, Voice Archetype Casting & Diegetic Voice DSP (`v3.2.0`)
> **Voice Direction v2 supersedes the per-line `mood` / `speed` / `weight` / `voice_settings` fields below for every new episode** — see [VOICE_DIRECTION.md](VOICE_DIRECTION.md). Write `emotion` + `energy` + `pace` + `intent`; the compiler sets the engine values, the casting is locked, and `qa_voice_acting.py` checks the audio. The rules below still describe frozen pre-v2 episodes (and `voice_fx`, which v2 keeps).
- Never apply destructive `atempo` speedup. Tune natural phrasing, pauses (`0.12–0.32s`), and avoid mid-phrase choppy commas before vocatives (e.g. write `"biar kampung nggak sepi Nduk"` instead of `"...sepi, Nduk,"` so TTS doesn't snap awkwardly).
- **Mandatory Character Voice Archetype Matrix (`scripts/tts_engine.py --check-casting`)**:
  - NEVER cast calm audiobook voices (`Baron`/`Fikri`/`Anjani`) onto high-emotion dialogue (`angry`, `gossip`, `shock`, `intense`) and NEVER give two different dialogue characters the same voice key.
  - **Indonesian ElevenLabs Cast**: `id_male` (`Saos cocol`, narrator), `id_ibu_sepuh` (`Mama Mini`, warm husky mother), `id_ibu_gosip` (`Arirang`, bubbly gossip), `id_bapak_tegas` (`Tigor`, stern authority), `id_bapak_jawa` (`Alul`, warm Javanese bapak), `id_sesepuh_jawa` (`Dk Tirta` — **pair with `"weight": "elder_gravel"` and `speed <= 1.06` for genuine 65+ grandfather timbre!**), `id_pemuda_enerjik` (`Ryan`, youth), `id_warga_heboh` (`Arsal`, fast villager).
- **Per-Line Diegetic Voice DSP Bus (`voice_fx` in `lines.json` → `words.json` → `hybrid_mix.py`)**:
  - Whenever a character speaks through a **megaphone / TOA horn / phone / radio / from the next room**, set `"voice_fx": "megaphone" | "pa_horn" | "phone" | "radio" | "muffled_next_room" | "indoor_reverb"` directly on that line in `lines.json`! `hybrid_mix.py` automatically applies smooth acoustic bandpass + horn overdrive + slapback echo to that exact spoken span.

---

## 4. Word-Highlighted Subtitles & Clean Watermark Clearance (`src/core/Subtitles.tsx`)
- Render rhythmic `2–4` word chunks in lower-third safe zone (`bottomPx ~ 420` at `1080×1920`), active word highlighted in gold (`#FACC15`) with heavy dark outline + soft halo drop shadow so text stays readable even over bright props.
- Keep optional channel watermark (`watermark`) dropped cleanly below subtitle descenders (`wmTop: 34–36px`) and never hardcode an unrelated handle.

---

## 5. Commercial-Safe YouTube SFX (`real_world` vs `comedic_gag`) & Broadcast Mastering
- **Commercial YouTube License Policy (`scripts/fetch_cc0_sfx.py`)**:
  - **ALLOWED**: `CC0-1.0`, `Public-Domain`, `YouTube Audio Library`, `Royalty-Free Commercial`, or `CC-BY-4.0` (with mandatory credit in video description + `public/sfx/LICENSES.md`).
  - **HARD-BLOCKED**: `CC-BY-NC` and `Sampling+`. Note that **Freesound's Free API Terms are non-commercial** — for automated commercial pipelines, prefer **Wikimedia Commons CC0/PD** (`python scripts/fetch_cc0_sfx.py --search-wikimedia "<query>"`) or manually imported CC0 commercial packs (`--import-file`) into `public/sfx/`.
- **Nuanced Diegetic vs Comedic Gag Policy (`intent` in `audio_plan.json`)**:
  - **`intent: "real_world"`**: Real live animals, mechanical twin-bell alarms, sizzling oil, real rain, vehicles, footsteps → **MUST use real commercial-safe CC0 recordings** (`public/sfx/`).
  - **`intent: "comedic_gag" | "speaker_recording" | "cartoon_accent"`**: Deliberately fake/cracked speaker recordings (e.g. fake PA rooster playback), toy horns, cartoon pops/whooshes → **EXPLICITLY ALLOWED** as creative procedural/warped SFX!
- **Broadcast Master Calibration (`scripts/audio_core/hybrid_mix.py`)**:
  - Hero Voice: `-14.6 LUFS` | BGM Bed: `-24.5 LUFS` ducking `-5.5 dB` under speech (`SNR ~14–16 dB`) | Ambience loops duck `-4.5 dB` | Final Master: **`-14.2 LUFS`**, **`LRA 3.5–5.0 LU`**, **`<= -1.0 dBTP`** (`4×` oversampled limiter), `low<250Hz <= 22%`.
