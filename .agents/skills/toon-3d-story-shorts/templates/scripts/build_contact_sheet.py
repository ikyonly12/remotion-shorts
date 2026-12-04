#!/usr/bin/env python3
"""Build labeled multi-column contact sheets from rendered 9:16 keyframe stills.

Usage:
  python scripts/build_contact_sheet.py out/stills out/qa/sheet.jpg --cols 5 --labels "Alley Wide,Gutter OTS,Interior Wide,Interior CU,Rain Street,Rain Dutch,UW Wide,UW Macro,2-Char Dial,Midday Reveal"

S7 (Stage 2, L076): a QA grid is INCOMPLETE without two things —
  1. ONE comparison frame from the previous episode (cliche check: the
     same set / characters / dressing must not silently repeat). Pass it
     explicitly with --compare, or let the script pick it from the
     previous episode's stills with --prev-stills + --prev-story (it
     matches the current episode's dominant location against the previous
     episode's shots and takes the still nearest that shot's midpoint).
     --require-compare FAILS the build when no comparison frame resolves
     — a grid without one must never be presented as QA.
  2. Coverage of EVERY beat including the callback. With --story
     (+ --breakdown for the callback beat label), the build FAILS when
     any shot has no still in its frame range, or when the callback
     beat's shots have none (ep08 shipped a 9-slot grid that never
     covered beat 12, the callback).
"""
import argparse
import glob
import math
import os
import re
import sys
from PIL import Image, ImageDraw, ImageFont


def frame_num(path: str) -> int:
    m = re.search(r"(\d+)\.jpg$", os.path.basename(path))
    return int(m.group(1)) if m else 0


def parse_story(story_path: str) -> dict:
    """Parses shots + SHOT_BEATS + TOTAL out of a story.ts file.

    Returns {"shots": [{id, a, b, scene, subject}], "shot_beats": {shot: beat}, "total": int}.
    """
    txt = open(story_path, encoding="utf-8", errors="ignore").read()
    total = 0
    m = re.search(r"export const TOTAL\s*=\s*(\d+)", txt)
    if m:
        total = int(m.group(1))
    shots = []
    shot_re = re.compile(
        r"\{\s*id:\s*(\d+)\s*,\s*a:\s*(\d+)\s*,\s*b:\s*(\d+|TOTAL)[^}]*?scene:\s*\"([^\"]+)\"[^}]*?subject:\s*\"([^\"]+)\"",
    )
    for sm in shot_re.finditer(txt):
        b = total if sm.group(3) == "TOTAL" else int(sm.group(3))
        shots.append({"id": int(sm.group(1)), "a": int(sm.group(2)), "b": b, "scene": sm.group(4), "subject": sm.group(5)})
    shot_beats: dict[int, int] = {}
    bm = re.search(r"SHOT_BEATS[^=]*=\s*\{([\s\S]*?)\};", txt)
    if bm:
        for pm in re.finditer(r"(\d+)\s*:\s*(\d+)", bm.group(1)):
            shot_beats[int(pm.group(1))] = int(pm.group(2))
    return {"shots": shots, "shot_beats": shot_beats, "total": total}


def find_callback_beat(breakdown_path: str) -> int | None:
    """Beat id whose label says 'callback', from a breakdown.ts file."""
    txt = open(breakdown_path, encoding="utf-8", errors="ignore").read()
    for m in re.finditer(r"id:\s*(\d+)\s*,\s*label:\s*\"([^\"]*)\"", txt):
        if "callback" in m.group(2).lower():
            return int(m.group(1))
    return None


def check_coverage(stills: list[str], story: dict, callback_beat: int | None) -> list[str]:
    """Every shot needs >= 1 still in [a, b]; the callback beat's shots need one too."""
    frames = sorted(frame_num(f) for f in stills)
    gaps: list[str] = []
    callback_shots = []
    for s in story["shots"]:
        covered = [f for f in frames if s["a"] <= f <= s["b"]]
        if not covered:
            gaps.append(f"shot {s['id']} [{s['scene']}/{s['subject']}] frames {s['a']}–{s['b']}: no still")
        if callback_beat is not None and story["shot_beats"].get(s["id"]) == callback_beat:
            callback_shots.append(s)
            if not covered:
                gaps.append(f"CALLBACK beat {callback_beat} shot {s['id']} [{s['scene']}] frames {s['a']}–{s['b']}: no still — the payoff is never reviewed")
    return gaps


def pick_compare_frame(prev_stills_dir: str, prev_story_path: str | None, cur_story: dict | None) -> str | None:
    """Picks the previous episode's still closest to the current episode's dominant location."""
    files = sorted(glob.glob(os.path.join(prev_stills_dir, "*.jpg")), key=frame_num)
    if not files:
        return None
    if not prev_story_path or not cur_story or not cur_story["shots"]:
        print(f"[COMPARE] No --prev-story given: using first previous still {os.path.basename(files[0])} (pick the most similar location manually with --compare when the default is not representative)", file=sys.stderr)
        return files[0]
    prev = parse_story(prev_story_path)
    if not prev["shots"]:
        print(f"[COMPARE] Could not parse shots from {prev_story_path}: using first previous still", file=sys.stderr)
        return files[0]
    # Dominant scene = the scene with the most shots in the current episode.
    scenes: dict[str, int] = {}
    for s in cur_story["shots"]:
        scenes[s["scene"]] = scenes.get(s["scene"], 0) + 1
    dominant = max(scenes, key=lambda k: scenes[k])
    matches = [s for s in prev["shots"] if s["scene"] == dominant]
    if not matches:
        print(f"[COMPARE] Previous episode has no '{dominant}' scene: using first previous still", file=sys.stderr)
        return files[0]
    target = (matches[0]["a"] + matches[0]["b"]) // 2
    best = min(files, key=lambda f: abs(frame_num(f) - target))
    print(f"[COMPARE] Dominant scene '{dominant}' — previous shot {matches[0]['id']} (f{matches[0]['a']}–{matches[0]['b']}), picked {os.path.basename(best)} (nearest still to midpoint f{target})")
    return best


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for p in (
        "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ):
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                pass
    return ImageFont.load_default()


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("stills_dir")
    ap.add_argument("out_jpg")
    ap.add_argument("--cols", type=int, default=5)
    ap.add_argument("--tile-h", type=int, default=540)
    ap.add_argument("--labels", default="")
    ap.add_argument("--compare", default="", help="Explicit comparison still from the previous episode (cliche check)")
    ap.add_argument("--require-compare", action="store_true", help="Fail when no comparison frame resolves — a grid without one is incomplete")
    ap.add_argument("--story", default="", help="Current episode story.ts — enables per-shot + callback coverage checks")
    ap.add_argument("--breakdown", default="", help="Current episode breakdown.ts — locates the callback beat label")
    ap.add_argument("--prev-stills", default="", help="Previous episode stills dir — auto-pick the comparison frame from it")
    ap.add_argument("--prev-story", default="", help="Previous episode story.ts — match its shots by scene for the comparison pick")
    args = ap.parse_args()

    files = sorted(glob.glob(os.path.join(args.stills_dir, "*.jpg")), key=frame_num)
    if not files:
        raise SystemExit(f"No .jpg stills found in {args.stills_dir}")

    # (c2) Beat coverage: every shot — including the callback — needs a still.
    story = parse_story(args.story) if args.story else None
    if story is not None:
        if not story["shots"]:
            print(f"[COVERAGE] WARNING: could not parse any shots from {args.story} — coverage check skipped", file=sys.stderr)
        else:
            callback_beat = find_callback_beat(args.breakdown) if args.breakdown else None
            gaps = check_coverage(files, story, callback_beat)
            covered = len(story["shots"]) - len([g for g in gaps if not g.startswith("CALLBACK")])
            print(f"[COVERAGE] {covered}/{len(story['shots'])} shots covered" + (f", callback beat {callback_beat} covered" if callback_beat is not None and not any("CALLBACK" in g for g in gaps) else f", callback beat {callback_beat} NOT covered" if callback_beat is not None else ", no callback beat"))
            if gaps:
                print("[COVERAGE FAIL] The grid is incomplete — re-run render-stills with frames inside these ranges, then rebuild the sheet:", file=sys.stderr)
                for g in gaps:
                    print(f"  - {g}", file=sys.stderr)
                raise SystemExit(1)

    # (c1) Comparison frame: explicit --compare wins, else auto-pick from --prev-stills.
    compare_path = args.compare or ""
    if not compare_path and args.prev_stills:
        compare_path = pick_compare_frame(args.prev_stills, args.prev_story or None, story) or ""
    if args.require_compare and not compare_path:
        print("[COMPARE FAIL] --require-compare is set but no comparison frame resolved (pass --compare <prev-episode still> or --prev-stills <dir>). A QA grid without a comparison frame vs the previous episode is incomplete — it cannot catch cliche.", file=sys.stderr)
        raise SystemExit(2)
    if compare_path and not os.path.exists(compare_path):
        raise SystemExit(f"Comparison still not found: {compare_path}")

    custom_labels = [s.strip() for s in args.labels.split(",") if s.strip()] if args.labels else []
    # Tiles: the episode stills, then the comparison frame last (if any),
    # drawn with a red border so it cannot be mistaken for a current still.
    tiles: list[tuple[str, bool]] = [(f, False) for f in files]
    if compare_path:
        tiles.append((compare_path, True))
        print(f"[COMPARE] Comparison tile: {compare_path}")

    sample = Image.open(tiles[0][0])
    tile_h = args.tile_h
    tile_w = round(sample.width * tile_h / sample.height)
    pad = 8
    cols = max(1, min(args.cols, len(tiles)))
    rows = math.ceil(len(tiles) / cols)

    W = cols * tile_w + (cols + 1) * pad
    H = rows * tile_h + (rows + 1) * pad
    sheet = Image.new("RGB", (W, H), "#16181d")
    draw = ImageDraw.Draw(sheet)
    font = load_font(15)

    for idx, (f, is_compare) in enumerate(tiles):
        im = Image.open(f).convert("RGB").resize((tile_w, tile_h), Image.LANCZOS)
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (tile_w + pad)
        y0 = pad + r * (tile_h + pad)
        sheet.paste(im, (x0, y0))
        if is_compare:
            draw.rectangle([x0, y0, x0 + tile_w - 1, y0 + tile_h - 1], outline="#ef4444", width=6)

        fn = frame_num(f)
        sec = fn / 30.0
        tag = f"#{idx + 1:02d} f={fn} ({sec:.1f}s)"
        if is_compare:
            tag = f"COMPARE | prev episode | {os.path.basename(f)}"
        elif idx < len(custom_labels):
            tag += f" | {custom_labels[idx]}"
        bbox = draw.textbbox((0, 0), tag, font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        draw.rectangle([x0 + 6, y0 + 6, x0 + 16 + tw, y0 + 14 + th], fill="#0d0f14")
        draw.text((x0 + 11, y0 + 9), tag, fill="#f87171" if is_compare else "#facc15", font=font)

    os.makedirs(os.path.dirname(os.path.abspath(args.out_jpg)), exist_ok=True)
    sheet.save(args.out_jpg, quality=90)
    print(f"[CONTACT SHEET] Saved {args.out_jpg} ({sheet.size[0]}x{sheet.size[1]}, {len(files)} stills" + (" + 1 comparison frame" if compare_path else " (NO comparison frame)") + ")")


if __name__ == "__main__":
    main()
