"""Render one shot from data. The storyboard JSON is the only thing an episode writes.

Items are drawn in z order (painter's algorithm), so "who is in front of what" is a
number in the data, never the order of lines in code. Items behind the focus plane
(z < focus_z) are blurred once (depth of field). The camera is a zoom + framing centre.
"""
import numpy as np
import paper
from paper import Scene, push, pop, reset_xf, load_look, grade, finish, scale_about, shift, blur, M
import props
import rig
import ui

SHOT_SIZES = ('wide', 'medium', 'close', 'insert')


def _resolve(v, ids):
    """'@bike.seat' -> anchor point of item 'bike'."""
    if isinstance(v, str) and v.startswith('@'):
        iid, key = v[1:].split('.', 1)
        if iid not in ids:
            raise SystemExit(f'[ANCHOR_REF] "{v}" FIX: give an item "id": "{iid}" with an anchor type ({list(props.ANCHORS)})')
        it = ids[iid]
        return props.ANCHORS[it['type']](it)[key]
    if isinstance(v, dict):
        return {k: _resolve(x, ids) for k, x in v.items()}
    return v


def _actor(S, it, cast, ids, ctx, hero):
    who = it['who']
    if who not in cast:
        raise SystemExit(f'[CAST_UNKNOWN] actor "{who}" FIX: add it to "cast" or use one of {list(cast)}')
    ap = cast[who]
    s = it.get('s', 1.0)
    seated = it.get('seated', False)
    seat_y = None
    x, foot = it.get('x'), it.get('foot')
    if seated:
        seat = it.get('sit_on')
        if seat == 'floor':          # lesehan: sitting on the floor/mat is a real seat too
            seat_y = None
        elif seat:
            sx, seat_y = _resolve(seat if '.' in seat else seat + '.seat', ids)
            x = sx
            if foot is None:
                iid = seat[1:].split('.', 1)[0]
                foot = props.ANCHORS[ids[iid]['type']](ids[iid]).get('floor', seat_y + 266 * s)
        else:
            S.notes.append({'kind': 'seated_no_seat', 'who': who})
    if x is None or foot is None:
        raise SystemExit(f'[ACTOR_POS] actor "{who}" needs "x" and "foot" (or "seated": true + "sit_on": "@<chair id>")')
    targets = _resolve(it.get('targets'), ids) or {}
    leg_targets = _resolve(it.get('leg_targets'), ids)
    hand_poses = dict(it.get('hand_poses', {}))
    hold = it.get('hold')
    hold_draw = None
    view = it.get('view', 'front')
    if hold:
        obj = dict(hold['item'])
        sh, reach, sh_y = rig.shoulders(ap, x, foot, s, view, it.get('facing', 1), seated, it.get('head_drop', 0.0), seat_y)
        # default: at the waist/chest with the arms mostly extended (a short reach makes the
        # elbows jut out sideways like hands-on-hips)
        ox, oy = hold.get('at', [x, sh_y + 0.72 * reach])
        w, h = obj.get('w', 260), obj.get('h', 170)
        grip = hold.get('hands', 'both')
        if grip in ('L', 'R'):
            # one hand holds with the arm on the prop's side, never across the body
            near = 'L' if ox < x else 'R'
            if near != grip:
                S.notes.append({'kind': 'hold_side_swapped', 'who': who, 'from': grip, 'to': near})
                grip = near
        # hands hold the prop at its SIDE EDGES, lower half: the wrist sits just outside the
        # edge so palm + thumb wrap it and the forearm stays visible (HAND_HIDDEN)
        gx = w * 0.5 + 8 * s
        gy = h * 0.18
        # one hand holds the prop by its NEAR end (the edge closest to the body)
        edge = {'L': -1, 'R': 1} if grip == 'both' else {grip: (1 if ox < x else -1)}
        # never let a held prop float: pull it toward the shoulder until the grip is reachable
        for side in edge:
            gp = np.array([ox + edge[side] * gx, oy + gy])
            v = gp - sh[side]
            d = float(np.hypot(*v))
            if d > reach * 0.95:
                corr = v / d * (d - reach * 0.95)
                ox, oy = ox - corr[0], oy - corr[1]
                S.notes.append({'kind': 'hold_reach', 'who': who, 'item': obj['type'], 'moved': float(d - reach * 0.95)})
        obj['x'], obj['y'] = ox, oy
        for side in edge:
            targets.setdefault(side, (obj['x'] + edge[side] * gx, obj['y'] + gy))
            hand_poses.setdefault(side, 'grip')
        hold_draw = lambda: props.REG[obj['type']](S, obj, ctx)
    is_hero = who == hero
    if is_hero:
        S.begin_capture()
    rig.actor(S, ap, x, foot, s, view=view, facing=it.get('facing', 1), arms=it.get('arms', 'down'),
              expr=it.get('expr', 'neutral'), look=it.get('look', 0.0), seated=seated, targets=targets,
              leg_targets=leg_targets, hand_poses=hand_poses, hold_draw=hold_draw, head_drop=it.get('head_drop', 0.0),
              ground=it.get('ground', True), name=who, seat_y=seat_y, mouth=it.get('mouth'), blink=it.get('blink'))
    if is_hero:
        cov = S.end_capture()
        S.notes.append({'kind': 'hero', 'who': who, 'mask': cov, 'view': view})
    if f'face:{who}' in S.tracked:
        S.tracked[f'face:{who}']['meta']['allow_crop'] = it.get('allow_face_crop', False)


def _honest_shadow(S, it, cast, ctx):
    """Upgrade 1: the shadow shows what the character hides. Same rig, different pose.
    A cast shadow is ANCHORED: it starts at the actor's feet, runs across the floor to the
    wall base (floor_y of the room) and climbs the wall from there. It never floats."""
    ap = cast[it['who']]
    pose = dict(it.get('pose', {}))
    x, foot, s = it['x'], it['foot'], it.get('s', 1.0)
    sil = rig.silhouette(S.img.shape[:2], ap, x, foot, s, **pose)
    sc = it.get('scale', 1.2)
    sil = scale_about(sil, x, foot, sc)
    dx = it.get('offset', [140, 0])[0]
    wall_y = ctx.get('floor_y', foot)
    rise = min(wall_y, foot) - foot          # <= 0: feet of the shadow sit ON the wall base
    sil = shift(sil, dx, rise)
    B = rig.BODY[ap.get('body', 'adult')]
    hw = B['hipw'] * s * sc * 0.8
    if rise < 0:   # floor part: a band from the feet to where the wall starts
        S.darken(blur(M().poly([(x - hw * 0.8, foot), (x + hw * 0.8, foot), (x + dx + hw, wall_y), (x + dx - hw, wall_y)]).get(), it.get('soft', 6) * 1.5), it.get('strength', 0.78) * 0.75)
    sil = blur(sil, it.get('soft', 6))
    S.darken(sil, it.get('strength', 0.78))
    S.notes.append({'kind': 'honest_shadow', 'mask': sil})


def _layer_xf(it, ctx):
    """Parallax + dolly: a layer nearer than the reference depth moves more when the camera moves,
    a farther one less. Static camera => identity, so stills are unchanged. Top level only."""
    cam = ctx.get('cam')
    if not cam or cam['depth'] is False:
        return None
    d = cam['depth']
    zref = d.get('zref', cam['zref'])
    span = float(d.get('span', 40))
    f = max(-1.5, min(1.5, (it.get('z', 0) - zref) / span))
    s = 1 + (cam['z'] - 1) * float(d.get('dolly', 0.22)) * f
    pan = float(d.get('pan', 0.35))
    tx = cam['cx'] * (1 - s) + (cam['cx'] - 540) * pan * (-f)
    ty = cam['cy'] * (1 - s) + (cam['cy'] - 960) * pan * (-f)
    if abs(s - 1) < 1e-4 and abs(tx) < 1e-3 and abs(ty) < 1e-3:
        return None
    return (s, tx, ty)


def _item_xf(it):
    """Pop-up / slide of ONE item (set by anim.py `popup` / item `appear`): scale about a base point + rise."""
    xf = it.get('xf')
    if not xf:
        return None
    px, py = xf.get('pivot') or [it.get('x', it.get('x0', 540)), it.get('foot', it.get('base', it.get('y', it.get('rim_y', 1100))))]
    s = max(0.001, xf.get('s', 1.0))
    return (s, px * (1 - s) + xf.get('dx', 0.0), py * (1 - s) + xf.get('dy', 0.0))


def render_items(S, items, ctx):
    ids = ctx['ids']
    for it in items:
        if 'id' in it:
            ids[it['id']] = it
    cuts = ctx.get('cuts') or []
    # a seat someone sits on is drawn in two layers: back (backrest, seat) at its own z,
    # front (armrests, front legs) right after the sitter, so the sitter is IN the chair
    sat_on = {}
    for it in items:
        if it.get('type') == 'actor' and it.get('seated') and isinstance(it.get('sit_on'), str) and it['sit_on'].startswith('@'):
            sid = it['sit_on'][1:].split('.', 1)[0]
            sat_on[sid] = it
            if sid in ids:   # a chair turns with its sitter unless the data says otherwise
                ids[sid].setdefault('view', {'back': 'front'}.get(it.get('view', 'front'), it.get('view', 'front')))
                ids[sid].setdefault('facing', it.get('facing', 1))
    for it in sorted(items, key=lambda i: i.get('z', 0)):
        z = it.get('z', 0)
        while cuts and ctx['cut_i'] < len(cuts) and z >= cuts[ctx['cut_i']][0]:
            S.dof(cuts[ctx['cut_i']][1])      # the layers behind the focus plane get softer in steps
            ctx['cut_i'] += 1
        fg = ctx.get('fg_z') is not None and z > ctx['fg_z']
        if fg:
            before, names = S.img.copy(), set(S.tracked)
        t = it['type']
        lx, ix = _layer_xf(it, ctx), _item_xf(it)
        if lx:
            push(*lx)
        if ix:
            push(*ix)
        S.hmul = 1.0 + max(0.0, min(it.get('z', 0), 60)) / 36.0   # nearer paper floats higher: longer, softer gap shadow
        _draw_item(S, it, t, ids, ctx, sat_on)
        if ix:
            pop()
        if lx:
            pop()
        if fg:                                 # something between the lens and the focus plane: soft too
            S.blur_since(before, ctx['dof'] * 0.8 * min(1.0, 0.4 + (z - ctx['fg_z']) / ctx['span']), names)
    S.hmul = 1.0


def focus_plan(shot):
    """Where the focus plane sits. The focal subject (the hero actor, or the item named by "focus_on") is ALWAYS
    in focus: a requested focus_z is moved onto its z (up or down), so a shot can never focus in front of or behind
    its own subject. close/insert-free defaults: a "close" shot with a hero focuses on the hero without being asked
    (set "focus": false to switch depth of field off)."""
    items = shot['items']
    zs = [i.get('z', 20) for i in items if i.get('type') == 'actor' and i.get('who') == shot.get('hero')]
    fo = shot.get('focus_on')
    if fo:
        fz = [i.get('z', 0) for i in items if i.get('id') == fo]
        if not fz:
            raise SystemExit(f'[FOCUS_ON] "{fo}" is not an item id in this shot. FIX: give the item an "id" or fix "focus_on"')
        zs = fz + zs
    req = shot.get('focus_z')
    if shot.get('focus') is False:
        return {'plane': None, 'requested': req, 'focal': min(zs) if zs else None}
    if req is None and shot.get('size') == 'close' and zs:
        req = min(zs)
    if req is None:
        return {'plane': None, 'requested': None, 'focal': min(zs) if zs else None}
    # the subject must sit inside the sharp zone [plane, plane + 14]: a request ABOVE it is pulled down to it, a request
    # far BELOW it (subject in front of the plane, so it would be drawn as soft foreground) is pulled up to it
    if zs and not (min(zs) - 14 <= req <= min(zs)):
        plane = min(zs)
    else:
        plane = req
    return {'plane': plane, 'requested': shot.get('focus_z'), 'focal': min(zs) if zs else None}


def _draw_item(S, it, t, ids, ctx, sat_on):
    if True:
        if t == 'actor':
            _actor(S, it, ctx['cast'], ids, ctx, ctx.get('hero'))
            seat_id = it['sit_on'][1:].split('.', 1)[0] if it.get('seated') and isinstance(it.get('sit_on'), str) and it['sit_on'].startswith('@') else None
            if seat_id and ids.get(seat_id, {}).get('type') in props.LAYERED:
                props.REG[ids[seat_id]['type']](S, {**_resolve(ids[seat_id], ids), 'layer': 'front'}, ctx)
        elif t == 'honest_shadow':
            _honest_shadow(S, it, ctx['cast'], ctx)
        elif t in props.REG:
            p = _resolve(it, ids)
            if it.get('id') in sat_on and t in props.LAYERED:
                if sat_on[it['id']].get('z', 0) < it.get('z', 0):
                    raise SystemExit(f'[SEAT_Z] "{it["id"]}" z {it.get("z", 0)} is in front of its sitter "{sat_on[it["id"]]["who"]}" FIX: give the seat a lower z than the actor')
                p = {**p, 'layer': 'back'}
            props.REG[t](S, p, ctx)
            if t == 'wall_room':
                ctx['floor_y'] = it.get('floor_y', 1360)
        else:
            raise SystemExit(f'[ITEM_TYPE] "{t}" FIX: one of actor, honest_shadow, {", ".join(sorted(props.REG))}')


def render_shot(board, shot, out=None):
    reset_xf()
    look = load_look(shot.get('look', board.get('look', 'paper_diorama')))
    S = Scene(base=shot.get('base', '#ece4cc'), light=tuple(shot.get('light', (-0.55, 0.85))))
    cam = shot.get('camera', {})
    z = cam.get('zoom', 1.0)
    cx, cy = cam.get('center', [540, 960])
    push(z, 540 - cx * z, 960 - cy * z)
    hero_z = next((i.get('z', 20) for i in shot['items'] if i.get('type') == 'actor' and i.get('who') == shot.get('hero')), 20)
    fp = focus_plan(shot)
    plane, dof, span, tol = fp['plane'], shot.get('dof', 1.6), float(shot.get('dof_span', 24)), float(shot.get('focus_tol', 4))
    cuts, fg_z = [], None
    if plane is not None and dof > 0:
        c3 = plane - tol                       # everything from here up to the plane stays sharp
        cuts = [(c3 - span * 2 / 3, dof * 0.70), (c3 - span / 3, dof * 0.60), (c3, dof * 0.35)]
        fg_z = plane + float(shot.get('fg_gap', 14))
    S.notes.append({'kind': 'focus', **fp, 'dof': dof if plane is not None else 0})
    ctx = {'cast': board['cast'], 'ids': {}, 'hero': shot.get('hero'), 'render_items': None,
           'cam': {'z': z, 'cx': cx, 'cy': cy, 'zref': plane if plane is not None else hero_z, 'depth': shot.get('depth', {})},
           'focus_z': plane, 'dof': dof, 'span': span, 'cuts': cuts, 'cut_i': 0, 'fg_z': fg_z}
    ctx['render_items'] = lambda S_, items, c: render_items(S_, items, {**c, 'focus_z': None, 'cuts': [], 'fg_z': None, 'ids': c['ids'], 'cam': None})
    render_items(S, shot['items'], ctx)
    while ctx['cut_i'] < len(cuts):
        S.dof(cuts[ctx['cut_i']][1])
        ctx['cut_i'] += 1
    reset_xf()
    world = grade(S, look, key=tuple(shot.get('key', (980, 300))))
    S.world_img = world.copy()
    S.world_cover = {k: v['cover'].copy() for k, v in S.tracked.items()}  # before UI cards
    S.img = world
    for card in shot.get('ui', []):
        ui.draw_card(S, card, look)
    S.final = finish(S, S.img, out)
    return S, look
