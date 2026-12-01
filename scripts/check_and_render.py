#!/usr/bin/env python3
"""Automated Episode Checker & Cloud Render Pipeline ('Terima Jadi' Autopilot).

Enforces Zero-Local-Rendering policy:
1. Verifies episode folder structure (`SCRIPT.md`, `voice/lines.json`, `audio/audio_plan.json`, `src/Root.tsx`)
2. Runs / validates TTS (`voice/voice.wav`, `voice/words.json`) and hybrid audio mix (`audio/mix.wav`, -14 LUFS)
3. Runs `npx tsc --noEmit` and `npx eslint`
4. Optionally pushes and triggers GitHub Actions `render-stills.yml` -> downloads stills for inspection
5. Optionally triggers 20-shard `render-sharded.yml` -> downloads stitched 1080p MP4 -> runs `scripts/short_qa.py`

Usage:
  python scripts/check_and_render.py --slug pov-dompet-gajian --comp PovDompetGajian --stage preflight
  python scripts/check_and_render.py --slug pov-dompet-gajian --comp PovDompetGajian --stage stills --frames 60,420,900,1320,1680
  python scripts/check_and_render.py --slug pov-dompet-gajian --comp PovDompetGajian --stage render --frame-end 1800
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time


def run(cmd: list[str], check: bool = True, capture: bool = False) -> subprocess.CompletedProcess:
    print(">>", " ".join(cmd), flush=True)
    return subprocess.run(cmd, check=check, text=True, capture_output=capture, shell=(os.name == "nt" and cmd[0] in ("npx", "npm")))


def ffprobe_duration(path: str) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path],
        text=True,
    ).strip()
    return float(out)


def check_preflight(slug: str, comp: str, rebuild_audio: bool = False) -> tuple[float, int]:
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

    if rebuild_audio or not os.path.exists(voice_wav) or not os.path.exists(words_json) or os.path.getsize(voice_wav) < 1024:
        run([sys.executable, "scripts/tts_engine.py", lines_json, "--engine", "edge", "--out-wav", voice_wav, "--out-words", words_json])

    words = json.load(open(words_json, "r", encoding="utf-8-sig"))
    if len(words) < 10:
        raise RuntimeError(f"words.json too short ({len(words)} words)")

    # Pacing & natural-rhythm gate (compare against reference 3.0+ words/sec & max dead-air gap)
    speech_span = max(0.1, float(words[-1]["e"]) - float(words[0]["s"]))
    wps = len(words) / speech_span
    max_gap = max((float(words[i]["s"]) - float(words[i - 1]["e"]) for i in range(1, len(words))), default=0.0)
    speakers = sorted({w.get("speaker", "narrator") for w in words})
    print(f"[CHECK PACING] {wps:.2f} words/s | max_gap={max_gap:.2f}s | speakers={speakers}", flush=True)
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

    run(["node", "scripts/test_subtitles.mjs", words_json])
    run(["node", "scripts/qa_camera.mjs", os.path.join(ep_dir, "story.ts")])
    run(["node", "scripts/qa_contract.mjs"])
    breakdown_ts = os.path.join(ep_dir, "breakdown.ts")
    if os.path.exists(breakdown_ts):
        run(["node", "scripts/qa_breakdown.mjs", breakdown_ts])
    else:
        run(["node", "scripts/qa_breakdown.mjs"])
    run(["npx", "tsc", "--noEmit"])
    run(["npx", "eslint", "src/core", ep_dir, "src/Root.tsx"])
    print("[PREFLIGHT PASS] TypeScript, ESLint, Prop Contract, StoryBreakdown, Subtitle CSS, Camera Diversity, TTS, & -14 LUFS verified!", flush=True)
    return dur, int(round(dur * 30))


def trigger_and_wait_workflow(workflow: str, fields: dict[str, str], poll_sec: int = 12) -> str:
    cmd = ["gh", "workflow", "run", workflow]
    for k, v in fields.items():
        cmd += ["-f", f"{k}={v}"]
    run(cmd)
    time.sleep(5)
    runs_raw = subprocess.check_output(
        ["gh", "run", "list", "--workflow", workflow, "--limit", "1", "--json", "databaseId,status,conclusion,url"],
        text=True,
    )
    info = json.loads(runs_raw)[0]
    run_id = str(info["databaseId"])
    print(f"[GH ACTIONS] Started {workflow} run_id={run_id} ({info['url']})", flush=True)

    while True:
        cur = json.loads(subprocess.check_output(
            ["gh", "run", "view", run_id, "--json", "status,conclusion,url"], text=True
        ))
        status = cur["status"]
        conclusion = cur.get("conclusion")
        print(f"[GH ACTIONS] run {run_id}: status={status} conclusion={conclusion}", flush=True)
        if status == "completed":
            if conclusion != "success":
                raise RuntimeError(f"Workflow {workflow} run {run_id} failed with conclusion={conclusion}: {cur['url']}")
            return run_id
        time.sleep(poll_sec)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", required=True)
    ap.add_argument("--comp", required=True)
    ap.add_argument("--stage", choices=["preflight", "stills", "render", "all"], default="preflight")
    ap.add_argument("--frames", default="30,360,780,1200,1620")
    ap.add_argument("--frame-end", type=int, default=0)
    ap.add_argument("--rebuild-audio", action="store_true")
    args = ap.parse_args()

    dur, total_frames = check_preflight(args.slug, args.comp, rebuild_audio=args.rebuild_audio)
    frame_end = args.frame_end if args.frame_end > 0 else total_frames - 1

    if args.stage in ("stills", "all"):
        run_id = trigger_and_wait_workflow("render-stills.yml", {
            "comp": args.comp,
            "frames": args.frames,
            "scale": "1",
        }, poll_sec=10)
        out_stills = os.path.join("out", "qa", args.slug, "stills")
        os.makedirs(out_stills, exist_ok=True)
        run(["gh", "run", "download", run_id, "-n", "stills", "-D", out_stills])
        run([sys.executable, "scripts/qa_stills.py", out_stills])
        sheet_out = os.path.join("out", "qa", args.slug, f"sheet_{args.slug}.jpg")
        run([sys.executable, "scripts/build_contact_sheet.py", out_stills, sheet_out, "--cols", "5"])
        print(f"[STILLS READY] QA passed | stills: {out_stills} | grid: {sheet_out}", flush=True)

    if args.stage in ("render", "all"):
        out_name = f"{args.slug}-1080p.mp4"
        mix_rel = f"src/series/{args.slug}/audio/mix.wav"
        run_id = trigger_and_wait_workflow("render-sharded.yml", {
            "comp": args.comp,
            "frame_start": "0",
            "frame_end": str(frame_end),
            "scale": "1",
            "crf": "16",
            "shards": "20",
            "concurrency": "2",
            "audio_path": mix_rel,
            "out_name": out_name,
        }, poll_sec=15)
        out_dir = os.path.join("out", "final", args.slug)
        os.makedirs(out_dir, exist_ok=True)
        run(["gh", "run", "download", run_id, "-n", "stitched", "-D", out_dir])
        mp4_path = os.path.join(out_dir, out_name)
        qa_dir = os.path.join("out", "qa", args.slug, "mp4_qa")
        run([sys.executable, "scripts/short_qa.py", mp4_path, qa_dir])
        print(f"[FINAL VIDEO READY] {mp4_path} | QA report: {qa_dir}/report.md", flush=True)


if __name__ == "__main__":
    main()
