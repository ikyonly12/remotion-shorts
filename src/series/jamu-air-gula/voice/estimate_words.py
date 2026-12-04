#!/usr/bin/env python3
"""Estimate voice/words.json from voice/lines.json BEFORE the voice exists.

ESTIMATED TIMING — the voice agent MUST overwrite words.json with real
ElevenLabs timings (and re-run the retime pass on story.ts). This file exists
only so world.ts / story.ts / gates can compile and be built now.

Model: 183 words, target 62.0 s total (SCRIPT.md estimate @ 2.95 wps).
11 inter-line pauses of 0.06 s (lines.json `pause`); speech time 61.34 s
distributed per line proportional to (words / speed); inside a line, word
durations are proportional to character length with 0.03 s inter-word gaps.
The standalone "—" token gets a fixed 0.10 s (speechLipAt skips it).

Also prints the shot-boundary frame table for story.ts (shots split at the
clause boundaries documented in SHOTPLAN.md).
"""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
LINES = json.loads((HERE / "lines.json").read_text())
TOTAL_TARGET_S = 62.0
PAUSE_S = 0.06
GAP_S = 0.03

lines = LINES["lines"]
# Tokenize exactly like the voice pipeline: split on spaces, keep punctuation.
tokenized = [[w for w in ln["text"].split(" ")] for ln in lines]
weights = [len(toks) / ln["voice_settings"]["speed"] for toks, ln in zip(tokenized, lines)]
speech_s = TOTAL_TARGET_S - PAUSE_S * (len(lines) - 1)
scale = speech_s / sum(weights)

words = []
t = 0.0
for toks, ln, w in zip(tokenized, lines, weights):
    line_s = w * scale
    # Fixed 0.10 s for the standalone "—" token; the rest shares the line time.
    dash_n = sum(1 for tok in toks if tok == "—")
    gap_total = GAP_S * max(0, len(toks) - 1)
    flex_s = line_s - dash_n * 0.10 - gap_total
    assert flex_s > 0, f"line too short for gaps: {ln['text']}"
    char_total = sum(max(1, len(tok)) for tok in toks if tok != "—")
    cur = t
    for tok in toks:
        if tok == "—":
            dur = 0.10
        else:
            dur = flex_s * max(1, len(tok)) / char_total
        words.append(
            {
                "word": tok,
                "s": round(cur, 4),
                "e": round(cur + dur, 4),
                "speaker": ln["speaker"],
                "mood": ln["mood"],
            }
        )
        cur += dur + GAP_S
    t = cur - GAP_S + PAUSE_S  # end of line + pause before next line

# Shot splits: (shot_id, line_idx, first_word_idx_in_line, last_word_idx_in_line)
# Clause boundaries per SHOTPLAN.md / story.ts header.
SPLITS = [
    (1, 0, 0, 7), (2, 0, 8, 12),
    (3, 1, 0, 9), (4, 1, 10, 15),
    (5, 2, 0, 6), (6, 2, 7, 11),
    (7, 3, 0, 15),
    (8, 4, 0, 2), (9, 4, 3, 12),
    (10, 5, 0, 6), (11, 5, 7, 17),
    (12, 6, 0, 11),
    (13, 7, 0, 8), (14, 7, 9, 13),
    (15, 8, 0, 7), (16, 8, 8, 11),
    (17, 9, 0, 11), (18, 9, 12, 23),
    (19, 10, 0, 21),
    (20, 11, 0, 10),
]

# Flat word index per line.
line_offsets = []
acc = 0
for toks in tokenized:
    line_offsets.append(acc)
    acc += len(toks)

def word_at(line_idx, wi):
    return words[line_offsets[line_idx] + wi]

total_frames = math.ceil(words[-1]["e"] * 30) + 12
print(f"words={len(words)} last_end={words[-1]['e']:.2f}s TOTAL={total_frames}f ({total_frames / 30:.2f}s)")
print("SHOTS (id: a-b, first word):")
bounds = []
for i, (sid, li, w0, w1) in enumerate(SPLITS):
    first = word_at(li, w0)
    a = round(first["s"] * 30)
    if i + 1 < len(SPLITS):
        n_sid, n_li, n_w0, _ = SPLITS[i + 1]
        b = round(word_at(n_li, n_w0)["s"] * 30)
    else:
        b = total_frames
    bounds.append((sid, a, b))
    print(f"  {sid}: a={a} b={b} first='{first['word']}' ({first['s']:.2f}s)")

# Kicks: "sakti!" (L5), first "mogok" (L7), "enakan." (L12).
def find_word(line_idx, target):
    for wi, tok in enumerate(tokenized[line_idx]):
        if tok == target:
            return word_at(line_idx, wi)
    raise ValueError(target)

for label, li, target in [("sakti!", 4, "sakti!"), ("mogok", 6, "mogok"), ("enakan.", 11, "enakan.")]:
    w = find_word(li, target)
    print(f"KICK {label}: t={w['s']:.2f}")

(HERE / "words.json").write_text(json.dumps(words, indent=2, ensure_ascii=False) + "\n")
print(f"wrote {HERE / 'words.json'} ({len(words)} words, ESTIMATED)")
