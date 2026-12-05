"""Shard renderer: timeline.json frames [--first, --last) -> one mp4 (video only).

Looks: the painter makes 12 unique frames per second; each is shown twice at 24 fps
("on twos", like a filmed miniature). Frames are a pure function of (timeline, frame number),
so any shard can run on any machine and the stitched result is seamless.

usage: python previz/video.py <timeline.json> <out.mp4> [--first N] [--last N] [--workers W] [--png-dir DIR]
  --png-dir writes every unique frame as PNG instead of encoding (QA stills from the same code path).
Run locally ONLY for 1-3 test frames; full videos are rendered by the cloud workflow.
"""
import argparse
import json
import os
import subprocess
import sys
import time
from concurrent.futures import ProcessPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

_TL = {}


def _init(path):
    with open(path, encoding='utf8') as f:
        os.environ['PW_SCALE'] = str(json.load(f).get('render_scale', 0.75))  # before paper is imported
    with open(path, encoding='utf8') as f:
        _TL['tl'] = json.load(f)


def _frame(f):
    import numpy as np
    import anim
    img = anim.finalize(_TL['tl'], anim.frame_at(_TL['tl'], f), f)
    return f, (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)


def unique_frames(first, last, step=2):
    return [f for f in range(first, last) if f % step == 0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('timeline')
    ap.add_argument('out')
    ap.add_argument('--first', type=int, default=0)
    ap.add_argument('--last', type=int, default=None)
    ap.add_argument('--workers', type=int, default=2)
    ap.add_argument('--png-dir')
    a = ap.parse_args()
    with open(a.timeline, encoding='utf8') as f:
        tl = json.load(f)
    last = tl['total_frames'] if a.last is None else min(a.last, tl['total_frames'])
    fps = tl['fps']
    step = max(1, round(fps / tl.get("unique_fps", 12)))
    frames = unique_frames(a.first - (a.first % step), last, step)
    t0 = time.time()
    import cv2
    pool = ProcessPoolExecutor(max_workers=a.workers, initializer=_init, initargs=(a.timeline,))
    if a.png_dir:
        os.makedirs(a.png_dir, exist_ok=True)
        for f, rgb in pool.map(_frame, frames):
            cv2.imwrite(os.path.join(a.png_dir, f'f{f:06d}.png'), cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR))
        print(f'wrote {len(frames)} PNG in {time.time() - t0:.1f}s')
        return 0
    h, w = None, None
    proc = None
    n = 0
    for f, rgb in pool.map(_frame, frames):
        if proc is None:
            h, w = rgb.shape[:2]
            cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(fps),
                   '-i', '-', '-an', '-vf', f'scale={tl.get("width", 1080)}:{tl.get("height", 1920)}:flags=lanczos',
                   '-c:v', 'libx264', '-preset', 'medium', '-crf', str(tl.get('crf', 19)), '-pix_fmt', 'yuv420p',
                   '-r', str(fps), a.out]
            proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        for rep in range(step):
            ff = f + rep
            if a.first <= ff < last:
                proc.stdin.write(rgb.tobytes())
                n += 1
        if n % 150 == 0:
            print(f'  {n}/{last - a.first} frames, {time.time() - t0:.0f}s', flush=True)
    proc.stdin.close()
    rc = proc.wait()
    print(f'shard [{a.first},{last}): {n} frames in {time.time() - t0:.1f}s -> {a.out} (ffmpeg rc={rc})')
    return rc


if __name__ == '__main__':
    sys.exit(main())
