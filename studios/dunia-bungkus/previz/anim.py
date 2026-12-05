"""Animation layer over the still painter: one storyboard shot + a time -> one frame.

A shot in the storyboard is still the data `stage.render_shot` understands, plus OPTIONAL motion:
  camera       start framing {zoom, center}                camera_to   end framing {zoom, center, ease}
  handheld     px of slow hand-held drift (default 2.0; 0 = locked tripod)
  idle         true (default): characters breathe a little
  items[].tween   [{prop, to, from?, t0, t1, ease}]  t0/t1 are 0..1 of the shot; prop is any numeric item key
                   (x, foot, scale, rot ...) or "hold.at.0" style paths are NOT supported: keep it flat
  items[].keys    [{t, set:{expr:"sad", arms:"up"}}]   discrete changes from time t (0..1) onward
  items[].who + speaking: the mouth opens ONLY while a word tagged with that same speaker is being said.
Everything is deterministic: same timeline + same frame number = same pixels (shards can run anywhere).
"""
import copy
import math
import zlib
import numpy as np
import cv2
from PIL import Image, ImageDraw

import paper
import stage

EASES = {
    'linear': lambda t: t,
    'in': lambda t: t * t,
    'out': lambda t: 1 - (1 - t) * (1 - t),
    'inout': lambda t: 3 * t * t - 2 * t * t * t,
    'soft': lambda t: 0.5 - 0.5 * math.cos(math.pi * t),
}


def ease(t, kind='inout'):
    t = max(0.0, min(1.0, t))
    if kind not in EASES:
        raise SystemExit(f'[ANIM_EASE] "{kind}" FIX: one of {sorted(EASES)}')
    return EASES[kind](t)


def lerp(a, b, t):
    return a + (b - a) * t


# ------------------------------------------------------------------ mouth
_OPEN = {'a': 0.95, 'o': 0.8, 'e': 0.6, 'i': 0.4, 'u': 0.45}
_CLOSED = set('bmp')


def mouth_at(words, who, t):
    """Mouth openness 0..1 for speaker `who` at second `t`, from word timings.
    Words of another speaker (or with no speaker, e.g. the narrator) NEVER move this mouth."""
    for w in words:
        if w['start'] - 0.02 <= t <= w['end'] + 0.04:
            if w.get('speaker') != who:
                return 0.0
            txt = ''.join(c for c in w['w'].lower() if c.isalpha()) or 'a'
            d = max(0.05, w['end'] - w['start'])
            u = max(0.0, min(0.999, (t - w['start']) / d))
            ch = txt[int(u * len(txt))]
            base = _OPEN.get(ch, 0.0 if ch in _CLOSED else 0.28)
            # syllable wobble so a long vowel still flaps
            wob = 0.75 + 0.25 * math.sin((t - w['start']) * 22.0)
            edge = min(1.0, (t - (w['start'] - 0.02)) / 0.05, ((w['end'] + 0.04) - t) / 0.05)
            return max(0.0, base * wob * edge)
    return 0.0


def _back(t):
    c1 = 1.70158
    c3 = c1 + 1
    return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2


def _blinking(t, who):
    """A blink every ~3.3 s (different phase per character), 4 frames long."""
    ph = (zlib.crc32(str(who).encode()) % 1000) / 1000.0 * 3.3
    return ((t + ph) % 3.3) < 0.13


_NO_POP = {'sky', 'wall_room', 'mist', 'glow', 'sun', 'moon', 'honest_shadow'}


def _popup(s, t_in):
    """Pop-up book build: every piece of paper rises and unfolds into place, back to front.
    shot.popup = {dur: 0.9, stagger: 0.07, rise: 140, t0: 0}. Pieces appear in z order."""
    pu = s.get('popup')
    if not pu or t_in is None:
        return
    dur, stag, rise, t0 = pu.get('dur', 0.9), pu.get('stagger', 0.07), pu.get('rise', 140), pu.get('t0', 0.0)
    pieces = sorted([it for it in s['items'] if it.get('type') not in _NO_POP and 'xf' not in it], key=lambda i: i.get('z', 0))
    for rank, it in enumerate(pieces):
        k = (t_in - t0 - rank * stag) / dur
        if k >= 1:
            continue
        if k <= 0:
            it['xf'] = {'s': 0.001, 'dy': rise}
            continue
        e = _back(k)
        it['xf'] = {'s': max(0.001, e), 'dy': rise * (1 - ease(k, 'out'))}


# ------------------------------------------------------------------ shot at time u
def _apply_tweens(it, u):
    for tw in it.get('tween', []):
        prop = tw['prop']
        t0, t1 = tw.get('t0', 0.0), tw.get('t1', 1.0)
        a = tw.get('from', it.get(prop))
        if a is None:
            raise SystemExit(f'[ANIM_TWEEN] item "{it.get("id") or it.get("who") or it.get("type")}" tween "{prop}" has no start. FIX: give "from" or set the key on the item')
        k = ease((u - t0) / max(1e-6, t1 - t0), tw.get('ease', 'inout'))
        it[prop] = lerp(a, tw['to'], k)
    for key in sorted(it.get('keys', []), key=lambda k: k['t']):
        if u >= key['t']:
            it.update(key['set'])
    it.pop('tween', None)
    it.pop('keys', None)


def shot_at(board, shot, u, t_abs, words, frame_no, t_in=None):
    """Resolve the storyboard shot into the static shot dict for time u (0..1 of the shot)."""
    s = copy.deepcopy(shot)
    tp = s.get('tempo') or {}  # one tempo per story: the same pace as the narrator (studio/lib/tempo.mjs)
    cam = s.get('camera', {})
    c0 = {'zoom': cam.get('zoom', 1.0), 'center': list(cam.get('center', [540, 960]))}
    to = s.get('camera_to')
    if to:
        k = ease((u - to.get('t0', 0.0)) / max(1e-6, to.get('t1', 1.0) - to.get('t0', 0.0)), to.get('ease', tp.get('ease', 'inout')))
        c0 = {'zoom': lerp(c0['zoom'], to.get('zoom', c0['zoom']), k),
              'center': [lerp(c0['center'][0], to.get('center', c0['center'])[0], k), lerp(c0['center'][1], to.get('center', c0['center'])[1], k)]}
    hh = float(s.get('handheld', tp.get('handheld', 2.0)))
    if hh:
        c0['center'][0] += hh * math.sin(t_abs * 0.9 + 1.3) + 0.4 * hh * math.sin(t_abs * 2.3)
        c0['center'][1] += hh * math.sin(t_abs * 0.7) + 0.4 * hh * math.sin(t_abs * 1.9 + 0.5)
    s['camera'] = c0
    s.pop('camera_to', None)
    idle = s.get('idle', True)
    ir, ia = float(tp.get('idle_rate', 1.0)), float(tp.get('idle_amp', 1.0))
    _popup(s, t_in)
    for it in s['items']:
        _apply_tweens(it, u)
        if it.get('type') == 'actor':
            who = it.get('who')
            if _blinking(t_abs, who):
                it['blink'] = True
            m = mouth_at(words, who, t_abs)
            if m > 0.04:
                it['mouth'] = m
            if idle and 'head_drop' not in it:
                it['head_drop'] = 0.02 * ia * math.sin(t_abs * 2.1 * ir + (zlib.crc32(str(who).encode()) % 7))
    return s


# ------------------------------------------------------------------ subtitles
def _active_group(subs, t):
    for g in subs:
        if g['start'] - 0.05 <= t <= g['end'] + 0.25:
            return g
    return None


def draw_subtitles(img, subs, t, K=None):
    """Lower-third captions with the spoken word highlighted. img is float RGB (H,W,3)."""
    g = _active_group(subs, t)
    if not g:
        return img
    K = K if K is not None else paper.K
    pil = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8))
    dr = ImageDraw.Draw(pil, 'RGBA')
    size = int(66 * K)
    f = paper.font('sans_bold', size)
    words = g['words']
    # break into lines by width; a word wider than the caption area shrinks the whole caption so nothing leaves the frame
    maxw = int(920 * K)
    widest = max(dr.textlength(w['w'], font=f) for w in words)
    if widest > maxw:
        size = max(int(24 * K), int(size * maxw / widest))
        f = paper.font('sans_bold', size)
    lines, cur, curw = [], [], 0
    sp = dr.textlength(' ', font=f)
    for i, w in enumerate(words):
        wl = dr.textlength(w['w'], font=f)
        if cur and curw + sp + wl > maxw:
            lines.append(cur)
            cur, curw = [], 0
        cur.append((i, w, wl))
        curw += wl + (sp if len(cur) > 1 else 0)
    if cur:
        lines.append(cur)
    lh = int(size * 1.25)
    block_h = lh * len(lines)
    y0 = int(1500 * K) - block_h // 2  # inside the safe zone, above the bottom UI of every platform
    for li, ln in enumerate(lines):
        total = sum(x[2] for x in ln) + sp * (len(ln) - 1)
        x = (img.shape[1] - total) / 2
        y = y0 + li * lh
        for i, w, wl in ln:
            active = w['start'] - 0.03 <= t <= w['end'] + 0.12
            past = t > w['end'] + 0.12
            fill = (255, 214, 92, 255) if active else ((255, 250, 238, 255) if past else (255, 250, 238, 215))
            for ox, oy in ((-2, 0), (2, 0), (0, -2), (0, 2), (-2, -2), (2, 2), (-2, 2), (2, -2)):
                dr.text((x + ox * K * 1.2, y + oy * K * 1.2), w['w'], font=f, fill=(34, 22, 14, 255))
            dr.text((x, y - (4 * K if active else 0)), w['w'], font=f, fill=fill)
            x += wl + sp
    return np.asarray(pil).astype(np.float32) / 255.0


# ------------------------------------------------------------------ transitions
def paper_wipe(a, b, p, seed=7):
    """b slides in over a with a torn paper edge. p in 0..1."""
    H, W = a.shape[:2]
    rng = np.random.default_rng(seed)
    jag = np.cumsum(rng.normal(0, 3.0, H)).astype(np.float32)
    jag = cv2.GaussianBlur(jag.reshape(-1, 1), (1, 0), 6).ravel() * paper.K
    jag -= jag.mean()
    edge = (W + 40 * paper.K) * (1 - p) + jag  # x where b starts
    xs = np.arange(W, dtype=np.float32)[None, :]
    m = (xs >= edge[:, None]).astype(np.float32)
    out = a * (1 - m[..., None]) + b * m[..., None]
    sh = cv2.GaussianBlur(np.clip(1 - np.abs(xs - edge[:, None]) / (22 * paper.K), 0, 1) * (xs < edge[:, None]), (0, 0), 6 * paper.K)
    out *= (1 - 0.35 * sh)[..., None]
    return np.clip(out, 0, 1)


def blend(kind, a, b, p):
    p = max(0.0, min(1.0, p))
    if kind == 'dissolve':
        k = ease(p, 'soft')
        return a * (1 - k) + b * k
    if kind == 'paper_wipe':
        return paper_wipe(a, b, ease(p, 'inout'))
    return b


# ------------------------------------------------------------------ the frame
def render_frame(tl, shot_idx, f):
    """Frame f (absolute, 24 fps grid) of shot `shot_idx` of the timeline -> float RGB (H,W,3). No transition."""
    sh = tl['shots'][shot_idx]
    a, b = sh['a'], sh['b']
    u = (f - a) / max(1, (b - a - 1))
    t_abs = f / tl['fps']
    shot = shot_at(tl['board'], sh['shot'], max(0.0, min(1.0, u)), t_abs, tl['words'], f, t_in=(f - a) / tl['fps'])
    paper.GRAIN_SEED[0] = 1000 + f
    S, _look = stage.render_shot(tl['board'], shot, None)
    return S.final


def frame_at(tl, f):
    """Final frame f, including a transition from the previous shot when f is inside one."""
    shots = tl['shots']
    idx = next((i for i, s in enumerate(shots) if s['a'] <= f < s['b']), len(shots) - 1)
    sh = shots[idx]
    img = render_frame(tl, idx, f)
    n = int(sh.get('transition_frames', 0))
    if idx > 0 and sh.get('transition', 'cut') != 'cut' and f - sh['a'] < n:
        prev = render_frame(tl, idx - 1, shots[idx - 1]['b'] - 1)
        img = blend(sh['transition'], prev, img, (f - sh['a'] + 1) / n)
    return img


def finalize(tl, img, f):
    """Upscale the working-resolution frame to the delivery size, then draw the captions sharp."""
    Wd, Hd = tl.get('width', 1080), tl.get('height', 1920)
    if img.shape[1] != Wd:
        img = cv2.resize(img, (Wd, Hd), interpolation=cv2.INTER_CUBIC)
    shots = tl['shots']
    idx = next((i for i, s in enumerate(shots) if s['a'] <= f < s['b']), len(shots) - 1)
    if not shots[idx]['shot'].get('no_subtitles'):
        img = draw_subtitles(img, tl['subs'], f / tl['fps'], K=Wd / 1080.0)
    return np.clip(img, 0, 1)
