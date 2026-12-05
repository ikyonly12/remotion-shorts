"""Previz CLI: storyboard JSON -> keyframe PNGs + QA report + captioned grid.

usage: python previz/render.py <storyboard.json> <out_dir> [--shots 1,4,7] [--workers 4]
exit 1 when any QA check fails (the grid still renders, failing shots are marked).
This is a 2.5D paper compositor (numpy/opencv), NOT a Remotion render: it is allowed
locally. The final video is rendered by the cloud workflow only.
"""
import argparse
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
sys.path.insert(0, HERE)


def _one(args):
    board_path, idx, out_dir = args
    import stage
    import qa
    with open(board_path, encoding='utf8') as f:
        board = json.load(f)
    shot = board['shots'][idx]
    if any(k in shot for k in ('frame', 'move', 'camera_path', 'frame_to')):   # stills show the middle of the camera move
        import motion
        shot = {**shot, 'camera': motion.camera_at({**shot, 'handheld': 0}, 0.5, 0.0, shot.get('tempo') or {}, board.get('cast', {}))}
    out = os.path.join(out_dir, f'shot_{idx + 1:02d}.png')
    try:
        S, look = stage.render_shot(board, shot, out)
        res = qa.check_shot(S, look, shot)
    except BaseException as e:  # one broken shot must not hide the others' results
        import traceback
        tb = traceback.format_exc().strip().splitlines()
        return idx, {'file': out, 'stats': {}, 'hero_view': None, 'cards': len(shot.get('ui', [])),
                     'problems': [{'level': 'fail', 'code': 'RENDER_ERROR', 'what': f'{type(e).__name__}: {e} @ {tb[-3].strip() if len(tb) > 2 else ""}',
                                   'fix': 'read the message; item types and params: `node studio.mjs explain previz`'}]}
    res['file'] = out
    return idx, res


def validate(board):
    import stage
    errs = []
    for k in ('title', 'cast', 'shots'):
        if k not in board:
            errs.append(f'[BOARD_FIELD] missing "{k}"')
    for i, s in enumerate(board.get('shots', [])):
        for k in ('title', 'caption', 'size', 'items'):
            if k not in s:
                errs.append(f'[SHOT_FIELD] shot {i + 1} missing "{k}"')
        if s.get('size') not in stage.SHOT_SIZES:
            errs.append(f'[SHOT_SIZE] shot {i + 1} size "{s.get("size")}" FIX: one of {stage.SHOT_SIZES}')
        if s.get('hero') and s['hero'] not in board.get('cast', {}):
            errs.append(f'[CAST_UNKNOWN] shot {i + 1} hero "{s["hero"]}"')
    return errs


def grid(board, results, out_dir, path):
    from PIL import Image, ImageDraw
    from paper import font
    n = len(board['shots'])
    cols = 4
    rows = (n + cols - 1) // cols
    cw, ch, cap, gap, head = 540, 960, 120, 18, 150
    G = Image.new('RGB', (cols * cw + (cols + 1) * gap, head + rows * (ch + cap + gap) + gap), (36, 30, 26))
    d = ImageDraw.Draw(G)
    d.text((gap + 6, 40), board['title'], font=font('serif_italic', 64), fill=(246, 236, 214))
    d.text((gap + 8, 118), board.get('subtitle', ''), font=font('sans_bold', 26), fill=(214, 168, 90))
    for i, shot in enumerate(board['shots']):
        r, k = divmod(i, cols)
        x, y = gap + k * (cw + gap), head + gap + r * (ch + cap + gap)
        res = results.get(i)
        if res and os.path.exists(res['file']):
            G.paste(Image.open(res['file']).convert('RGB').resize((cw, ch), Image.LANCZOS), (x, y))
        fails = [p['code'] for p in (res or {}).get('problems', []) if p['level'] == 'fail']
        mark, col = ('QA OK', (120, 200, 120)) if not fails else ('QA ✗ ' + ','.join(sorted(set(fails))), (235, 110, 90))
        d.text((x + 4, y + ch + 12), f'{i + 1:02d} {shot["title"]}', font=font('sans_bold', 30), fill=(246, 236, 214))
        d.text((x + 4, y + ch + 50), shot['caption'], font=font('serif_italic', 25), fill=(200, 186, 160))
        d.text((x + 4, y + ch + 84), mark, font=font('sans_bold', 20), fill=col)
    G.save(path, quality=90)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('board')
    ap.add_argument('out_dir')
    ap.add_argument('--shots', default='')
    ap.add_argument('--workers', type=int, default=4)
    a = ap.parse_args()
    with open(a.board, encoding='utf8') as f:
        board = json.load(f)
    errs = validate(board)
    if errs:
        print('\n'.join(errs))
        sys.exit(1)
    os.makedirs(a.out_dir, exist_ok=True)
    idxs = [int(s) - 1 for s in a.shots.split(',') if s] or list(range(len(board['shots'])))
    report_path = os.path.join(a.out_dir, 'qa_report.json')
    results = {}
    if os.path.exists(report_path):
        with open(report_path, encoding='utf8') as f:
            results = {int(k): v for k, v in json.load(f).get('shots', {}).items() if os.path.exists(v.get('file', ''))}
    with ProcessPoolExecutor(max_workers=a.workers) as ex:
        for idx, res in ex.map(_one, [(a.board, i, a.out_dir) for i in idxs]):
            results[idx] = res
    import cv2
    import qa
    fl = None
    drawn = all(os.path.exists(r.get('file', '')) for r in results.values())   # a RENDER_ERROR shot has no image
    if drawn and 0 in results and len(board['shots']) - 1 in results:
        fl = (cv2.imread(results[0]['file']), cv2.imread(results[len(board['shots']) - 1]['file']))
    board_problems = qa.check_board(board, results, fl) if (drawn and len(results) == len(board['shots'])) else []
    with open(report_path, 'w', encoding='utf8') as f:
        json.dump({'shots': {str(k): v for k, v in sorted(results.items())}, 'board': board_problems}, f, indent=1)
    grid(board, results, a.out_dir, os.path.join(a.out_dir, 'storyboard_grid.jpg'))
    nfail = 0
    for i in sorted(results):
        probs = results[i]['problems']
        f_ = [p for p in probs if p['level'] == 'fail']
        nfail += len(f_)
        print(f'[SHOT {i + 1:02d}] {"PASS" if not f_ else "FAIL"}')
        for p in probs:
            print(f'  {"✗" if p["level"] == "fail" else "!"} [{p["code"]}] {p["what"]}')
            print(f'    FIX: {p["fix"]}')
    print(f'[BOARD] {"PASS" if not board_problems else "FAIL"}')
    for p in board_problems:
        print(f'  ✗ [{p["code"]}] {p["what"]}\n    FIX: {p["fix"]}')
    nfail += len(board_problems)
    print(f'grid: {os.path.join(a.out_dir, "storyboard_grid.jpg")}')
    sys.exit(1 if nfail else 0)


if __name__ == '__main__':
    main()
