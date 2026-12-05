"""Motion v2: the world MOVES. Camera moves, a living world, acting while speaking, framing, transitions.

Everything here is deterministic (same shot + same time = same pixels) and driven by DATA the storyboard states:

  shot.frame      {"on": "<actor id>", "size": "wide|medium|close|insert", "shift": [dx, dy]}   auto framing: the system
                  puts the head on the upper third with lead room, never crops a face. Never type zoom/center by hand.
  shot.move       push_in | pull_out | pan_l | pan_r | rise | drop | drift | track | orbit | whip
                  a camera move whose size comes from the story's tempo (library/tempo.json), strong parallax between layers
  shot.camera_path  [{t, zoom, center, ease}]  free multi-key camera (t = 0..1 of the shot)
  shot.locked     true = a deliberately still camera (a held beat, at most ~10 % of the shots)
  the world       clouds drift, trees sway, glows flicker, characters breathe/sway and gesture while they talk,
                  paper confetti floats through the light (shot.motes: false to switch it off)
  transitions     cut | dissolve | paper_wipe | zoom_through | slide_l | slide_r | whip_l  (+ transition_center [x,y] 0..1)
"""
import math
import zlib
import numpy as np
import cv2

import rig

MOVES = ['push_in', 'pull_out', 'pan_l', 'pan_r', 'rise', 'drop', 'drift', 'track', 'orbit', 'whip']
SIZES = {'wide': 1.0, 'medium': 1.3, 'close': 1.75, 'insert': 1.0}
TRANSITIONS = ['cut', 'dissolve', 'paper_wipe', 'zoom_through', 'slide_l', 'slide_r', 'whip_l']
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


def _h(*parts):
    return zlib.crc32('|'.join(str(p) for p in parts).encode()) & 0xffff


# ------------------------------------------------------------------ framing
def head_of(items, who, cast):
    """World position of a character's head centre and its radius (None when the character is not in the shot)."""
    for it in items:
        if it.get('type') == 'actor' and it.get('who') == who:
            ap = cast.get(who) or {}
            B = {k: v * it.get('s', 1.0) for k, v in rig.BODY[ap.get('body', 'adult')].items()}
            foot, seat_y = it.get('foot', 1700), None
            if it.get('seated') and isinstance(it.get('sit_on'), str) and it['sit_on'].startswith('@'):
                sid = it['sit_on'][1:].split('.', 1)[0]
                ch = next((i for i in items if i.get('id') == sid), None)
                if ch:
                    seat_y = ch.get('seat_y', 1480)
                    foot = ch.get('seat_y', 1480) + 40
            x = it.get('x', next((i.get('x') for i in items if i.get('id') == (it.get('sit_on') or '@')[1:].split('.', 1)[0]), 540))
            hip_y = rig.hip_height(B, foot, bool(it.get('seated')), seat_y)
            sh_y = hip_y - (B['sh'] - B['hip'])
            return (x if x is not None else 540, sh_y - B['neck'] - B['head'] * 0.8, B['head'], it.get('facing', 1), foot)
    return None


def auto_frame(items, cast, spec):
    """{"on", "size", "shift"} -> {zoom, center}: head on the upper third, lead room in the facing direction, inside the canvas."""
    h = head_of(items, spec['on'], cast)
    if h is None:
        raise SystemExit(f'[FRAME_ON] frame.on "{spec["on"]}" is not an actor in this shot. FIX: use the id of an actor drawn in the shot')
    hx, hy, hr, facing, foot = h
    size = spec.get('size', 'medium')
    z = float(spec.get('zoom', SIZES.get(size, 1.3)))
    vw, vh = 1080 / z, 1920 / z
    # where the head sits in the frame: close shots a little higher so the face has room to breathe, wide shots lower
    head_at = {'wide': 0.40, 'medium': 0.36, 'close': 0.38, 'insert': 0.5}.get(size, 0.36)
    cx = hx + (facing or 1) * 0.07 * vw + spec.get('shift', [0, 0])[0]
    cy = hy + (0.5 - head_at) * vh + spec.get('shift', [0, 0])[1]
    cx = min(max(cx, vw / 2), 1080 - vw / 2) if z > 1.0001 else 540
    cy = min(max(cy, vh / 2), 1920 - vh / 2) if z > 1.0001 else 960
    return {'zoom': z, 'center': [cx, cy]}


# ------------------------------------------------------------------ camera
def _move_path(kind, base, tp, hero_xy, rev=False):
    """Camera keys of a move preset. Sizes come from the tempo (zoom delta Z, pan P): slow stories move gently but ALWAYS move."""
    z0, (cx, cy) = base['zoom'], base['center']
    Z, P = tp.get('cam_zoom', 0.16), tp.get('cam_pan', 90.0)
    sgn = -1 if rev else 1
    if kind == 'push_in':
        a, b = (z0, [cx, cy]), (z0 + Z, [cx + (hero_xy[0] - cx) * 0.25 if hero_xy else cx, cy + (hero_xy[1] - cy) * 0.30 if hero_xy else cy])
    elif kind == 'pull_out':
        a, b = (z0 + Z, [cx, cy]), (z0, [cx, cy])
    elif kind == 'pan_l':
        a, b = (z0, [cx + P * 0.5, cy]), (z0 + 0.03, [cx - P * 0.5, cy])
    elif kind == 'pan_r':
        a, b = (z0, [cx - P * 0.5, cy]), (z0 + 0.03, [cx + P * 0.5, cy])
    elif kind == 'rise':
        a, b = (z0, [cx, cy + P * 0.6]), (z0 + 0.04, [cx, cy - P * 0.6])
    elif kind == 'drop':
        a, b = (z0, [cx, cy - P * 0.6]), (z0 + 0.04, [cx, cy + P * 0.6])
    elif kind == 'drift':
        a, b = (z0, [cx - P * 0.35 * sgn, cy + P * 0.3]), (z0 + Z * 0.5, [cx + P * 0.35 * sgn, cy - P * 0.3])
    elif kind == 'track':
        tx = hero_xy[0] if hero_xy else cx
        a, b = (z0, [cx - (tx - cx) * 0.0 - P * 0.35, cy]), (z0 + Z * 0.4, [cx + P * 0.35, cy])
    elif kind == 'orbit':
        a, b = (z0 + Z * 0.5, [cx - P * 0.55, cy]), (z0 + Z * 0.5, [cx + P * 0.55, cy])
    elif kind == 'whip':
        a, b = (z0, [cx, cy]), (z0 + Z * 0.3, [cx + P * 1.4, cy])
    else:
        raise SystemExit(f'[MOVE] "{kind}" FIX: one of {MOVES}')
    return a, b


def camera_at(s, u, t_abs, tp, cast):
    """The camera of shot `s` at u (0..1 of the shot): auto frame, move preset, camera_path or camera/camera_to, then handheld."""
    items = s.get('items', [])
    base = None
    if s.get('frame'):
        base = auto_frame(items, cast, s['frame'])
    cam = s.get('camera', {})
    if base is None:
        base = {'zoom': cam.get('zoom', 1.0), 'center': list(cam.get('center', [540, 960]))}
    c = {'zoom': base['zoom'], 'center': list(base['center'])}
    hero_xy = None
    if s.get('hero'):
        hh = head_of(items, s['hero'], cast)
        if hh:
            hero_xy = (hh[0], hh[1])
    if s.get('camera_path'):
        ks = sorted(s['camera_path'], key=lambda k: k['t'])
        for a, b in zip(ks, ks[1:]):
            if a['t'] <= u <= b['t']:
                k = ease((u - a['t']) / max(1e-6, b['t'] - a['t']), b.get('ease', tp.get('ease', 'inout')))
                za, zb = a.get('zoom', base['zoom']), b.get('zoom', base['zoom'])
                ca, cb = a.get('center', base['center']), b.get('center', base['center'])
                c = {'zoom': lerp(za, zb, k), 'center': [lerp(ca[0], cb[0], k), lerp(ca[1], cb[1], k)]}
                break
        else:
            last = ks[0] if u < ks[0]['t'] else ks[-1]
            c = {'zoom': last.get('zoom', base['zoom']), 'center': list(last.get('center', base['center']))}
    elif s.get('move') or s.get('frame_to'):
        end = auto_frame(items, cast, s['frame_to']) if s.get('frame_to') else None
        if s.get('move') and not end:
            (za, ca), (zb, cb) = _move_path(s['move'], base, tp, hero_xy, rev=bool(s.get('move_rev')))
        else:
            za, ca, zb, cb = base['zoom'], base['center'], end['zoom'], end['center']
        k = ease(u, s.get('ease', tp.get('ease', 'inout')))
        if s.get('move') == 'whip':   # holds, then whips in the last quarter
            k = ease((u - 0.72) / 0.28, 'in')
        c = {'zoom': lerp(za, zb, k), 'center': [lerp(ca[0], cb[0], k), lerp(ca[1], cb[1], k)]}
        if s.get('move') == 'orbit':   # the camera swings across and breathes in and out
            c['zoom'] += 0.03 * math.sin(math.pi * u * 2)
    elif s.get('camera_to'):
        to = s['camera_to']
        k = ease((u - to.get('t0', 0.0)) / max(1e-6, to.get('t1', 1.0) - to.get('t0', 0.0)), to.get('ease', tp.get('ease', 'inout')))
        c = {'zoom': lerp(c['zoom'], to.get('zoom', c['zoom']), k),
             'center': [lerp(c['center'][0], to.get('center', c['center'])[0], k), lerp(c['center'][1], to.get('center', c['center'])[1], k)]}
    hh = float(s.get('handheld', tp.get('handheld', 2.0)))
    if hh:
        c['center'][0] += hh * math.sin(t_abs * 0.9 + 1.3) + 0.4 * hh * math.sin(t_abs * 2.3)
        c['center'][1] += hh * math.sin(t_abs * 0.7) + 0.4 * hh * math.sin(t_abs * 1.9 + 0.5)
    if c['zoom'] > 1.0001:   # never show past the paper edge
        vw, vh = 1080 / c['zoom'], 1920 / c['zoom']
        c['center'][0] = min(max(c['center'][0], vw / 2), 1080 - vw / 2)
        c['center'][1] = min(max(c['center'][1], vh / 2), 1920 - vh / 2)
    return c


def camera_travel(s, dur, tp, cast=None):
    """(zoom delta, pan px, seconds) of a storyboard shot's camera: what the tempo gate measures."""
    items = s.get('items', [])
    if s.get('locked'):
        return 0.0, 0.0
    if s.get('camera_path'):
        ks = sorted(s['camera_path'], key=lambda k: k['t'])
        dz = max(k.get('zoom', 1) for k in ks) - min(k.get('zoom', 1) for k in ks)
        dp = max(math.hypot(a.get('center', [540, 960])[0] - b.get('center', [540, 960])[0], a.get('center', [540, 960])[1] - b.get('center', [540, 960])[1]) for a in ks for b in ks)
        return dz, dp
    if s.get('move'):
        (za, ca), (zb, cb) = _move_path(s['move'], {'zoom': 1.0, 'center': [540, 960]}, tp, None)
        return abs(zb - za), math.hypot(cb[0] - ca[0], cb[1] - ca[1])
    if s.get('frame_to') and s.get('frame') and cast is not None:
        a, b = auto_frame(items, cast, s['frame']), auto_frame(items, cast, s['frame_to'])
        return abs(b['zoom'] - a['zoom']), math.hypot(b['center'][0] - a['center'][0], b['center'][1] - a['center'][1])
    to = s.get('camera_to')
    if to:
        cam = s.get('camera', {})
        return abs(to.get('zoom', cam.get('zoom', 1)) - cam.get('zoom', 1)), math.hypot(*(np.array(to.get('center', cam.get('center', [540, 960]))) - np.array(cam.get('center', [540, 960]))))
    return 0.0, 0.0


# ------------------------------------------------------------------ a living world
_ACTOR_SKIP = ('xf',)


def _add_xf(it, dx=0.0, dy=0.0, ds=0.0):
    xf = it.setdefault('xf', {'s': 1.0, 'dy': 0.0})
    xf['s'] = xf.get('s', 1.0) * (1.0 + ds)
    xf['dy'] = xf.get('dy', 0.0) + dy
    xf['dx'] = xf.get('dx', 0.0) + dx


def life(s, t_in, t_abs, tp, speaking):
    """Every shot is alive: drifting clouds, swaying trees, flickering lights, breathing and swaying characters,
    paper confetti in the light. Amplitudes and speed follow the story's tempo (idle_amp / idle_rate)."""
    amp, rate = float(tp.get('idle_amp', 1.0)), float(tp.get('idle_rate', 1.0))
    t = t_abs * rate
    for n, it in enumerate(s['items']):
        k = it.get('type')
        ph = (_h(k, it.get('x', 0), n) % 628) / 100.0
        if k == 'cloud':
            _add_xf(it, dx=(12 + (_h(n) % 10)) * t_in * rate * (1 if n % 2 else -1) * 0.8)
        elif k in ('sun', 'moon'):
            _add_xf(it, ds=0.03 * amp * math.sin(t * 1.1 + ph))
        elif k == 'hills':
            _add_xf(it, dx=5.0 * t_in * rate)
        elif k == 'tree':
            _add_xf(it, dx=4.0 * amp * math.sin(t * 1.2 + ph), ds=0.014 * amp * math.sin(t * 1.5 + ph))
        elif k == 'mist':
            _add_xf(it, dx=30 * math.sin(t * 0.35 + ph))
        elif k == 'glow':
            it['strength'] = it.get('strength', 1.0) * (1 + 0.05 * math.sin(t * 5 + ph) + 0.03 * math.sin(t * 11.3 + ph))
        elif k in ('dry_leaf', 'spider_web'):
            _add_xf(it, dx=6 * amp * math.sin(t * 1.6 + ph), dy=3 * amp * math.sin(t * 1.1 + ph))
        elif k == 'letter_stack':
            _add_xf(it, dy=-5 * amp * abs(math.sin(t * 1.3 + ph)))
        elif k == 'actor' and not it.get('seated') and not str(it.get('sit_on', '')).startswith('@'):
            talk = it.get('who') in speaking
            _add_xf(it, dx=(3.0 + 3.0 * talk) * amp * math.sin(t * 1.5 + ph), ds=(0.007 + 0.006 * talk) * amp * math.sin(t * 2.0 + ph))
        elif k == 'actor':
            talk = it.get('who') in speaking
            _add_xf(it, dx=1.5 * amp * math.sin(t * 1.3 + ph), ds=(0.004 + 0.004 * talk) * amp * math.sin(t * 2.0 + ph))
    if s.get('motes') is not False:
        s['items'].append({'type': 'motes', 'z': 64, 'n': int(tp.get('motes', 22)), 't': t_abs, 'seed': _h(s.get('title', ''), s.get('size', '')), 'speed': rate})


_GESTURES = ['offer', 'down', 'hip', 'down', 'point', 'down']


def speech_acting(s, t_abs, words, who_speaking):
    """While a character speaks: arms gesture on the beat of the words and the head nods; set arms/targets/hold by hand to override."""
    for it in s['items']:
        if it.get('type') != 'actor' or it.get('who') not in who_speaking:
            continue
        if it.get('targets') or it.get('hold') or it.get('seated') or ('arms' in it and it['arms'] != 'down'):
            it['head_drop'] = it.get('head_drop', 0.0) + 0.035 * math.sin(t_abs * 6.0 + _h(it['who']) % 7)
            continue
        wi = int(t_abs * 1.5 + _h(it['who']) % 5)
        g = _GESTURES[wi % len(_GESTURES)]
        it['arms'] = {'R': g, 'L': 'down'} if g != 'down' else 'down'
        it['head_drop'] = it.get('head_drop', 0.0) + 0.04 * math.sin(t_abs * 6.0 + _h(it['who']) % 7)


# ------------------------------------------------------------------ transitions
def _warp(img, s, cx, cy, dx=0.0):
    H, W = img.shape[:2]
    M = np.float32([[s, 0, cx * W * (1 - s) + dx], [0, s, cy * H * (1 - s)]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def zoom_through(a, b, p, center=(0.5, 0.5)):
    """The camera dives through a point (a door, the tin's opening): the old shot rushes past, the new one settles in."""
    k = p * p * (3 - 2 * p)
    cx, cy = center
    old = _warp(a, 1.0 + 2.6 * k ** 1.6, cx, cy)
    new = _warp(b, 0.45 + 0.55 * k ** 0.7, cx, cy)
    w = float(np.clip((p - 0.25) / 0.5, 0, 1))
    w = w * w * (3 - 2 * w)
    return np.clip(old * (1 - w) + new * w, 0, 1)


def slide(a, b, p, direction=1):
    """The next page slides in over the old one, which moves away slower (parallax) and darkens under the paper edge."""
    H, W = a.shape[:2]
    k = p * p * (3 - 2 * p)
    off = int(round(W * (1 - k)) * direction)
    out = _warp(a, 1.0, 0.5, 0.5, dx=-direction * W * 0.28 * k)
    shade = 1 - 0.35 * k
    out = out * shade
    nb = np.roll(b, off, axis=1)
    m = np.zeros((H, W), np.float32)
    if direction > 0:
        m[:, max(0, off):] = 1.0
        edge = max(0, off)
    else:
        m[:, :max(0, W + off)] = 1.0
        edge = max(0, W + off)
    m3 = m[..., None]
    out = out * (1 - m3) + nb * m3
    xs = np.arange(W, dtype=np.float32)[None, :]
    sh = np.clip(1 - np.abs(xs - edge) / (26.0 * max(1.0, W / 540)), 0, 1) * (1 - m)
    return np.clip(out * (1 - 0.30 * sh)[..., None], 0, 1)


def whip(a, b, p, direction=1):
    """A fast horizontal whip: both shots smear sideways and swap in the middle."""
    H, W = a.shape[:2]
    k = p * p * (3 - 2 * p)
    src = a if k < 0.5 else b
    off = (k if k < 0.5 else k - 1.0) * W * 1.6 * direction
    img = _warp(src, 1.0, 0.5, 0.5, dx=-off)
    amt = int(max(1, abs(math.sin(math.pi * k)) * W * 0.16)) | 1
    ker = np.zeros((1, amt), np.float32)
    ker[0, :] = 1.0 / amt
    return np.clip(cv2.filter2D(img, -1, ker, borderType=cv2.BORDER_REPLICATE), 0, 1)
