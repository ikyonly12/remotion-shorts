#!/usr/bin/env python3
"""Automated Episode Checker & Cloud Render Pipeline ('Terima Jadi' Autopilot).

Enforces Zero-Local-Rendering policy:
1. Verifies episode folder structure (`SCRIPT.md`, `voice/lines.json`, `audio/audio_plan.json`, `src/Root.tsx`)
2. Runs / validates TTS (`voice/voice.wav`, `voice/words.json`) and hybrid audio mix (`audio/mix.wav`, -14 LUFS)
3. Runs `npx tsc --noEmit` and `npx eslint`
4. Optionally pushes and triggers GitHub Actions `render-stills.yml` -> downloads stills for inspection
5. Optionally triggers 20-shard `render-sharded.yml` -> downloads stitched 1080p MP4 -> runs `scripts/short_qa.py`

Usage:
  python scripts/check_and_render.py --slug ep01-sample --comp Ep01Sample --stage preflight
  python scripts/check_and_render.py --slug ep01-sample --comp Ep01Sample --stage stills --frames 60,420,900,1320,1680
  python scripts/check_and_render.py --slug ep01-sample --comp Ep01Sample --stage proof-stills
  python scripts/check_and_render.py --slug ep01-sample --comp Ep01Sample --stage render --frame-end 1800
"""
from concurrent.futures import ThreadPoolExecutor
import argparse
import glob
import json
import pathlib
import os
import re
import subprocess
import sys
import time


def run(cmd: list[str], check: bool = True, capture: bool = False) -> subprocess.CompletedProcess:
    print(">>", " ".join(cmd), flush=True)
    return subprocess.run(cmd, check=check, text=True, capture_output=capture, shell=(os.name == "nt" and cmd[0] in ("npx", "npm")))


def run_gates_parallel(cmds: list[list[str]], max_workers: int = 4) -> None:
    """Run preflight gate commands concurrently; report in original order.

    All preflight gates are read-only in normal mode (verified 2026-12-08 on
    a delivered episode: a full gate run leaves `git status` unchanged;
    qa_contract writes only its gitignored self-test cache, qa_lipsync
    writes only inside its --self-test temp fixtures). Every gate still
    runs; failures are collected and raised together (better than fail-fast:
    one fix cycle sees ALL failures at once).
    MEASURED 2026-12-08: parallel is SLOWER on this VM (1.5 shared CPUs,
    shared with the live coordinator). 4 workers: qa_contract 16 s -> 222 s
    (cache miss: the key hashes scripts/*, so editing this file invalidated
    it and all §10-17 self-tests re-ran), qa_scene_physics 25 s -> 99 s,
    qa_occlusion 6 s -> 27 s — ~3-4x inflation per gate from CPU contention;
    full parallel preflight 4m28 s vs ~2.5 min sequential. Do NOT make this
    the default on this hardware. Opt-in only: --preflight-parallel.
    """
    from concurrent.futures import ThreadPoolExecutor

    def _one(cmd: list[str]) -> tuple[list[str], int, float, str]:
        t0 = time.time()
        res = subprocess.run(cmd, capture_output=True, text=True)
        return (cmd, res.returncode, time.time() - t0, (res.stdout or "") + (res.stderr or ""))

    print(f"[PREFLIGHT PARALLEL] {len(cmds)} gates, {max_workers} workers", flush=True)
    with ThreadPoolExecutor(max_workers=max_workers) as pool:
        results = list(pool.map(_one, cmds))
    failures: list[str] = []
    for cmd, rc, dt, out in results:
        name = cmd[1].split("/")[-1] if len(cmd) > 1 else cmd[0]
        print(f"[GATE {'PASS' if rc == 0 else 'FAIL'} {dt:5.1f}s] {name}", flush=True)
        if out.strip():
            print(out.rstrip(), flush=True)
        if rc != 0:
            failures.append(f"{name} (exit {rc})")
    if failures:
        raise RuntimeError("Preflight gates failed: " + ", ".join(failures))


def ffprobe_duration(path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path],
        text=True,
    ).strip()
    return float(out)


# Built-in core sample slugs (if any) — legacy user episodes should pass `--legacy` explicitly rather than hardcoding private slugs!
LEGACY_BUILTINS = {"bridge", "town", "lampu"}

# Script keyword -> expected contextual structure/prop tokens in world.ts, breakdown.ts, or site.ts
CONTEXT_DOMAIN_RULES: dict[str, tuple[str, list[str]]] = {
    "bengkel": (r"\bbengkel\b|\btambal ban\b|\bmontir\b|\boli\b", ["wrench", "drill", "tyre", "generator", "bengkel", "workshop", "rollershutter", "barrel", "ban_bekas", "pompa"]),
    "pasar": (r"\bpasar\b|\blapak\b|\bsayur\b|\bpedagang\b", ["market", "stall", "bananas", "crate", "cardboard", "cart", "pasar", "cashregister", "gerobak", "tenda"]),
    "warung": (r"\bwarung\b|\bkedai\b|\bkopi\b|\bgorengan\b|\bbakso\b", ["warung", "coffeecart", "kettle", "stove", "stall", "cart", "wooden_chair", "wooden_table", "cangkir", "gelas", "meja", "gerobak"]),
    # "guru" + "kelas" DIHAPUS dari pola 2026-12-10 (false positive biji-kurma: "guru ngaji" 3x = guru ngaji musala, bukan guru sekolah; "kelas" 2x di catatan breakdown = "kelas (kategori) cacat", bukan ruang kelas — "kelas" sebagai kategori muncul di catatan breakdown hampir tiap episode). Kata "guru"/"kelas" sendiri bukan sinyal setting sekolah. Sinyal sekolah = sekolah/murid. (Risiko sisa: "murid" bisa false-positive di cerita guru ngaji yang menyebut murid ≥2x — kalau itu terjadi, persempit lagi ke "sekolah" saja.)
    "sekolah": (r"\bsekolah\b|\bmurid\b", ["school", "classroom", "schoolchair", "schooldesk", "chalkboard", "papan_tulis", "meja_guru", "bangku"]),
    "sungai_pantai": (r"\bdermaga\b|\bpantai\b|\bnelayan\b|\bperahu\b|\bsungai\b", ["pier", "boat", "canoe", "stilt", "water", "boulder", "coast", "pesisir", "kali", "tepi_kali", "perahu", "jembatan"]),
    "sawah_kebun": (r"\bsawah\b|\bkebun\b|\bpetani\b|\bpanen\b|\bsaung\b", ["bamboo", "mud", "fern", "shrub", "boulder", "sawah", "saung", "limasan", "kebun", "padi", "cangkul"]),
    "proyek": (r"\bproyek\b|\brenovasi\b|\btukang bangunan\b|\bkuli\b|\bkonstruksi\b|\bsemen\b", ["cement_bag", "barrier", "wetfloorsign", "generator", "hammer", "drill", "semen", "batako", "adukan"]),
}


def check_v3_anti_laziness_gates(slug: str, ep_dir: str, lines_json: str, legacy: bool = False) -> None:
    """Enforces all v3.1 + v3.2 + v3.3 Anti-LLM-Laziness & Cinematic Realism Hard Blockers on every new episode."""
    if legacy or slug in LEGACY_BUILTINS:
        print(f"[ANTI-LAZINESS] Legacy episode mode ('{slug}') — skipping v3.3 new-episode novelty locks.", flush=True)
        return

    script_txt = open(os.path.join(ep_dir, "SCRIPT.md"), "r", encoding="utf-8", errors="ignore").read().lower()
    world_txt = open(os.path.join(ep_dir, "world.ts"), "r", encoding="utf-8", errors="ignore")
    story_txt = open(os.path.join(ep_dir, "story.ts"), "r", encoding="utf-8", errors="ignore")
    bd_path = os.path.join(ep_dir, "breakdown.ts")
    bd_txt = open(bd_path, "r", encoding="utf-8", errors="ignore").read() if os.path.exists(bd_path) else ""
    site_path = os.path.join(ep_dir, "site.ts")
    site_txt = open(site_path, "r", encoding="utf-8", errors="ignore").read() if os.path.exists(site_path) else ""
    world_src = world_txt.read()
    story_src = story_txt.read()
    combined_lower = (world_src + "\n" + bd_txt + "\n" + site_txt).lower()

    errors: list[str] = []
    warnings: list[str] = []

    # L049 (corrected Stage 3, S5d/L084): [LEDGER_REPEAT_BLOCK] is a
    # BUILD-time gate and it is ALWAYS a hard error — the old code demoted
    # it to a warning once the episode had a voice (voice/words.json
    # exists, "archetype is FROZEN"). That demotion is exactly how
    # gang_padat_kota shipped 3x in a row: the repeat was discovered
    # after voicing and waved through. A repeat discovered late is a
    # ledger-staleness failure that must BLOCK preflight (fix the ledger
    # entry / rebuild the world) — never a warning. Voiced or not, a
    # repeated archetype or (archetype, mood) pair is a hard fail.
    # (The `voiced` variable is gone on purpose: nothing in this function
    # may branch on it anymore.)

    # 1. [LEDGER_REPEAT_BLOCK]: Require worldContext & forbid repeating last 2 episode archetypes
    if "worldContext:" not in bd_txt:
        errors.append("[LEDGER_REPEAT_BLOCK] breakdown.ts missing mandatory v3.1 `worldContext: { settingType, villageArchetype, primaryTimeMood, contextualStructures, cc0AssetsUsed, newAssetsAdded, surpriseDevices }`")
    else:
        arch_m = re.search(r'villageArchetype\s*:\s*["\']([^"\']+)["\']', bd_txt)
        mood_m = re.search(r'primaryTimeMood\s*:\s*["\']([^"\']+)["\']', bd_txt)
        cur_arch = arch_m.group(1) if arch_m else ""
        cur_mood = mood_m.group(1) if mood_m else ""
        ledger_path = os.path.join("experience", "anti_repetition_ledger.json")
        if cur_arch and os.path.exists(ledger_path):
            ledger = json.load(open(ledger_path, "r", encoding="utf-8"))
            recent = ledger.get("used_village_archetypes", [])[-2:]
            recent_arches = [r.get("archetype") for r in recent if r.get("episode") != slug]
            if cur_arch in recent_arches:
                errors.append(f"[LEDGER_REPEAT_BLOCK] villageArchetype={cur_arch!r} repeats one of the last 2 episodes ({recent_arches}) — pick an unused regional archetype!")
            recent_pairs = [(r.get("archetype"), r.get("time_of_day")) for r in recent if r.get("episode") != slug]
            if cur_mood and (cur_arch, cur_mood) in recent_pairs:
                errors.append(f"[LEDGER_REPEAT_BLOCK] (archetype, time_mood)=({cur_arch!r}, {cur_mood!r}) repeats recent episode!")

    # 2. [SCRIPT_TO_WORLD_FIT]: Dominant setting/domain keywords in SCRIPT.md MUST exist in world.ts/breakdown.ts
    for domain, (pat, req_tokens) in CONTEXT_DOMAIN_RULES.items():
        if len(re.findall(pat, script_txt)) >= 2:
            if not any(tok in combined_lower for tok in req_tokens):
                errors.append(
                    f"[SCRIPT_TO_WORLD_FIT] SCRIPT.md strongly references domain '{domain}' but world.ts/breakdown.ts lacks matching contextual structures/CC0 assets ({req_tokens[:5]}) — run `fetch_cc0_assets.py --auto-acquire \"{domain}\"` or build bespoke set!"
                )

    # 3. [NO_CLONE_HOUSES]: Block lazy copy-pasting of createPBRHouse loops/clones
    pbr_house_calls = len(re.findall(r"\bcreatePBRHouse\s*\(", world_src))
    if pbr_house_calls > 2 or ("createPBRHouse" in world_src and "for (" in world_src and "createVillageStreet" not in world_src and "createModularBuilding" not in world_src):
        errors.append(
            "[NO_CLONE_HOUSES] world.ts uses cloned createPBRHouse() boxes! Use createVillageStreet() / createModularBuilding() with >= 3 varied building kinds or bespoke contextual architecture."
        )

    # 4. [NOVELTY_AND_CC0_QUOTA]: Require active CC0 Blender-grade models/decals in world.ts
    uses_cc0 = bool(re.search(r"placeCC0Model|createPBRDecal|createVillageStreet|pickCC0Models", world_src))
    if not uses_cc0:
        errors.append(
            "[NOVELTY_AND_CC0_QUOTA] world.ts uses zero CC0 Poly Haven models or AmbientCG decals — integrate placeCC0Model() / createPBRDecal() / createVillageStreet() or fetch new CC0 assets via fetch_cc0_assets.py --auto-acquire!"
        )

    # 5. [V3_CRAFT_HARD_GATE]: Voice casting fit + >=4 camera angle families + >=1 cutaway + acting poses & idleBreath
    cast_res = subprocess.run([sys.executable, "scripts/tts_engine.py", lines_json, "--check-casting"], capture_output=True, text=True)
    if cast_res.returncode != 0:
        errors.append("[V3_CRAFT_HARD_GATE:VOICE_CAST_FIT] " + (cast_res.stdout.strip() or cast_res.stderr.strip()))

    cam_families = [
        ("high_leading", r"corridorPerspectiveShot"),
        ("low_hero", r"lowRevealShot|lowForegroundShot"),
        ("dutch", r"dutchActionShot|dutchReactionShot"),
        ("foreground_frame", r"foregroundFrameShot|parallaxRevealShot"),
        ("ots", r"overShoulderShot"),
        ("macro", r"macroInsertShot"),
        ("crane", r"craneSweepShot"),
        ("whip_pan", r"whipPanMix|crashZoomShot"),
        ("orbit_arc", r"orbitArcShot"),
        ("follow_track", r"followTrackShot"),
        ("speaker_mcu", r"speakerCloseShot|twoShotDialogue"),
        ("cutaway", r"cutawayBrollShot"),
    ]
    used_fams = [name for name, pat in cam_families if re.search(pat, story_src)]
    if len(used_fams) < 4:
        errors.append(f"[V3_CRAFT_HARD_GATE:CAMERA_ENTROPY] Only {len(used_fams)} camera grammar families used in story.ts ({used_fams}); need >= 4 distinct families!")
    if "cutaway" not in used_fams and "cutaway" not in story_src.lower():
        errors.append("[V3_CRAFT_HARD_GATE:CUTAWAY] Missing creative surprise Cutaway/B-roll shot (`cutawayBrollShot`) in story.ts!")

    # idleBreath may live in world.ts directly OR come from createMakeHero
    # (src/core/hero.ts applies idleBreath(t, seed) to every actor it
    # builds, listeners included) — string presence in world.ts alone
    # false-failed episodes on the hero path (meteran-di-kamar-emak).
    if "idleBreath" not in world_src and "createMakeHero" not in world_src:
        errors.append("[V3_CRAFT_HARD_GATE:ZERO_STASIS] world.ts missing `idleBreath()` (and no createMakeHero hero path) — listeners must never freeze dead!")
    acting_poses = set(re.findall(
        r"arms_crossed|lean_work|two_hand_hold|gossip_whisper|shrug|head_scratch|hands_up_shock|facepalm|laugh_bounce|peek_lean",
        world_src,
    ))
    if len(acting_poses) < 3:
        errors.append(f"[V3_CRAFT_HARD_GATE:ACTING_VARIETY] Only {len(acting_poses)} expressive ArmPose states used in world.ts ({sorted(acting_poses)}); need >= 3!")

    # 6. v3.2 + v3.3 Systemic Prevention Hard Gates (enforced on ALL new episodes!)
    # 6a. [V3.2_SIGNAGE_ANTI_CLONE] & [V3.3_NO_GREEN_WHITE_SIGN]: Ban legacy green-white boards permanently!
    if "signBoardTex(" in world_src and "style:" not in world_src:
        errors.append(
            "[V3.2_SIGNAGE_ANTI_CLONE] world.ts calls signBoardTex() without explicit `style:` (spanduk_warung / papan_kayu_cat / papan_kapur / seng_jadul / neon_box / poster_kertas / plat_nomor_rumah) — identical boards are forbidden!"
        )
    if re.search(r'["\'](plang_rt_rw|classic_enamel)["\']', world_src + "\n" + bd_txt):
        errors.append(
            "[V3.3_NO_GREEN_WHITE_SIGN] Legacy green-white sign style ('plang_rt_rw' / 'classic_enamel') is permanently banned in v3.3 — use papan_kayu_cat, spanduk_warung, poster_kertas, plat_nomor_rumah, papan_kapur, seng_jadul, or neon_box!"
        )
    if "worldContext:" in bd_txt and "signStylesUsed:" not in bd_txt:
        errors.append(
            "[V3.2_SIGNAGE_ANTI_CLONE] breakdown.ts worldContext missing `signStylesUsed: [...]` — declare non-cloned signage styles explicitly!"
        )

    # 6b. [V3.2_ROAD_ZONING]: Any street world MUST use roadside zoning (`roadZoningApplied: true` + `hazardCorridors`)
    if "createVillageStreet(" in world_src:
        if "roadZoningApplied: true" not in bd_txt or "hazardCorridors:" not in bd_txt:
            errors.append(
                "[V3.2_ROAD_ZONING] world.ts uses createVillageStreet() but breakdown.ts lacks `roadZoningApplied: true` + `hazardCorridors` — buildings MUST sit on roadside lots (use `reserveHeroLot`), NEVER mid-road!"
            )

    # 6c. [V3.2_PROP_CULTURAL_FIT]: Block Western cafe / crosswalk decals inside rural kampung archetypes
    arch_m2 = re.search(r'villageArchetype\s*:\s*["\']([^"\']+)["\']', bd_txt)
    arch_val = arch_m2.group(1) if arch_m2 else ""
    if arch_val in ("kampung_jawa_tradisional", "desa_lereng_gunung", "kampung_pesisir_panggung"):
        for bad_k, reason in (
            ("coffeecart_01", "European espresso cart clashes with rural Indonesian kampung"),
            ("roadlines022a", "Yellow highway crosswalk strips clash with rural kampung alley"),
            ("gothic_coffee_table", "Gothic table clashes with rural Indonesian interior"),
        ):
            if bad_k in world_src:
                errors.append(f"[V3.2_PROP_CULTURAL_FIT] '{bad_k}' used in '{arch_val}' ({reason}) — swap for authentic local prop!")

    # 6d. [V3.2_ROOM_NO_DOUBLE_FURNITURE]: Never stack CC0 sofa/table/TV on top of default living_room createPBRRoomKit!
    if "createPBRRoomKit(" in world_src and any(k in world_src for k in ("sofa_01", "coffeetable_01", "television_01")):
        if 'roomType: "empty_shell"' not in world_src and 'roomType: "bedroom"' not in world_src and "createPBRRoomShell(" not in world_src:
            errors.append(
                "[V3.2_ROOM_NO_DOUBLE_FURNITURE] world.ts adds CC0 sofa/table/TV on default living_room createPBRRoomKit() — use `createPBRRoomShell({ roomType: \"empty_shell\" })` or `roomType: \"bedroom\"`!"
            )

    # 6e. [V3.2_ORGANIC_SFX_REALISM]: Commercial-safe CC0 SFX & nuanced real_world vs comedic_gag audit
    plan_json_path = os.path.join(ep_dir, "audio", "audio_plan.json")
    if os.path.exists(plan_json_path):
        sfx_res = subprocess.run(
            [sys.executable, "scripts/fetch_cc0_sfx.py", "--check-plan", plan_json_path, "--strict"],
            capture_output=True, text=True,
        )
        if sfx_res.returncode != 0:
            errors.append("[V3.2_ORGANIC_SFX_REALISM] " + (sfx_res.stdout.strip() or sfx_res.stderr.strip()))

    # 6f. [V3.3_HANDHELD_2D_ONLY]: ALL character-held / interactive props MUST be 2D-welded (`HeldProp` in toon.ts), ZERO 3D floating socket props!
    if "attachPropToActorSocket(" in world_src:
        errors.append(
            "[V3.3_HANDHELD_2D_ONLY] world.ts uses deprecated 3D `attachPropToActorSocket()` — ALL character-held props (bucket, megaphone, lantern, mallet, broom, bag, tray, spatula, rod) MUST be drawn in 2D via `HeldProp` in `toon.ts` (`bodyFront`/`bodySide`/`bodyBack`) so they stay 100% hand-welded with zero floating!"
        )

    if warnings:
        print("[ANTI-LAZINESS WARN]\n  - " + "\n  - ".join(warnings), flush=True)
    if errors:
        raise RuntimeError("V3.3 ANTI-LAZINESS & REALITY PREFLIGHT BLOCKED:\n  - " + "\n  - ".join(errors))
    print(f"[ANTI-LAZINESS PASS] v3.3 Ledger, 2D-Welded Props, Zero Green-White Signs, Road Zoning, Cultural Fit, Room Shell, Organic/Comedic SFX, Voice Casting, {len(used_fams)} camera families & {len(acting_poses)} acting poses OK!", flush=True)


def check_preflight(slug: str, comp: str, rebuild_audio: bool = False, legacy: bool = False, parallel_gates: bool = False, user_override: str | None = None) -> tuple[float, int, bool]:
    # Preflight waiver escape (2026-12-10, biji-kurma): --user-override previously only covered the stills
    # checklist + edu-cutaway frame gate (consulted AFTER preflight passed), so a red unified preflight
    # (21/29, 8 gates triaged as artifacts/declared exemptions) could never reach dispatch at all.
    # With user_override set, a failing unified preflight is recorded as WAIVED (loud log + render_trigger.json)
    # and dispatch proceeds — the failing gates are waived, not passed. tsc/eslint/subtitles/anti-laziness
    # still fail hard. Returns (dur, total_frames, preflight_waived).
    ep_dir = os.path.join("src", "series", slug)
    lines_json = os.path.join(ep_dir, "voice", "lines.json")
    voice_wav = os.path.join(ep_dir, "voice", "voice.wav")
    words_json = os.path.join(ep_dir, "voice", "words.json")
    plan_json = os.path.join(ep_dir, "audio", "audio_plan.json")
    mix_wav = os.path.join(ep_dir, "audio", "mix.wav")

    required = [
        os.path.join(ep_dir, "SCRIPT.md"),
        lines_json,
        plan_json,
        os.path.join(ep_dir, "story.ts"),
        os.path.join(ep_dir, "world.ts"),
    ]
    missing = [p for p in required if not os.path.exists(p)]
    if missing:
        raise RuntimeError(f"Missing episode files: {missing}")

    root_tsx = open("src/Root.tsx", "r", encoding="utf-8").read()
    if f'id="{comp}"' not in root_tsx and f"id='{comp}'" not in root_tsx:
        raise RuntimeError(f"Composition '{comp}' is not registered in src/Root.tsx")

    # Voice Direction v2 (config/voice_direction.json): every non-legacy episode is directed per line (emotion/energy/pace/intent),
    # compiled deterministically, and synthesized with ElevenLabs only. The legacy path below is frozen for pre-v2 episodes.
    import voice_direction as VD

    voice_legacy = legacy or slug in LEGACY_BUILTINS or slug in VD.legacy_slugs()
    ep_lines = json.load(open(lines_json, "r", encoding="utf-8-sig"))
    voice_v2 = VD.is_v2(ep_lines)
    if not voice_v2 and not voice_legacy:
        raise RuntimeError(
            "[VOICE_DIRECTION_VERSION] lines.json is not Voice Direction v2. New episodes must use direction_version 2 "
            "(per-line emotion/energy/pace/intent). See .agents/skills/toon-3d-story-shorts/references/VOICE_DIRECTION.md "
            "and run `python scripts/voice_direction.py --brief`."
        )
    if voice_v2:
        vd_res = subprocess.run([sys.executable, "scripts/voice_direction.py", "check", lines_json], capture_output=True, text=True, encoding="utf-8")
        if vd_res.returncode != 0:
            raise RuntimeError("[VOICE_DIRECTION] " + (vd_res.stdout.strip() or vd_res.stderr.strip()))
        meta_json = os.path.join(ep_dir, "voice", "voice_meta.json")
        absent = [p for p in (voice_wav, words_json, meta_json) if not os.path.exists(p)]
        if rebuild_audio or absent:
            # Never synthesize implicitly: it spends ElevenLabs credits and must never fall back to Edge.
            raise RuntimeError(
                "[VOICE_NOT_GENERATED] Voice Direction v2 audio is generated explicitly (ElevenLabs credits), never during preflight:\n"
                f"  python scripts/tts_engine.py {lines_json} --engine elevenlabs --out-wav {voice_wav} --out-words {words_json}"
                + (f"\n  missing: {absent}" if absent else "")
            )
    elif rebuild_audio or not os.path.exists(voice_wav) or not os.path.exists(words_json) or os.path.getsize(voice_wav) < 1024:
        run([sys.executable, "scripts/tts_engine.py", lines_json, "--engine", "edge", "--out-wav", voice_wav, "--out-words", words_json])

    words = json.load(open(words_json, "r", encoding="utf-8-sig"))
    if len(words) < 10:
        raise RuntimeError(f"words.json too short ({len(words)} words)")

    speech_span = max(0.1, float(words[-1]["e"]) - float(words[0]["s"]))
    wps = len(words) / speech_span
    max_gap = max((float(words[i]["s"]) - float(words[i - 1]["e"]) for i in range(1, len(words))), default=0.0)
    speakers = sorted({w.get("speaker", "narrator") for w in words})
    print(f"[CHECK PACING] {wps:.2f} words/s | max_gap={max_gap:.2f}s | speakers={speakers}", flush=True)
    if voice_v2:
        # Acting gate: audio must follow the direction (tempo spread per emotion, declared pauses, pace, runtime, speed band).
        # The old "wps >= 2.85 / gap <= 0.55" gate is gone for v2: it rewarded speeding the voice up until everything sounded rushed.
        run([sys.executable, "scripts/qa_voice_acting.py", slug])
    else:
        # Legacy pacing gate (frozen): reference 3.0+ words/sec & max dead-air gap
        if wps < 2.85:
            raise RuntimeError(f"Speech pacing too slow/robotic ({wps:.2f} words/s < 2.85). Tighten pauses or lines.json prosody.")
        if max_gap > 0.55:
            raise RuntimeError(f"Dead air gap detected in voiceover ({max_gap:.2f}s > 0.55s). Trim pause in lines.json.")

    # Shot pacing gate (no long static > 5.0s shots without cuts/reframes)
    story_txt = open(os.path.join(ep_dir, "story.ts"), "r", encoding="utf-8").read()
    shot_pairs = re.findall(r"\{\s*id:\s*\d+\s*,\s*a:\s*(\d+)\s*,\s*b:\s*(\d+|TOTAL)", story_txt)
    if shot_pairs:
        total_match = re.search(r"export const TOTAL\s*=\s*(\d+)", story_txt)
        total_f = int(total_match.group(1)) if total_match else 1800
        long_shots = []
        for sa, sb in shot_pairs:
            fa = int(sa)
            fb = total_f if sb == "TOTAL" else int(sb)
            sec = (fb - fa) / 30.0
            if sec > 6.5:
                long_shots.append(f"{sec:.1f}s")
        print(f"[CHECK SHOTS] count={len(shot_pairs)} | shots>6.5s={long_shots or 'none'}", flush=True)

    if rebuild_audio or not os.path.exists(mix_wav) or os.path.getsize(mix_wav) < 1024:
        run([sys.executable, "scripts/audio_core/hybrid_mix.py", "--plan", plan_json, "--voice", voice_wav, "--words", words_json, "--out", mix_wav])

    dur = ffprobe_duration(mix_wav)
    ebur = subprocess.run(
        ["ffmpeg", "-i", mix_wav, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    ).stderr
    summary_tail = ebur[ebur.rfind("Summary:"):]
    m_i = re.search(r"I:\s*(-?\d+\.\d+)\s*LUFS", summary_tail)
    lufs = float(m_i.group(1)) if m_i else -99.0
    print(f"[CHECK AUDIO] duration={dur:.2f}s words={len(words)} loudness={lufs:.2f} LUFS", flush=True)
    if dur < 15.0 or not (-17.0 <= lufs <= -12.0):
        raise RuntimeError(f"Audio QA failed: dur={dur:.2f}s, lufs={lufs:.2f}")

    # Unified single-process Node preflight orchestrator runs all JS QA gates cleanly in one V8 process
    # (qa_camera.mjs, qa_edu_cutaway.mjs, qa_occlusion.mjs, qa_sightline.mjs, qa_contract.mjs, qa_scene_physics.mjs,
    # qa_rider_grip.mjs, qa_wide_readability.mjs, qa_prop_readability.mjs, qa_breakdown.mjs, qa_world_audit.mjs,
    # qa_world_collapse.mjs, qa_set_logic.mjs, qa_set_novelty.mjs, qa_archetype.mjs, qa_scale.mjs, qa_transitions.mjs,
    # qa_blueprint.mjs, qa_story_variety.mjs, qa_far_field.mjs, qa_cast_gender.mjs, qa_site_plan.mjs, qa_floor_plan.mjs,
    # qa_lipsync.mjs, qa_shot_contrast.mjs) in parallel with tsc, eslint, and subtitle test.
    preflight_waived = False
    # G2 real face probe (2026-12-11, gate pra-render): ray-casts each actor's TRUE head
    # polygon in the real world.update() staging. qa_sightline aims at guessed face points
    # and PASSED Ep6 S1/S4/S5 (bench over Kang Udin's eyes) and Ep3 S16-S18 (etalase over
    # Bu Ratna's face); this gate fails both. It is a HARD gate like tsc: --user-override
    # does NOT waive it. An intended cover is waived per shot with FACE_PROBE_WAIVERS in
    # the episode's story.ts (needs a reason). Legacy episodes run it in report mode.
    # config/prerender_gates.json enforce is PER GATE since 2026-12-12
    # (enforce.qa_face_probe); legacy boolean enforce still accepted.
    # enforce.qa_face_probe=true since the headless CC0 stub landed:
    # the probe now returns real PASS/FAIL (Ep1/Ep6 exit 1 with real
    # FACE_BLOCKED findings), not exit-2 build errors. --legacy still
    # runs it in report mode. NOTE: the 10 delivered Season C slugs are
    # report-only in preflight_unified, but here they block unless
    # --legacy is passed (no private slug list in this file) — fix the
    # episode, waive per shot, or pass --legacy for a re-render.
    try:
        with open("config/prerender_gates.json", "r", encoding="utf-8") as fh:
            _enforce = json.load(fh).get("enforce")
        gates_enforced = _enforce is True or (
            isinstance(_enforce, dict) and _enforce.get("qa_face_probe") is True
        )
    except (OSError, ValueError):
        gates_enforced = False
    face_probe_cmd = ["node", "scripts/qa_face_probe.mjs", "--slug", slug] + (["--report"] if (legacy or not gates_enforced) else [])
    if parallel_gates:
        run(face_probe_cmd)
        # Optional legacy individual subprocess fan-out when `--preflight-parallel` is explicitly passed
        run(["node", "scripts/test_subtitles.mjs", words_json])
        run(["npx", "tsc", "--noEmit"])
        run(["npx", "eslint", "src/core", "--ignore-pattern", "src/core/paper*.ts", ep_dir, "src/Root.tsx"])
        gate_cmds: list[list[str]] = [
            ["node", "scripts/qa_camera.mjs", os.path.join(ep_dir, "story.ts")],
            ["node", "scripts/qa_edu_cutaway.mjs", slug],
            ["node", "scripts/qa_occlusion.mjs", os.path.join(ep_dir, "story.ts")],
            ["node", "scripts/qa_sightline.mjs", os.path.join(ep_dir, "story.ts")],
            ["node", "scripts/qa_contract.mjs"],
            # Slug mode (2026-12-12): without it this only audited its
            # own fixtures. In this opt-in parallel fan-out a legacy
            # episode's real overlap FAIL blocks here (waivable via
            # --user-override); the unified path report-onlys Season C.
            ["node", "scripts/qa_scene_physics.mjs", slug],
            ["node", "scripts/qa_rider_grip.mjs"],
            ["node", "scripts/qa_wide_readability.mjs", "--slug", slug],
            ["node", "scripts/qa_prop_readability.mjs", "--slug", slug],
            ["node", "scripts/qa_breakdown.mjs", os.path.join(ep_dir, "breakdown.ts")] if os.path.exists(os.path.join(ep_dir, "breakdown.ts")) else ["node", "scripts/qa_breakdown.mjs"],
            ["node", "scripts/qa_transitions.mjs", os.path.join(ep_dir, "story.ts")],
            ["node", "scripts/qa_lipsync.mjs", ep_dir] + (["--grandfathered"] if legacy else []),
            ["node", "scripts/qa_shot_contrast.mjs", ep_dir.replace("\\", "/").rstrip("/") + "/story.ts"] + (["--grandfathered"] if legacy else []),
        ]
        try:
            run_gates_parallel(gate_cmds)
        except RuntimeError as e:
            if not user_override:
                raise
            preflight_waived = True
            print(f"[PREFLIGHT_WAIVED] {e} -> USER OVERRIDE: {user_override!r} — proceeding to dispatch; failing gates are WAIVED, not passed. Triage: comms/muse.md + story.ts waivers.", flush=True)
        check_v3_anti_laziness_gates(slug, ep_dir, lines_json, legacy=legacy)
    else:
        check_v3_anti_laziness_gates(slug, ep_dir, lines_json, legacy=legacy)
        unified_cmd = [
            "node",
            "scripts/preflight_unified.mjs",
            "--slug",
            slug,
            "--no-face-probe",
            *(["--legacy"] if legacy else []),
        ]
        with ThreadPoolExecutor(max_workers=4) as pool:
            f_sub = pool.submit(run, ["node", "scripts/test_subtitles.mjs", words_json])
            f_unified = pool.submit(run, unified_cmd)
            f_tsc = pool.submit(run, ["npx", "tsc", "--noEmit"])
            f_eslint = pool.submit(run, ["npx", "eslint", "src/core", "--ignore-pattern", "src/core/paper*.ts", ep_dir, "src/Root.tsx"])
            f_face = pool.submit(run, face_probe_cmd)
            for fut in (f_sub, f_unified, f_tsc, f_eslint, f_face):
                if fut is f_unified and user_override:
                    try:
                        fut.result()
                    except Exception as e:
                        preflight_waived = True
                        print(f"[PREFLIGHT_WAIVED] preflight_unified.mjs FAILED ({e}) -> USER OVERRIDE: {user_override!r} — proceeding to dispatch; failing gates are WAIVED, not passed. Failing gate names are in the preflight output above. Triage: comms/muse.md + story.ts waivers.", flush=True)
                else:
                    fut.result()
    if preflight_waived:
        print("[PREFLIGHT WAIVED] unified preflight had failing gates (see [PREFLIGHT_WAIVED] above) — proceeding under USER OVERRIDE; tsc/eslint/subtitles/anti-laziness/face probe still passed.", flush=True)
    else:
        print("[PREFLIGHT PASS] TypeScript, ESLint, Face Probe (G2), Blueprint, Lipsync, Prop Contract, StoryBreakdown, World Audit, Set Logic, World Collapse Guard, Archetype Structure, Scale, Transitions, Anti-Laziness v3.3, Subtitle CSS, Camera Diversity, Shot Contrast, Story Variety, Far-Field Silhouettes, Cast Gender, TTS, & -14 LUFS verified!", flush=True)
    # Frame count MUST match the composition (story.ts TOTAL), not the
    # audio duration rounded: mix 65.32 s -> round(65.32*30) = 1960, but
    # the composition is 1959f (TOTAL, floor of the voice timeline), so a
    # render dispatched with frame_end=1959 asked Remotion for frame 1959
    # (valid 0..1958) and shard 19 died instantly (run 47877941845).
    # Fall back to round(dur*30) only when TOTAL cannot be parsed.
    total_match = re.search(r"export const TOTAL\s*=\s*(\d+)", story_txt)
    total_frames = int(total_match.group(1)) if total_match else int(round(dur * 30))
    if total_frames != int(round(dur * 30)):
        print(f"[FRAME_COUNT] story TOTAL={total_frames}f vs audio round(dur*30)={int(round(dur * 30))} — using story TOTAL (composition is the truth)", flush=True)
    return dur, total_frames, preflight_waived


def resolve_prev_episode(slug: str):
    """Previous shipped episode (S7 comparison frame): the last entry in
    experience/episodes.jsonl that is not this slug, with local stills +
    story.ts. Returns (prev_slug, stills_dir, story_path) or None when
    there is no previous episode or its stills are unavailable locally
    (first episode, or out/qa cleaned) — the caller then warns instead
    of enforcing the comparison frame at sheet-build time (the stills
    checklist still requires a comparison verdict before render)."""
    eps_path = os.path.join("experience", "episodes.jsonl")
    if not os.path.exists(eps_path):
        return None
    prev = None
    for line in open(eps_path, encoding="utf-8"):
        line = line.strip()
        if not line:
            continue
        try:
            rec = json.loads(line)
        except json.JSONDecodeError:
            continue
        if rec.get("episode_id") and rec["episode_id"] != slug:
            prev = rec["episode_id"]
    if not prev:
        return None
    stills_dir = os.path.join("out", "qa", prev, "stills")
    story_path = os.path.join("src", "series", prev, "story.ts")
    if not os.path.isdir(stills_dir) or not glob.glob(os.path.join(stills_dir, "*.jpg")) or not os.path.exists(story_path):
        print(f"[COMPARE] Previous episode '{prev}' found but its local stills/story are unavailable — build the grid with an explicit --compare frame before presenting it as QA.", flush=True)
        return None
    return prev, stills_dir, story_path


# Parallel renders (2026-12-06, user: "pakai repo utama ... memanfaatkan 40 kompornya"): every agent renders in THIS
# repo at the same time. GitHub runs up to ACTIONS_POOL jobs at once for the whole account (Pro = 40); more queue at
# GitHub and start as slots free. No global "one render at a time" lock any more: each dispatch finds its OWN run by
# dispatch_id ([RUN_NOT_FOUND]) and a render sizes its shards from the free slots (render_shards()).
ACTIONS_POOL = int(os.environ.get("ACTIONS_POOL", "40"))
# Default cap stays 20 shards/video; RENDER_MAX_SHARDS raises it only when a
# dispatch explicitly sets it (user override 2026-12-19: 40 shards for the
# Sangkuriang flat-story render). The workflow plan clamp mirrors this at 40.
MAX_SHARDS = int(os.environ.get("RENDER_MAX_SHARDS", "20"))

# B2 (Fase 1 quick wins, L-MUS-014) — parallel stills dispatches (matrix 6 since 2026-12-08, was 3).
# 1 = legacy single dispatch. The workflow file needs NO change: each dispatch
# is a separate run of render-stills.yml with its own frame chunk.
STILLS_JOBS = 6

# Fase 0 (P3 proof set): --stage proof-stills renders only the 9-12 key
# frames selected by scripts/proof_set.mjs (1-2 render-stills.yml jobs,
# not 6). proof_set_trigger.json (ditulis proof_set.mjs decideRender())
# adalah jalur BARU menuju render; jalur checklist penuh tetap ada.
PROOF_SET_MAX_JOBS = 2
PROOF_SET_JSON = "proof_set.json"
PROOF_SET_TRIGGER_JSON = "proof_set_trigger.json"


def trigger_and_wait_workflow(workflow: str, fields: dict[str, str], poll_sec: int = 12, ref: str | None = None) -> str:
    """Dispatch a workflow and wait for THIS dispatch's run. Every dispatch carries a unique dispatch_id that the
    workflow puts in its run-name; the run is found by that id, never as "the newest run" (with parallel lanes the
    newest run can be another agent's: it would wait on, download and judge someone else's stills or video)."""
    import uuid
    dispatch_id = f"{os.environ.get('AGENT_ID', 'unknown')}-{uuid.uuid4().hex[:12]}"
    fields = {**fields, "dispatch_id": dispatch_id}
    cmd = ["gh", "workflow", "run", workflow]
    if ref:
        cmd += ["--ref", ref]
    for k, v in fields.items():
        cmd += ["-f", f"{k}={v}"]
    run(cmd)
    info = None
    for _ in range(30):
        time.sleep(4)
        list_cmd = ["gh", "run", "list", "--workflow", workflow, "--limit", "30", "--json", "databaseId,displayTitle,url"]
        hits = [r for r in json.loads(subprocess.check_output(list_cmd, text=True)) if dispatch_id in (r.get("displayTitle") or "")]
        if hits:
            info = hits[0]
            break
    if not info:
        raise RuntimeError(f"[RUN_NOT_FOUND] no {workflow} run titled with dispatch_id {dispatch_id} after 120 s "
                           "FIX: the workflow needs input dispatch_id and a run-name containing it")
    run_id = str(info["databaseId"])
    print(f"[GH ACTIONS] Started {workflow} run_id={run_id} dispatch_id={dispatch_id} ({info['url']})", flush=True)

    gh_err = 0
    while True:
        try:
            cur = json.loads(subprocess.check_output(
                ["gh", "run", "view", run_id, "--json", "status,conclusion,url"], text=True
            ))
            gh_err = 0
        except (subprocess.CalledProcessError, json.JSONDecodeError) as exc:
            gh_err += 1
            print(f"[GH ACTIONS WARN] transient poll error ({gh_err}/5) on run {run_id}: {exc}", flush=True)
            if gh_err >= 5:
                raise
            time.sleep(poll_sec)
            continue
        status = cur["status"]
        conclusion = cur.get("conclusion")
        print(f"[GH ACTIONS] run {run_id}: status={status} conclusion={conclusion}", flush=True)
        if status == "completed":
            if conclusion != "success":
                raise RuntimeError(f"Workflow {workflow} run {run_id} failed with conclusion={conclusion}: {cur['url']}")
            return run_id
        time.sleep(poll_sec)


def busy_jobs() -> int:
    """Jobs of this repo's active runs that hold or wait for a runner. A render that has not expanded its shard matrix
    yet counts as a full render (it is about to take MAX_SHARDS + stitch)."""
    total = 0
    for status in ("in_progress", "queued"):
        runs = json.loads(subprocess.check_output(
            ["gh", "run", "list", "--status", status, "--limit", "50", "--json", "databaseId,workflowName"], text=True))
        for r in runs:
            jobs = json.loads(subprocess.check_output(
                ["gh", "api", f"repos/{{owner}}/{{repo}}/actions/runs/{r['databaseId']}/jobs?per_page=100",
                 "--jq", "[.jobs[] | {name, status}]"], text=True))
            open_jobs = [j for j in jobs if j["status"] != "completed"]
            if "sharded" in r["workflowName"] and not any(j["name"].startswith("render") for j in jobs):
                total += MAX_SHARDS + 1
            else:
                total += len(open_jobs)
    return total


def render_shards(requested: int | None = None) -> int:
    """Shards for a full render from the FREE slots of the account pool. Free >= 10: take them (max 20, keep 2 for
    plan + stitch) and run beside the other agents' renders. Free < 10: take 20 anyway; GitHub queues the shards and
    starts each as soon as another render's runner frees, so no slot sits idle and nobody waits for a whole render."""
    if requested:
        return max(1, min(MAX_SHARDS, requested))
    try:
        busy = busy_jobs()
    except (subprocess.CalledProcessError, json.JSONDecodeError) as exc:
        print(f"[RENDER_SHARDS] could not count busy jobs ({exc}); using {MAX_SHARDS}", flush=True)
        return MAX_SHARDS
    free = ACTIONS_POOL - busy
    shards = min(MAX_SHARDS, free - 2) if free >= 10 else MAX_SHARDS
    print(f"[RENDER_SHARDS] pool {ACTIONS_POOL}, busy {busy}, free {free} -> {shards} shards", flush=True)
    return shards


# L131 (camera/framing/occlusion root-cause fix, task F): the old default
# --frames "30,360,780,1200,1620" rendered 5 stills for a 21-shot episode
# at 540x960 — 14 shots had NO still at all and the 7 that did were a
# single mid-shot frame, so lean crops (S4 u->1), crash-zoom snaps and
# end-of-shot occlusions shipped unseen. Stills are now generated from
# the story itself: mid-shot for EVERY shot, plus u~=0.05 / u~=0.95 for
# shots whose camera moves (drift/parallax/crane/orbit/crash/follow/
# sliding/dolly). An explicit --frames still wins when given.
MOVING_CAMERA_HELPERS = (
    "crashZoomShot", "orbitArcShot", "followTrackShot", "parallaxRevealShot",
    "craneSweepShot", "driftCam", "slidingShot", "dollyShot",
)


def split_frames(frames_arg: str, n: int) -> list[str]:
    """Split a comma-separated frame list into n contiguous chunks (drops empties)."""
    frames = [f for f in (s.strip() for s in frames_arg.split(",")) if f]
    if n <= 1 or len(frames) <= 1:
        return [",".join(frames)] if frames else []
    size = (len(frames) + n - 1) // n
    return [",".join(frames[i:i + size]) for i in range(0, len(frames), size)]


def dispatch_stills_parallel(comp: str, frames_arg: str, jobs: int = STILLS_JOBS) -> list[str]:
    """Dispatch render-stills.yml in `jobs` parallel runs (one frame chunk each) and
    wait for all of them. Each call to trigger_and_wait_workflow generates its own
    dispatch_id, so parallel lanes never wait on each other's runs. Returns the
    list of run_ids (one per chunk)."""
    from concurrent.futures import ThreadPoolExecutor
    chunks = split_frames(frames_arg, jobs)
    with ThreadPoolExecutor(max_workers=len(chunks)) as pool:
        futures = [
            pool.submit(trigger_and_wait_workflow, "render-stills.yml", {
                "comp": comp,
                "frames": chunk,
                "scale": "1",
            }, poll_sec=10)
            for chunk in chunks
        ]
        return [f.result() for f in futures]


def stills_frames_for_slug(slug: str) -> str:
    story_path = os.path.join("src", "series", slug, "story.ts")
    with open(story_path, encoding="utf-8") as fh:
        txt = fh.read()
    shots = []
    total_m = re.search(r"(?:const|let|var)\s+TOTAL\s*=\s*(\d+)", txt)
    total_frames = int(total_m.group(1)) if total_m else None
    for m in re.finditer(r"\{\s*id:\s*(\d+)[^}]*?a:\s*(\d+)[^}]*?b:\s*(\d+|TOTAL)", txt):
        b_raw = m.group(3)
        b_val = total_frames if b_raw == "TOTAL" else int(b_raw)
        if b_val is None:
            raise RuntimeError(f"Shot {m.group(1)} ends at TOTAL but no TOTAL const found in {story_path}")
        shots.append((int(m.group(1)), int(m.group(2)), b_val))
    if not shots:
        raise RuntimeError(f"No SHOTS parsed from {story_path} — cannot auto-generate stills frames")
    # Per-shot camera blocks: `case N:` ... next case/default, plus
    # `shotId === N` blocks inside `default:` (shots 20/21 in hampir-menang).
    blocks = {}
    for m in re.finditer(r"case\s+(\d+)\s*:", txt):
        end = txt.find("case ", m.end())
        end2 = txt.find("default:", m.end())
        end = min([e for e in (end, end2, len(txt)) if e != -1])
        blocks[int(m.group(1))] = txt[m.end():end]
    for m in re.finditer(r"shotId\s*===\s*(\d+)", txt):
        end = txt.find("shotId ===", m.end())
        end = len(txt) if end == -1 else end
        blocks[int(m.group(1))] = txt[m.end():end]
    frames: set[int] = set()
    moving = 0
    for shot_id, a, b in sorted(shots):
        span = max(1, b - a)
        mid = (a + b) // 2
        frames.add(mid)
        body = blocks.get(shot_id, "")
        is_moving = any(h in body for h in MOVING_CAMERA_HELPERS) or shot_id not in blocks
        if is_moving:
            moving += 1
            u05 = min(mid - 1, a + max(1, round(0.05 * span)))
            u95 = max(mid + 1, b - 1 - max(0, round(0.05 * span)))
            frames.add(max(a, u05))
            frames.add(min(b - 1, u95))
    frames = sorted(f for f in frames if f >= 0)
    print(f"[STILLS_COVERAGE] {len(shots)} shots, {moving} moving-camera -> {len(frames)} frames: {','.join(map(str, frames))}", flush=True)
    return ",".join(map(str, frames))


# ---------------------------------------------------------------------------------------------------------------
# Fase 0 (P3 proof set): --stage proof-stills + jalur render baru.
# Proof set = 9-12 frame kunci (bukti clue, bantahan, freeze CTA, cutaway
# teks, transisi paling berisiko) yang dipilih scripts/proof_set.mjs dari
# SHOTS + STORY_BEATS — bukan sampling buta. Modul .mjs itu TIDAK diubah
# di sini; Python ini hanya memanggil CLI-nya dan mem-parse stdout-nya.
# ---------------------------------------------------------------------------------------------------------------

def proof_set_shot_ranges(slug: str) -> dict[int, tuple[int, int]]:
    """Rentang [a, b) tiap shot dari story.ts (regex yang sama dengan
    stills_frames_for_slug, termasuk b=TOTAL). Dipakai untuk menghitung u
    tiap frame proof set."""
    story_path = os.path.join("src", "series", slug, "story.ts")
    txt = open(story_path, encoding="utf-8").read()
    total_m = re.search(r"(?:const|let|var)\s+TOTAL\s*=\s*(\d+)", txt)
    total_frames = int(total_m.group(1)) if total_m else None
    ranges: dict[int, tuple[int, int]] = {}
    for m in re.finditer(r"\{\s*id:\s*(\d+)[^}]*?a:\s*(\d+)[^}]*?b:\s*(\d+|TOTAL)", txt):
        b_raw = m.group(3)
        b_val = total_frames if b_raw == "TOTAL" else int(b_raw)
        if b_val is None:
            raise RuntimeError(f"Shot {m.group(1)} ends at TOTAL but no TOTAL const found in {story_path}")
        ranges[int(m.group(1))] = (int(m.group(2)), b_val)
    return ranges


def select_proof_set(slug: str) -> tuple[str, list[dict]]:
    """Jalankan `node scripts/proof_set.mjs --slug <slug>`, parse stdout-nya
    (baris detail `S<id> f<frame> [<kategori>] <subject> — <alasan>`; fallback
    ke baris ringkasan `S<id>@f<frame>(<kategori>)`), tulis
    out/qa/<slug>/proof_set.json. Mengembalikan (path, frames) — frames:
    [{shotId, frame, u, category, reason, subject}]."""
    res = subprocess.run(["node", "scripts/proof_set.mjs", "--slug", slug],
                         capture_output=True, text=True, check=False)
    if res.stdout.strip():
        print(res.stdout, end="", flush=True)
    if res.stderr.strip():
        print(res.stderr, end="", flush=True)
    if res.returncode != 0:
        raise RuntimeError(f"[PROOF_SET] proof_set.mjs --slug {slug} exit {res.returncode} — perbaiki story.ts/breakdown.ts dulu")
    frames: dict[int, dict] = {}
    for line in res.stdout.splitlines():
        m = re.match(r"\s*S(\d+)\s+f(\d+)\s+\[([^\]]+)\]\s*(.*?)\s+—\s+(.*)$", line)
        if m:
            shot_id, frame, cat = int(m.group(1)), int(m.group(2)), m.group(3)
            subject = (m.group(4) or "").strip() or None
            frames[shot_id] = {"shotId": shot_id, "frame": frame, "category": cat,
                               "reason": m.group(5).strip(), "subject": subject}
    if not frames:
        for line in res.stdout.splitlines():
            for sm in re.finditer(r"S(\d+)@f(\d+)\(([^)]+)\)", line):
                shot_id, frame, cat = int(sm.group(1)), int(sm.group(2)), sm.group(3)
                frames.setdefault(shot_id, {"shotId": shot_id, "frame": frame, "category": cat,
                                            "reason": "", "subject": None})
    if not frames:
        raise RuntimeError(f"[PROOF_SET] tidak ada frame ter-parse dari output proof_set.mjs untuk {slug}")
    ranges = proof_set_shot_ranges(slug)
    out_frames = []
    for f in sorted(frames.values(), key=lambda x: x["frame"]):
        a, b = ranges.get(f["shotId"], (None, None))
        f["u"] = round((f["frame"] - a) / max(1, b - a), 2) if a is not None and b is not None else None
        out_frames.append(f)
    qa_dir = os.path.join("out", "qa", slug)
    os.makedirs(qa_dir, exist_ok=True)
    ps_path = os.path.join(qa_dir, PROOF_SET_JSON)
    with open(ps_path, "w", encoding="utf-8") as fh:
        json.dump({"slug": slug, "scale": 1, "maxJobs": PROOF_SET_MAX_JOBS, "frames": out_frames}, fh, indent=2)
    print(f"[PROOF_SET] {len(out_frames)} frame -> {ps_path}", flush=True)
    return ps_path, out_frames


def read_proof_set_trigger(slug: str) -> tuple[bool, dict | None]:
    """Baca out/qa/<slug>/proof_set_trigger.json (ditulis oleh
    `node scripts/proof_set.mjs --slug <slug> --checklist ... --dry-ok`
    saat decideRender() MENGIZINKAN render). Hijau = dryOk + proof set
    lengkap + nol FAIL + tanpa override. File hilang/rusak/basi (frame
    tidak sama dengan proof_set.json saat ini) -> (False, record|None).
    Override via proof_set.mjs (blockedBy + override tercatat) TIDAK
    pernah dihitung hijau di sini — override render tetap lewat
    --user-override di --stage render, seperti jalur lama."""
    path = os.path.join("out", "qa", slug, PROOF_SET_TRIGGER_JSON)
    if not os.path.exists(path):
        return False, None
    try:
        rec = json.load(open(path, encoding="utf-8"))
    except (json.JSONDecodeError, OSError) as exc:
        print(f"[PROOF_SET_TRIGGER] {path} tidak bisa dibaca ({exc}) -> dianggap TIDAK hijau", flush=True)
        return False, None
    if not isinstance(rec, dict):
        return False, None
    green = (
        bool(rec.get("dryOk"))
        and bool(rec.get("proofSetComplete"))
        and rec.get("proofSetFailed", 1) == 0
        and not rec.get("blockedBy")
        and not rec.get("override")
    )
    if green:
        ps_path = os.path.join("out", "qa", slug, PROOF_SET_JSON)
        if os.path.exists(ps_path):
            try:
                ps = json.load(open(ps_path, encoding="utf-8"))
                current = [f.get("frame") for f in ps.get("frames", [])]
                if current and list(rec.get("proofSetFrames", [])) != current:
                    print(f"[PROOF_SET_TRIGGER] {path} BASI (frame tidak sama dengan {ps_path}) -> dianggap TIDAK hijau; "
                          "jalankan ulang proof-stills + isi checklist proof set", flush=True)
                    return False, rec
            except (json.JSONDecodeError, OSError, ValueError, TypeError):
                pass
    return green, rec


def proof_stills(slug: str, comp: str, ref: str | None, preflight_waived: bool = False) -> None:
    """Stage --stage proof-stills (Fase 0, P3): pilih 9-12 frame kunci via
    proof_set.mjs, dispatch render-stills.yml dalam 1-2 job (bukan 6),
    unduh ke out/qa/<slug>/proof-stills/ (pola unduh yang sama dengan blok
    stills: stage dir per run, collision check, qa_stills.py), lalu cek
    kelengkapan proof set secara ADVISORY via proof_set.mjs --checklist
    bila checklist sudah ada. TIDAK memblokir: checklist manusia diisi
    SETELAH melihat proof stills ini; gate kerasnya hidup di --stage
    render (decideRender). Bila checklist belum ada, dicatat sebagai TODO
    — jangan pura-pura cek jalan."""
    import shutil
    ps_path, frames = select_proof_set(slug)
    frames_arg = ",".join(str(f["frame"]) for f in frames)
    jobs = min(PROOF_SET_MAX_JOBS, len(frames))
    run_ids = dispatch_stills_parallel(comp, frames_arg, jobs=jobs)
    out_proof = os.path.join("out", "qa", slug, "proof-stills")
    if os.path.isdir(out_proof):
        for stale in os.listdir(out_proof):
            sp = os.path.join(out_proof, stale)
            if stale.endswith((".jpg", ".png")) or stale.startswith("_stage_"):
                if os.path.isdir(sp):
                    shutil.rmtree(sp, ignore_errors=True)
                else:
                    os.remove(sp)
    os.makedirs(out_proof, exist_ok=True)
    seen_files: dict[str, str] = {}
    for run_id in run_ids:
        stage_dir = os.path.join(out_proof, f"_stage_{run_id}")
        os.makedirs(stage_dir, exist_ok=True)
        run(["gh", "run", "download", run_id, "-n", "stills", "-D", stage_dir])
        for fname in sorted(os.listdir(stage_dir)):
            src_p = os.path.join(stage_dir, fname)
            if not os.path.isfile(src_p):
                continue
            if fname in seen_files:
                raise RuntimeError(
                    f"[PROOF_STILLS_DOWNLOAD_COLLISION] '{fname}' returned by both run {seen_files[fname]} and {run_id}"
                )
            seen_files[fname] = str(run_id)
            shutil.move(src_p, os.path.join(out_proof, fname))
        shutil.rmtree(stage_dir, ignore_errors=True)
    print(f"[PROOF_STILLS ASSEMBLED] {len(seen_files)} file(s) downloaded cleanly from {len(run_ids)} run(s) -> {out_proof}", flush=True)
    run([sys.executable, "scripts/qa_stills.py", out_proof])
    # Cek kelengkapan proof set (checkProofSetCompleteness via decideRender
    # di proof_set.mjs). --dry-ok hanya bila preflight HIJAU (bukan waived):
    # dryOk yang bohong akan menulis proof_set_trigger.json hijau palsu.
    # Bila decideRender MENGIZINKAN, proof_set_trigger.json ditulis DI SINI
    # (oleh proof_set.mjs) dan dibaca --stage render nanti.
    checklist_path = os.path.join("out", "qa", slug, "stills_checklist.json")
    if not os.path.exists(checklist_path):
        print(f"[PROOF_SET_CHECKLIST_TODO] {checklist_path} belum ada — cek kelengkapan proof set "
              "(checkProofSetCompleteness) baru bisa jalan setelah checklist di-init + diisi dari proof stills ini; "
              "gate kerasnya di --stage render.", flush=True)
    else:
        cmd = ["node", "scripts/proof_set.mjs", "--slug", slug, "--checklist", checklist_path]
        if not preflight_waived:
            cmd.append("--dry-ok")
        res = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if res.stdout.strip():
            print(res.stdout, end="", flush=True)
        if res.stderr.strip():
            print(res.stderr, end="", flush=True)
        print(f"[PROOF_SET_CHECKLIST] proof_set.mjs --checklist exit {res.returncode} (advisory di stage proof-stills; "
              "bukan gate — gate kerasnya di --stage render)", flush=True)
    print(f"[PROOF_STILLS READY] proof set: {ps_path} | stills: {out_proof}", flush=True)


# ---------------------------------------------------------------------------------------------------------------
# Style-lab stages (L167 sweep stills, L168 trial clip). A lab is a FIXTURE, not an episode: no slug preflight.
# Config: docs/style_lab/<lab>/lab.json (comp, probes, ref_frames, grid_status). Static gate first:
# Mood + sound gates of the paper world (L180/L181): every lab scene's mood curve, then each mood scene's cue sheet,
# its mix and the mix gate (sound = CC0 only, in sync, no silence, follows the mood energy, -14.2 LUFS).
def paper_mood_sound_gates(cfg: dict) -> None:
    scenes = [cfg["scene"], *cfg.get("extra_scenes", {}).values()]
    run(["node", "scripts/qa_paper_mood.mjs", *scenes])
    for fx, sc in cfg.get("extra_scenes", {}).items():
        if not any(s.get("mood") for s in json.loads(open(sc, encoding="utf-8").read())["shots"]):
            continue
        d = pathlib.Path("out/lab/paperworld")
        d.mkdir(parents=True, exist_ok=True)
        run(["node", "scripts/qa_paperlab_framing.mjs", "--cues", str(d / f"cues_{fx}.json"), "--fixture", fx])
        run([sys.executable, "scripts/paper_sound_mix.py", str(d / f"cues_{fx}.json"), "--out", str(d / f"sound_{fx}.wav"), "--report", str(d / f"sound_{fx}.json")])
        run([sys.executable, "scripts/qa_paper_sound.py", str(d / f"cues_{fx}.json"), "--mix-report", str(d / f"sound_{fx}.json")])


# node scripts/qa_paperworld.mjs (look schema, probes, refs). Outputs go to out/lab/<lab>/<run_id>/.
def lab_config(lab: str) -> dict:
    path = os.path.join("docs", "style_lab", lab, "lab.json")
    if not os.path.exists(path):
        raise RuntimeError(f"[LAB_MISSING] {path} not found. FIX: create the lab config (style-lab skill, TUNING_LOOP.md section 0)")
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


def lab_probe_dirs(cfg: dict, stills: str, out_dir: str) -> None:
    """Copy stills to probes/<variant>/<probe>.jpg so look_compare.py pairs them with ref_frames/<probe>.png by
    sorted name (raw names s_30, s_150 ... sort in the wrong order)."""
    import shutil
    by_frame = {p["frame"]: p["probe"] for p in cfg["probes"]}
    for f in os.listdir(stills):
        m = re.match(r"^s_(?:(.+)_f)?(\d+)\.jpg$", f)
        if not m or int(m.group(2)) not in by_frame:
            continue
        d = os.path.join(out_dir, "probes", m.group(1) or "base")
        os.makedirs(d, exist_ok=True)
        shutil.copy(os.path.join(stills, f), os.path.join(d, by_frame[int(m.group(2))] + ".jpg"))
    print(f"[LAB PROBES] {os.path.join(out_dir, 'probes')}", flush=True)


def lab_measure(cfg: dict, out_dir: str) -> None:
    """look_compare.py per variant vs the paired reference frames; one table (metric -> value per variant, ref, band
    verdict) so a sweep is decided from one screen. JSON per variant in out_dir/look_<variant>.json."""
    tool = os.path.join(".agents", "skills", "style-lab", "scripts", "look_compare.py")
    pdir = os.path.join(out_dir, "probes")
    res = {}
    for v in sorted(os.listdir(pdir)):
        js = os.path.join(out_dir, f"look_{v}.json")
        subprocess.run([sys.executable, tool, "--ref", cfg["ref_frames"], "--ours", os.path.join(pdir, v), "--json", js],
                       capture_output=True, text=True)
        with open(js, encoding="utf-8") as fh:
            res[v] = json.load(fh)
    rows = {}
    for v, r in res.items():
        for name, m in r.items():
            rows.setdefault((m["dimension"], name), {"ref": m["ref"]})[v] = (m["ours"], "OK" if m["ok"] else "X")
    vs = list(res)
    print("metric".ljust(24) + "ref".rjust(9) + "".join(v[:11].rjust(12) for v in vs), flush=True)
    for (d, m), row in rows.items():
        cells = "".join((f"{row[v][0]:.3g}" + ("" if row[v][1].strip() == "OK" else "*")).rjust(12) for v in vs)
        print(f"{d[:6]} {m}".ljust(24) + f"{row['ref']:.3g}".rjust(9) + cells, flush=True)
    print("(* = outside band)", flush=True)
    # per-probe view of the first variant (base): averages hide one bad probe (e.g. a night frame that is not blue)
    base = "base" if "base" in res else vs[0]
    keys = ["luma_p50", "saturation", "warmth", "highlight_share", "vignette"]
    print(f"per-probe ({base}) ours/ref: " + "  ".join(keys), flush=True)
    for p in cfg["probes"]:
        ours = os.path.join(pdir, base, p["probe"] + ".jpg")
        ref = os.path.join(cfg["ref_frames"], p["probe"] + ".png")
        if not os.path.exists(ours):
            continue
        js = os.path.join(out_dir, f"look_probe_{p['probe']}.json")
        subprocess.run([sys.executable, tool, "--ref", ref, "--ours", ours, "--json", js], capture_output=True, text=True)
        with open(js, encoding="utf-8") as fh:
            r = json.load(fh)
        cells = "  ".join(f"{r[k]['ours']:.3g}/{r[k]['ref']:.3g}{'' if r[k]['ok'] else '*'}" for k in keys)
        print(f"  {p['probe']:<16} {cells}", flush=True)


def lab_dead_params(sweep: str, out_dir: str) -> None:
    """[SWEEP_DEAD_PARAM] two variants with DIFFERENT props but the same pixels = a parameter the renderer ignores."""
    import numpy as np
    from PIL import Image
    with open(sweep, encoding="utf-8") as fh:
        variants = {v["id"]: json.dumps(v.get("props", {}), sort_keys=True) for v in json.load(fh)["variants"]}
    pdir = os.path.join(out_dir, "probes")
    imgs = {v: [np.asarray(Image.open(os.path.join(pdir, v, f)).convert("L"), dtype=np.float32) for f in sorted(os.listdir(os.path.join(pdir, v)))]
            for v in variants if os.path.isdir(os.path.join(pdir, v))}
    dead = []
    ids = list(imgs)
    for i in range(len(ids)):
        for j in range(i + 1, len(ids)):
            a, b = ids[i], ids[j]
            if variants[a] == variants[b]:
                continue
            diff = max(float(np.abs(x - y).mean()) for x, y in zip(imgs[a], imgs[b]))
            if diff < 0.3:
                dead.append(f"{a} == {b} (max mean |diff| {diff:.3f})")
    if dead:
        raise RuntimeError("[SWEEP_DEAD_PARAM] variants with different props rendered the same pixels: " + "; ".join(dead) +
                           ". FIX: the differing parameter is not wired into the renderer; wire it (and re-run), never tune a dead knob")
    print("[SWEEP_LIVE] every variant pair with different props differs in pixels", flush=True)


def lab_static_gates(cfg: dict, user_override: str | None = None) -> None:
    """T0 gates of a lab before any cloud job. A travel lab (lab.json kind "travel": the paper-plane map flight,
    src/lab/paperworld/TravelLab.tsx) has no story-fixture shots: its own gate replaces continuity / mood / sound."""
    run(["node", "scripts/qa_paperworld.mjs"])
    run(["node", "scripts/qa_paperlab_framing.mjs"])
    if cfg.get("kind") == "travel":
        run(["node", "scripts/qa_paper_chunks.mjs"])
        # a user-asked preview may look at a flight whose later-phase gates still fail (recorded in lab_trigger.json)
        res = run(["node", "scripts/qa_paper_travel.mjs"], check=user_override is None)
        if user_override and res.returncode:
            print(f"[LAB_GATE_NOT_GREEN] travel gate exit {res.returncode} -> USER OVERRIDE: {user_override!r}", flush=True)
        # the flight's sound (plan 3b): cue sheet + travel sync, its mix, then the generic sound gate
        d = pathlib.Path("out/lab/paperworld")
        d.mkdir(parents=True, exist_ok=True)
        run(["node", "scripts/qa_paper_travel.mjs", "--cues", str(d / "cues_travel.json")])
        run([sys.executable, "scripts/paper_sound_mix.py", str(d / "cues_travel.json"), "--out", str(d / "sound_travel.wav"), "--report", str(d / "sound_travel.json")])
        run([sys.executable, "scripts/qa_paper_sound.py", str(d / "cues_travel.json"), "--mix-report", str(d / "sound_travel.json")])
        return
    run(["node", "scripts/qa_continuity.mjs", cfg["scene"]])
    paper_mood_sound_gates(cfg)


def lab_stills(lab: str, sweep: str | None, scale: str, ref: str | None, frames: str | None, user_override: str | None = None, comp: str | None = None) -> None:
    cfg = lab_config(lab)
    lab_static_gates(cfg, user_override)
    if sweep and not os.path.exists(sweep):
        raise RuntimeError(f"[SWEEP_SCHEMA] sweep file {sweep} not found (it must be committed on the dispatched ref)")
    # a sweep that is not a look sweep (a review board: frame N = page N) carries its own frames; the lab's probe
    # frames would clamp every page to the last one
    sweep_frames = None
    if sweep:
        with open(sweep, encoding="utf-8") as fh:
            sf = json.load(fh).get("frames")
        if sf is not None:
            if not (isinstance(sf, list) and sf and all(isinstance(x, int) and x >= 0 for x in sf)):
                raise RuntimeError(f"[SWEEP_SCHEMA] {sweep}: frames must be a non-empty list of frame numbers")
            sweep_frames = ",".join(str(x) for x in sf)
    frames_arg = frames or sweep_frames or ",".join(str(p["frame"]) for p in cfg["probes"])
    t0 = time.time()
    run_id = trigger_and_wait_workflow("render-stills.yml", {
        "comp": comp or cfg["comp"], "frames": frames_arg, "scale": scale, "sweep": (sweep or "").replace("\\", "/"),
    }, poll_sec=10, ref=ref)
    out_dir = os.path.join("out", "lab", lab, run_id)
    stills = os.path.join(out_dir, "stills")
    os.makedirs(stills, exist_ok=True)
    run(["gh", "run", "download", run_id, "-n", "stills", "-D", stills])
    sheet = os.path.join(out_dir, "sheet.jpg")
    ref_dir = cfg.get("ref_frames")  # a new lab (e.g. paperworld/travel) has no reference frames yet: sheet without refs
    run([sys.executable, "scripts/sweep_sheet.py", stills, sheet, *(["--ref-dir", ref_dir] if ref_dir and os.path.isdir(ref_dir) else [])])
    lab_probe_dirs(cfg, stills, out_dir)
    if not os.path.isdir(os.path.join(out_dir, "probes")):
        # frames that are not probe frames (a review board, a page sweep): nothing to pair with the references
        print(f"[LAB MEASURE SKIPPED] {lab}: none of the frames is a probe frame (board / page stills)", flush=True)
    elif cfg.get("ref_frames") and os.path.isdir(cfg["ref_frames"]):
        lab_measure(cfg, out_dir)
    else:
        print(f"[LAB MEASURE SKIPPED] {lab}: no ref_frames dir yet (the user's eye judges these stills)", flush=True)
    if sweep:
        lab_dead_params(sweep, out_dir)
    media = lab_media_gate(cfg, out_dir, scale, stills=stills)
    with open(os.path.join(out_dir, "lab_trigger.json"), "w", encoding="utf-8") as fh:
        json.dump({"via": "scripts/check_and_render.py --stage lab-stills", "lab": lab, "user_override": user_override, "run_id": run_id, "ref": ref,
                   "sweep": sweep, "frames": frames_arg, "scale": scale, "media_gate": media,
                   "wall_s": round(time.time() - t0)}, fh, indent=2)
    print(f"[LAB STILLS READY] {stills} | sheet: {sheet} | wall {round(time.time() - t0)} s | next: "
          f"python .agents/skills/style-lab/scripts/look_compare.py --ref {cfg.get('ref_frames', '<ref dir>')} --ours <probe dir> --json ...", flush=True)


def lab_media_gate(cfg: dict, out_dir: str, scale: str, stills: str | None = None, clip: str | None = None) -> dict | None:
    """MASTER_PLAN M4: a lab whose lab.json sets media_gate runs scripts/qa_paper_media.py on the media it just
    downloaded (stills and/or clip vs the reference bench in config/paper_quality.json), so every cloud job is judged
    by numbers, not only by eye. The render already happened, so the verdict is reported + recorded (lab_trigger /
    clip_trigger media_gate), not raised; rules marked needs_scale_1 are skipped below scale 1 (J4)."""
    if not cfg.get("media_gate"):
        return None
    report = os.path.join(out_dir, "media_gate.json")
    args = [*(["--stills", stills] if stills else []), *(["--clip", clip] if clip else [])]
    res = run([sys.executable, "scripts/qa_paper_media.py", *args, "--scale", str(scale), "--json", report], check=False)
    verdict = {"pass": res.returncode == 0, "exit": res.returncode, "report": report.replace("\\", "/"), "scale": scale}
    print(f"[LAB MEDIA GATE {'PASS' if verdict['pass'] else 'FAIL'}] {report} (scale {scale})", flush=True)
    return verdict


def lab_clip(lab: str, frame_start: int, frame_end: int, ref: str | None, scale: str, comp: str | None = None, user_override: str | None = None) -> None:
    cfg = lab_config(lab)
    lab_static_gates(cfg, user_override)
    with open(cfg["grid_status"], encoding="utf-8") as fh:
        grid = json.load(fh)
    not_green = {k: v for k, v in grid["probes"].items() if v != "pass"}
    if not_green and user_override:
        # the user may ask for a sample video before the grid is green; their words are recorded with the clip
        print(f"[CLIP_GRID_NOT_GREEN] grid not green {not_green} -> USER OVERRIDE: {user_override!r}", flush=True)
    elif not_green:
        raise RuntimeError(f"[CLIP_GRID_NOT_GREEN] probe grid not green: {not_green}. FIX: tune until every probe is pass "
                           f"in {cfg['grid_status']} (user rule: no video before the grid is perfect)")
    span = frame_end - frame_start + 1
    max_frames = int(cfg.get("clip_max_seconds", 6) * 30)
    if span < 1 or span > max_frames:
        raise RuntimeError(f"[CLIP_TOO_LONG] clip span {span} frames; allowed 1..{max_frames} (3-6 s). FIX: pick the hardest 3-6 s")
    t0 = time.time()
    # a lab id can be nested (paperworld/travel): the stitch job writes out_name in its working dir, so no path separators
    out_name = f"lab-{re.sub(r'[^A-Za-z0-9_.-]+', '-', lab)}-f{frame_start}-{frame_end}.mp4"
    if not re.fullmatch(r"[A-Za-z0-9_.-]+\.mp4", out_name):
        raise RuntimeError(f"[CLIP_OUT_NAME] '{out_name}' is not a bare file name — FIX: sanitise the lab id")
    # phase R: the render config the bench proved EQUAL + faster for lab clips (config/render_bench.json adopted.lab)
    lab_gl = json.load(open("config/render_bench.json", encoding="utf-8")).get("adopted", {}).get("lab") or {}
    run_id = trigger_and_wait_workflow("render-sharded.yml", {
        "comp": comp or cfg["comp"], "frame_start": str(frame_start), "frame_end": str(frame_end), "scale": scale,
        "crf": "18", "shards": "4", "concurrency": str(lab_gl.get("tabs", 2)), "out_name": out_name, "checklist_green": "clip",
        "gl": lab_gl.get("gl", "swangle"), "multiproc": str(lab_gl.get("multi", 0)),
    }, poll_sec=15, ref=ref)
    out_dir = os.path.join("out", "lab", lab, run_id)
    os.makedirs(out_dir, exist_ok=True)
    run(["gh", "run", "download", run_id, "-n", "stitched", "-D", out_dir])
    media = lab_media_gate(cfg, out_dir, scale, clip=os.path.join(out_dir, out_name))
    with open(os.path.join(out_dir, "clip_trigger.json"), "w", encoding="utf-8") as fh:
        json.dump({"via": "scripts/check_and_render.py --stage clip", "lab": lab, "run_id": run_id, "ref": ref,
                   "frames": [frame_start, frame_end], "comp": comp or cfg["comp"], "grid": "override" if not_green else "green",
                   "user_override": user_override if not_green else None, "media_gate": media,
                   "wall_s": round(time.time() - t0)}, fh, indent=2)
    print(f"[LAB CLIP READY] {os.path.join(out_dir, out_name)} | next: python .agents/skills/style-lab/scripts/video_bench.py "
          f"<clip> --against <reference.mp4>", flush=True)


def render_bench(comps: str, ref: str | None, only: str | None = None, run_id: str | None = None) -> None:
    """MASTER_PLAN phase R: dispatch render-bench.yml with the grid of config/render_bench.json x the comp ranges
    (COMP:a-b, comma separated), download every config's timing + frames to out/bench/<run>/ and print the table;
    the quality verdict of each faster config is scripts/qa_paper_opt_quality.py (run by this stage)."""
    grid = json.load(open("config/render_bench.json", encoding="utf-8"))
    pairs = []
    for c in comps.split(","):
        comp, rng = c.strip().split(":")
        pairs.append((comp, rng))
    cfgs = [c for c in grid["configs"] if not only or c["id"] in only.split(",") or c["id"] == grid["baseline"]]
    variants = [{"label": f"{c['id']}__{comp}", "comp": comp, "frames": rng, "scale": str(grid["scale"]), "gl": c["gl"],
                 "tabs": c["tabs"], "multi": c["multi"], "mesa": c["mesa"]} for comp, rng in pairs for c in cfgs]
    if len(variants) > 30:
        raise RuntimeError(f"[BENCH_TOO_BIG] {len(variants)} jobs > 30 — FIX: fewer comps / --bench-only")
    try:
        if run_id:   # re-judge a finished run (no new job)
            raise RuntimeError(f"run {run_id} given")
        run_id = trigger_and_wait_workflow("render-bench.yml", {"variants": json.dumps(variants, separators=(",", ":"))}, poll_sec=20, ref=ref)
    except RuntimeError as exc:  # a config that cannot start (e.g. no Vulkan) fails its job only; keep the others
        run_id = re.search(r"run (\d+)", str(exc)).group(1) if re.search(r"run (\d+)", str(exc)) else None
        print(f"[RENDER_BENCH] run not fully green ({exc}); downloading what finished", flush=True)
        if not run_id:
            raise
    out_dir = os.path.join("out", "bench", run_id)
    os.makedirs(out_dir, exist_ok=True)
    # one artifact per call: a single all-artifact download stalled mid-way (2026-12-07, 9/16 artifacts)
    for v in variants:
        if not os.path.exists(os.path.join(out_dir, f"bench-{v['label']}", "timing.json")):
            run(["gh", "run", "download", run_id, "-n", f"bench-{v['label']}", "-D", os.path.join(out_dir, f"bench-{v['label']}")], check=False)
    rows = []
    for v in variants:
        tj = os.path.join(out_dir, f"bench-{v['label']}", "timing.json")
        r = json.load(open(tj, encoding="utf-8")) if os.path.exists(tj) else {"ok": False, "error": "no artifact"}
        rows.append((v["label"], r))
        print(f"  {v['label']:<34} " + (f"{r['s_per_frame']:6.2f} s/frame  warm {r.get('warm_s', 0):5.1f}s"
                                        if r.get("ok") else f"FAILED {str(r.get('error', ''))[:90]}"), flush=True)
    json.dump({"run_id": run_id, "grid": grid, "variants": variants, "results": dict(rows)},
              open(os.path.join(out_dir, "bench_summary.json"), "w", encoding="utf-8"), indent=1)
    run([sys.executable, "scripts/qa_paper_opt_quality.py", "--bench", out_dir], check=False)
    print(f"[RENDER_BENCH READY] {out_dir}/bench_summary.json", flush=True)


def paper_render(slug: str, comp: str, frame_end: int, shards: int, audio_path: str | None,
                 ref: str | None, user_override: str | None) -> None:
    """Stage --stage paper-render: episode paper-world (tanpa story.ts/preflight kampung).
    Dispatch render-sharded.yml frame 0..frame_end, shard 20 (default), checklist_green=true
    HANYA lewat jalur ini dengan --user-override kata-kata user tercatat di trigger log
    (paper episode tidak punya stills checklist kampung; gate-nya = probe paper + ACC user).
    Download artifact stitched -> out/final/<slug>/, lalu ffprobe durasi + short_qa."""
    if frame_end <= 0:
        raise RuntimeError("[PAPER_RENDER_FRAME_END] --frame-end wajib (total frame komposisi - 1, "
                           "mis. TIMUN_MAS_PAPER_FRAMES - 1) — jangan tebak durasi episode paper")
    if not user_override:
        raise RuntimeError("[PAPER_RENDER_OVERRIDE] --user-override wajib: kata-kata user yang meng-ACC "
                           "video paper penuh (checklist_green=true hanya sah dengan ACC tercatat ini)")
    mix_rel = audio_path or f"src/series/{slug}/audio/mix.wav"
    if not os.path.exists(mix_rel):
        raise RuntimeError(f"[PAPER_RENDER_AUDIO_MISSING] {mix_rel} tidak ada — tunggu builder audio "
                           "selesai (mix.wav harus ter-commit agar ikut checkout cloud)")
    qa_dir = os.path.join("out", "qa", slug)
    os.makedirs(qa_dir, exist_ok=True)
    trigger_log = os.path.join(qa_dir, "paper_render_trigger.json")
    trigger = {
        "via": "scripts/check_and_render.py --stage paper-render",
        "slug": slug, "comp": comp, "frame_start": 0, "frame_end": frame_end,
        "shards": shards or 20, "audio_path": mix_rel,
        "checklist_green": True, "user_override": user_override,
        "checked_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "run_id": None,
    }
    with open(trigger_log, "w", encoding="utf-8") as fh:
        json.dump(trigger, fh, indent=2)
    out_name = f"{slug}-1080p.mp4"
    run_id = trigger_and_wait_workflow("render-sharded.yml", {
        "comp": comp, "frame_start": "0", "frame_end": str(frame_end),
        "scale": "1", "crf": "18", "shards": str(render_shards(shards or 20)),
        "concurrency": "2", "audio_path": mix_rel, "out_name": out_name,
        "checklist_green": "true",
    }, poll_sec=15, ref=ref)
    trigger["run_id"] = run_id
    with open(trigger_log, "w", encoding="utf-8") as fh:
        json.dump(trigger, fh, indent=2)
    out_dir = os.path.join("out", "final", slug)
    os.makedirs(out_dir, exist_ok=True)
    run(["gh", "run", "download", run_id, "-n", "stitched", "-D", out_dir])
    mp4_path = os.path.join(out_dir, out_name)
    dur = ffprobe_duration(mp4_path)
    print(f"[PAPER_RENDER_FFPROBE] {mp4_path} duration={dur:.3f}s frames_expected={frame_end + 1} "
          f"({(frame_end + 1) / 30:.3f}s @30fps) run_id={run_id}", flush=True)
    run([sys.executable, "scripts/short_qa.py", mp4_path, os.path.join(qa_dir, "mp4_qa")])
    print(f"[FINAL VIDEO READY] {mp4_path} | {dur:.2f}s | trigger: {trigger_log}", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", default=None)
    ap.add_argument("--comp", default=None)
    ap.add_argument("--stage", choices=["preflight", "stills", "proof-stills", "render", "all", "lab-stills", "clip", "render-bench", "paper-render"], default="preflight")
    ap.add_argument("--audio-path", default=None, help="paper-render: repo path mix.wav (default src/series/<slug>/audio/mix.wav)")
    ap.add_argument("--lab", default=None, help="style-lab id (docs/style_lab/<lab>/lab.json) for --stage lab-stills|clip")
    ap.add_argument("--sweep", default=None, help="lab-stills: repo path to a sweep JSON (L167)")
    ap.add_argument("--scale", default="0.5", help="lab stages: render scale (default 0.5 = like the reference)")
    ap.add_argument("--frame-start", type=int, default=0)
    ap.add_argument("--ref", default=None, help="git ref (branch) to dispatch the workflow on; default = default branch")
    ap.add_argument("--frames", default=None, help="Comma-separated frame list for the stills stage; when omitted, auto-generated from the story SHOTS (mid-shot per shot + u~=0.05/0.95 for moving-camera shots)")
    ap.add_argument("--frame-end", type=int, default=0)
    ap.add_argument("--shards", type=int, default=0, help="render: shard count (0 = adaptive from the free job slots of the account pool)")
    ap.add_argument("--stills-jobs", type=int, default=STILLS_JOBS, help="stills: parallel render-stills.yml dispatches (default 6; 1 = legacy single dispatch)")
    ap.add_argument("--user-override", default=None, help="clip / lab-stills: the user's own words asking for a clip before the probe grid is green (recorded in clip_trigger.json); render: the user's own words ordering a render with a RED stills checklist (recorded in render_trigger.json)")
    ap.add_argument("--rebuild-audio", action="store_true")
    ap.add_argument("--legacy", action="store_true", help="Exempt frozen historical pre-v3.3 episode from new-episode novelty locks")
    ap.add_argument("--preflight-parallel", action="store_true", help="Preflight gates run concurrently (default: sequential — parallel measured SLOWER on this 1.5-CPU VM, see run_gates_parallel)")
    ap.add_argument("--bench-comps", default=None, help="render-bench: COMP:a-b[,COMP:a-b] frame ranges to time")
    ap.add_argument("--bench-run", default=None, help="render-bench: judge this finished run id again (no dispatch)")
    ap.add_argument("--bench-only", default=None, help="render-bench: comma list of config ids (baseline always added)")
    args = ap.parse_args()

    if args.stage == "render-bench":
        if not args.bench_comps:
            ap.error("--bench-comps is required for --stage render-bench")
        render_bench(args.bench_comps, args.ref, args.bench_only, args.bench_run)
        return
    if args.stage in ("lab-stills", "clip"):
        if not args.lab:
            ap.error("--lab is required for --stage lab-stills|clip")
        if args.stage == "lab-stills":
            lab_stills(args.lab, args.sweep, args.scale, args.ref, args.frames, args.user_override, args.comp)
        else:
            lab_clip(args.lab, args.frame_start, args.frame_end, args.ref, args.scale, args.comp, args.user_override)
        return
    if not args.slug or not args.comp:
        ap.error("--slug and --comp are required for episode stages")
    if args.stage == "paper-render":
        paper_render(args.slug, args.comp, args.frame_end, args.shards, args.audio_path,
                     args.ref, args.user_override)
        return

    dur, total_frames, preflight_waived = check_preflight(args.slug, args.comp, rebuild_audio=args.rebuild_audio, legacy=args.legacy, parallel_gates=args.preflight_parallel, user_override=args.user_override)
    frame_end = args.frame_end if args.frame_end > 0 else total_frames - 1

    if args.stage in ("stills", "all"):
        # L131: never fall back to the old 5-frame default — a shot with
        # no still is a shot nobody reviewed.
        frames_arg = args.frames or stills_frames_for_slug(args.slug)
        # B2 (Fase 1): 6 parallel stills dispatches (one frame chunk each) —
        # same stills, same scale, only the schedule is parallel (~23 -> ~10 min
        # with 3 jobs; ~8 min with 6 jobs, 2026-12-08 analisis 1 jam).
        import shutil
        run_ids = dispatch_stills_parallel(args.comp, frames_arg, jobs=args.stills_jobs)
        out_stills = os.path.join("out", "qa", args.slug, "stills")
        if os.path.isdir(out_stills):
            for stale in os.listdir(out_stills):
                sp = os.path.join(out_stills, stale)
                if stale.endswith((".jpg", ".png")) or stale.startswith("_stage_"):
                    if os.path.isdir(sp):
                        shutil.rmtree(sp, ignore_errors=True)
                    else:
                        os.remove(sp)
        os.makedirs(out_stills, exist_ok=True)
        seen_files: dict[str, str] = {}
        for run_id in run_ids:
            stage_dir = os.path.join(out_stills, f"_stage_{run_id}")
            os.makedirs(stage_dir, exist_ok=True)
            run(["gh", "run", "download", run_id, "-n", "stills", "-D", stage_dir])
            for fname in sorted(os.listdir(stage_dir)):
                src_p = os.path.join(stage_dir, fname)
                if not os.path.isfile(src_p):
                    continue
                if fname in seen_files:
                    raise RuntimeError(
                        f"[STILLS_DOWNLOAD_COLLISION] '{fname}' returned by both run {seen_files[fname]} and {run_id}"
                    )
                seen_files[fname] = str(run_id)
                shutil.move(src_p, os.path.join(out_stills, fname))
            shutil.rmtree(stage_dir, ignore_errors=True)
        print(f"[STILLS ASSEMBLED] {len(seen_files)} file(s) downloaded cleanly from {len(run_ids)} run(s) -> {out_stills}", flush=True)
        run([sys.executable, "scripts/qa_stills.py", out_stills])
        # S7 (L076): the grid must cover EVERY shot including the callback
        # beat, and carry 1 comparison frame vs the previous episode.
        # --require-compare + coverage FAIL the sheet build when either is
        # missing — re-run render-stills with frames inside the listed
        # ranges, then rebuild the sheet.
        ep_dir = os.path.join("src", "series", args.slug)
        sheet_out = os.path.join("out", "qa", args.slug, f"sheet_{args.slug}.jpg")
        sheet_cmd = [sys.executable, "scripts/build_contact_sheet.py", out_stills, sheet_out, "--cols", "5",
                     "--story", os.path.join(ep_dir, "story.ts"),
                     "--breakdown", os.path.join(ep_dir, "breakdown.ts")]
        prev = resolve_prev_episode(args.slug)
        if prev:
            prev_slug, prev_stills, prev_story = prev
            sheet_cmd += ["--require-compare", "--prev-stills", prev_stills, "--prev-story", prev_story]
            print(f"[COMPARE] Grid requires 1 comparison frame from previous episode '{prev_slug}'", flush=True)
        else:
            print("[COMPARE] No previous episode with local stills — grid built WITHOUT a comparison frame; add one explicitly (--compare) before presenting the grid as QA.", flush=True)
        run(sheet_cmd)
        # S7 (L075): generate the structured per-location stills checklist
        # for the reviewer to fill after looking at the grid.
        checklist_path = os.path.join("out", "qa", args.slug, "stills_checklist.json")
        run(["node", "scripts/qa_stills_checklist.mjs", "init",
             "--breakdown", os.path.join(ep_dir, "breakdown.ts"),
             "--story", os.path.join(ep_dir, "story.ts"),
             "--slug", args.slug, "--out", checklist_path])
        print(f"[STILLS READY] QA passed | stills: {out_stills} | grid: {sheet_out} | checklist: {checklist_path}", flush=True)

    if args.stage == "proof-stills":
        # Fase 0 (P3): hanya 9-12 frame kunci via proof_set.mjs, 1-2 job
        # cloud (bukan 6). Preflight sudah jalan di atas (dry verification
        # hijau dulu, baru proof set dipilih). "all" TIDAK memasukkan
        # proof-stills — "all" tetap stills penuh + render.
        proof_stills(args.slug, args.comp, args.ref, preflight_waived=preflight_waived)

    if args.stage in ("render", "all"):
        # S7 (L075) + Fase 0 (P3 proof set): DUA jalur menuju render.
        # JALUR BARU (proof set): out/qa/<slug>/proof_set_trigger.json hijau
        # (dry hijau + proof set lengkap + semua PASS, tanpa override —
        # ditulis scripts/proof_set.mjs decideRender()) DAN preflight hijau
        # (bukan waived). JALUR LAMA (fallback, tetap ada): stills
        # checklist penuh hijau. Keduanya TIDAK menghapus edu-cutaway frame
        # gate di bawah. --user-override tetap escape hatch seperti dulu.
        qa_dir = os.path.join("out", "qa", args.slug)
        checklist_path = os.path.join(qa_dir, "stills_checklist.json")
        proof_set_green, proof_set_record = read_proof_set_trigger(args.slug)
        if proof_set_green and preflight_waived:
            print("[PROOF_SET_NOT_GREEN] proof_set_trigger.json hijau tapi preflight di-WAIVE (bukan hijau) -> jalur proof-set TIDAK berlaku; fallback ke checklist lama / override", flush=True)
            proof_set_green = False
        chk_green = False
        chk = None
        if os.path.exists(checklist_path):
            chk = run(["node", "scripts/qa_stills_checklist.mjs", "check", checklist_path,
                       "--stills-dir", os.path.join("out", "qa", args.slug, "stills")], check=False)
            chk_green = chk.returncode == 0
        elif not proof_set_green and not args.user_override:
            raise RuntimeError(
                f"Stills checklist missing: {checklist_path} — run the stills stage and fill one verdict + frame per check "
                f"(scripts/qa_stills_checklist.mjs) before rendering, or render via the proof-set path "
                f"(proof_set_trigger.json hijau: node scripts/proof_set.mjs --slug {args.slug} --checklist <path> --dry-ok)"
            )
        elif not proof_set_green:
            # User override (2026-12-11: no proof frame, direct video):
            # missing checklist is WAIVED like a red checklist, recorded
            # in render_trigger.json — never a silent PASS.
            print(f"[CHECKLIST_MISSING_WAIVED] {checklist_path} missing -> USER OVERRIDE: {args.user_override!r}", flush=True)
        if not proof_set_green and not chk_green and not args.user_override:
            raise RuntimeError(
                f"Stills checklist NOT GREEN (qa_stills_checklist.mjs check exit {chk.returncode if chk is not None else 'n/a'}) "
                "and no green proof_set_trigger.json — fix round, re-still, update the verdicts, or render only on the user's explicit --user-override order"
            )
        if proof_set_green:
            print(f"[PROOF_SET_GREEN] proof_set_trigger.json hijau ({len(proof_set_record.get('proofSetFrames', []))} frame) -> render diizinkan via jalur proof-set", flush=True)
        elif not chk_green:
            print(f"[CHECKLIST_NOT_GREEN] checklist has FAIL verdicts (exit {chk.returncode if chk is not None else 'missing'}) -> USER OVERRIDE: {args.user_override!r}", flush=True)
        # Edu-cutaway frame gate (L-MUS-046, P4): the stills exist now, so
        # the cutaway text is measured on real pixels — contrast, occlusion
        # and readable-hold seconds. A failing cutaway blocks the render
        # like a red checklist, with the same user-override escape
        # (recorded in render_trigger.json below). Frame dir: stills penuh
        # bila ada, else proof-stills (proof set SELALU memuat frame
        # cutaway, jadi gate tetap diukur di piksel nyata — gate-nya
        # sendiri tidak berubah, hanya sumber pikselnya).
        edu_frames_dir = os.path.join(qa_dir, "stills")
        if not os.path.isdir(edu_frames_dir):
            edu_frames_dir = os.path.join(qa_dir, "proof-stills")
        edu_frames = run(["node", "scripts/qa_edu_cutaway.mjs", args.slug, "--frames",
                          edu_frames_dir], check=False)
        edu_frames_green = edu_frames.returncode == 0
        if not edu_frames_green and not args.user_override:
            raise RuntimeError(
                f"Edu-cutaway frame gate FAILED (qa_edu_cutaway.mjs --frames exit {edu_frames.returncode}) — fix the cutaway contrast/occlusion/readable-hold, re-still, or render only on the user's explicit --user-override order"
            )
        if not edu_frames_green:
            print(f"[EDU_CUTAWAY_NOT_GREEN] frame gate failed (exit {edu_frames.returncode}) -> USER OVERRIDE: {args.user_override!r}", flush=True)
        # L131 (task G) + Fase 0 (P3): the checklist check above OR the
        # proof-set check above are the ONLY paths that may set the
        # workflow's checklist_green input "true". The workflow's
        # checklist-gate job fails any direct dispatch that leaves it
        # false. Record the trigger (via / run_id / checklist + proof-set
        # state / timestamp) so every render's provenance is auditable in
        # the repo. USER OVERRIDE (2026-12-08): --user-override carrying
        # the user's own words lets the render proceed with a RED checklist
        # (and a red edu-cutaway gate), ONLY on the user's explicit order.
        # The override + the red state are recorded in render_trigger.json
        # (checklist_green / proof_set_green stay False there). Never use
        # this to silently bypass the gate — the trigger log is the audit
        # trail.
        trigger_log = os.path.join(qa_dir, "render_trigger.json")
        os.makedirs(qa_dir, exist_ok=True)
        trigger = {
            "via": "scripts/check_and_render.py --stage render",
            "slug": args.slug,
            "comp": args.comp,
            "checklist_path": checklist_path,
            "checklist_green": chk_green,
            "proof_set_green": proof_set_green,
            "proof_set_trigger_path": os.path.join(qa_dir, PROOF_SET_TRIGGER_JSON) if proof_set_green else None,
            "via_proof_set": proof_set_green,
            "edu_cutaway_frames_green": edu_frames_green,
            "edu_cutaway_frames_dir": edu_frames_dir,
            "user_override": args.user_override if (not chk_green and not proof_set_green) else None,
            "preflight_waived": preflight_waived,
            "preflight_override": args.user_override if preflight_waived else None,
            "checklist_checked_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "run_id": None,
        }
        with open(trigger_log, "w", encoding="utf-8") as fh:
            json.dump(trigger, fh, indent=2)
        out_name = f"{args.slug}-1080p.mp4"
        mix_rel = f"src/series/{args.slug}/audio/mix.wav"
        run_id = trigger_and_wait_workflow("render-sharded.yml", {
            "comp": args.comp,
            "frame_start": "0",
            "frame_end": str(frame_end),
            "scale": "1",
            "crf": "18",
            "shards": str(render_shards(args.shards)),
            "concurrency": "2",
            "audio_path": mix_rel,
            "out_name": out_name,
            "checklist_green": "true",
        }, poll_sec=15)
        trigger["run_id"] = run_id
        with open(trigger_log, "w", encoding="utf-8") as fh:
            json.dump(trigger, fh, indent=2)
        if proof_set_green:
            state = "proof-set green"
        elif chk_green:
            state = "checklist green"
        else:
            state = f"USER OVERRIDE ({args.user_override!r}), checklist NOT green"
        print(f"[RENDER TRIGGER] [CHECKLIST_BYPASS] {trigger_log} (via check_and_render.py, {state}, run_id={run_id})", flush=True)
        out_dir = os.path.join("out", "final", args.slug)
        os.makedirs(out_dir, exist_ok=True)
        run(["gh", "run", "download", run_id, "-n", "stitched", "-D", out_dir])
        mp4_path = os.path.join(out_dir, out_name)
        qa_dir = os.path.join("out", "qa", args.slug, "mp4_qa")
        run([sys.executable, "scripts/short_qa.py", mp4_path, qa_dir])
        print(f"[FINAL VIDEO READY] {mp4_path} | QA report: {qa_dir}/report.md", flush=True)


if __name__ == "__main__":
    main()
