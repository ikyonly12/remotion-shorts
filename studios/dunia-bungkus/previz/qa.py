"""No-vision QA. Every defect ever found in a storyboard becomes a check here, so it
cannot come back silently. Each problem: (CODE, what, FIX). Numbers are measured on
the rendered pixels, not guessed.

Per shot                                    | origin of the rule
  LOOK_LUMA      p50/p1/p99/std/sat in look   | washed-out / muddy frames
  TEXT_LEGIBLE   glyph vs surround contrast   | letter text eaten by lamp glow
  TEXT_COVERED   text hidden by later layers  | character drawn over the letter
  FACE_OCCLUDED  face covered by later layers | wrong depth order
  FACE_CLIPPED   face cut by the frame edge   | accidental crops
  UI_SAFE_ZONE   card inside Shorts safe zone | card under the Shorts caption bar
  UI_OVER_FACE   card covers a face           |
  HERO_SIZE      hero big enough for shot size| tiny subjects
  CONTAINER_FILL world fills its container    | kampung too small inside the tin
  HONEST_SHADOW  the shadow clearly reads     | weak "honest shadow"
  HOLD_OUT_OF_REACH held prop far from hand   | envelope pulled behind the head
  UI_OVER_HEAD   card sits on head/hair/bun   | hook card touching Mbah's hair
  SEATED_NO_SEAT seated actor without a seat  | Mbah floating at the night table
  HAND_HIDDEN    grip hand hidden by its prop | hands reading as stubs under an envelope
  FOCUS_MISS     hero face / readable text blurred, or the whole frame blurred | focus plane in front of the subject
  LOOK_OVEREXPOSED burnt-out share / face too bright | glow washing faces and paper
  TEXT_OVERFLOW  writing crosses the edge of its paper/card | letter lines running past the sheet
  UI_TEXT_TOO_LONG card text shrunk below 60%  | unreadable tiny card
Storyboard
  UI_CARD_BUDGET <= 5 cards per video         | too much on-screen text
  VIEW_MONOTONY  hero not front-facing in >60%| every character always faces camera
  SIZE_VARIETY   >= 3 shot sizes              | flat pacing
  LOOP           last shot echoes the first   | Shorts loop
"""
import numpy as np
import cv2
from paper import luma, K, exposure_report
from ui import SAFE

HERO_MIN = {'wide': 0.14, 'medium': 0.32, 'close': 0.45, 'insert': 0.0}


def _rel_lum(img):
    c = np.where(img <= 0.04045, img / 12.92, ((img + 0.055) / 1.055) ** 2.4)
    return c @ np.array([0.2126, 0.7152, 0.0722], np.float32)


def check_shot(S, look, shot):
    P = []
    fail = lambda code, what, fix: P.append({'level': 'fail', 'code': code, 'what': what, 'fix': fix})
    warn = lambda code, what, fix: P.append({'level': 'warn', 'code': code, 'what': what, 'fix': fix})
    gt = look['grade_targets']
    L = luma(S.world_img)
    hsv = cv2.cvtColor((S.world_img * 255).astype(np.uint8), cv2.COLOR_RGB2HSV)
    stats = {'luma_p1': float(np.percentile(L, 1)), 'luma_p50': float(np.percentile(L, 50)), 'luma_p99': float(np.percentile(L, 99)),
             'luma_std': float(L.std()), 'saturation': float(hsv[..., 1].mean() / 255)}
    for k, v in stats.items():
        lo, hi = gt[k]
        if not lo <= v <= hi:
            (fail if k == 'luma_p50' else warn)('LOOK_LUMA', f'{k}={v:.2f} outside {lo}..{hi} ({look["id"]})',
                                                 'change set colours/light or the shot look; exposure is already automatic')

    # ---- exposure: the grade already pulled the glows back; whatever still burns out is a failure
    rep = exposure_report(S, S.world_img)
    stats['burnt'] = rep['clip']
    stats['glow_scale'] = round(float(getattr(S, 'glow_scale', 1.0)), 2)
    if rep['clip'] > 0.03:
        fail('LOOK_OVEREXPOSED', f'{rep["clip"]:.1%} of the frame is burnt out (glow scale had to drop to {stats["glow_scale"]})',
             'lower the "strength" of the glow items / move the lamp glow off the subject; do not stack several glows on one area')
    stats['haze'] = round(float(getattr(S, 'haze', 0.0)), 3)
    if stats['haze'] > 0.45:
        fail('LOOK_OVEREXPOSED', f'{stats["haze"]:.0%} of the frame sits inside a light wash even after the glows were pulled back',
             'shrink the glow items ("rx"/"ry" under ~450) or remove one: a lamp prop already adds its own glow')
    for n, f in rep['faces'].items():
        if f['mean'] > 225 or f['burnt'] > 0.06:
            fail('LOOK_OVEREXPOSED', f'{n.split(":", 1)[-1]} face is washed out (mean luma {f["mean"]:.0f}, {f["burnt"]:.0%} burnt)',
                 'move the glow away from the face or lower its strength; faces are protected but a glow centred on one still blows it')

    # ---- focus: the subject must be sharp, and something must be sharp
    foc = next((n for n in S.notes if n['kind'] == 'focus'), None)
    hero_who = next((n['who'] for n in S.notes if n['kind'] == 'hero'), None)
    soft = 1.4 * K          # screen px of blur sigma at which a face/readable text visibly loses focus
    for n, sg in S.blur_sig.items():
        t = S.tracked.get(n)
        if not t or sg < soft:
            continue
        if t['kind'] == 'face' and t['meta'].get('who') == hero_who:
            fail('FOCUS_MISS', f'{hero_who} (the hero) is out of focus (blur {sg / K:.1f}px)',
                 f'the hero is outside the sharp zone (focus plane {foc and foc["plane"]}): set "focus_z" to the hero z, or "focus": false')
        elif t['kind'] == 'text' and t['mask'].sum() > 10:
            fail('FOCUS_MISS', f'readable text "{n.split(":", 2)[-1][:28]}" is blurred (blur {sg / K:.1f}px)',
                 'put "focus_on": "<id of that item>" on the shot, or mark the text role "decor" if it is meant to be background')
    if foc and foc['plane'] is not None and foc['dof'] > 0:
        gray = cv2.cvtColor((S.world_img * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY)
        lap = cv2.Laplacian(gray, cv2.CV_32F)
        h_, w_ = lap.shape
        cell = max(8, h_ // 12)
        sharp = [float(np.abs(lap[y:y + cell, x:x + cell]).mean()) for y in range(0, h_ - cell, cell) for x in range(0, w_ - cell, cell)]
        stats['sharp_cells'] = float(np.mean([v > 1.2 for v in sharp]))
        if stats['sharp_cells'] < 0.04:
            fail('FOCUS_MISS', 'nothing in the frame is in focus (the whole picture is soft)',
                 'the focus plane is above every layer: lower "focus_z" to the subject z, or reduce "dof"')

    lum = _rel_lum(S.final)
    for mask, kind, label in S.texts:
        if kind == 'decor':
            continue
        glyph = (mask > 0.6).astype(np.uint8)
        if glyph.sum() < 12:
            continue
        k = max(3, int(10 * K)) | 1
        ring = cv2.dilate(glyph, np.ones((k, k), np.uint8)) - cv2.dilate(glyph, np.ones((3, 3), np.uint8))
        # measure the stroke core, not its anti-aliased edge: thin script strokes are mostly edge
        gl, bg = lum[glyph > 0], lum[ring > 0] if ring.sum() else np.array([1.0])
        b = float(np.median(bg))
        a = float(np.percentile(gl, 30 if np.median(gl) < b else 70))
        ratio = (max(a, b) + 0.05) / (min(a, b) + 0.05)
        need = 4.0 if kind == 'ui' else 3.0
        if ratio < need:
            fail('TEXT_LEGIBLE', f'"{label[:30]}" contrast {ratio:.1f}:1 < {need}:1',
                 'move the light/glow away, darken the ink, or mark the surface readable (prop must call mark_readable)')

    for name, t in S.tracked.items():
        m = t['mask']
        area = float(m.sum())
        cover = S.world_cover.get(name, t['cover'])
        covered = float((cover * m).sum()) / max(area, 1)
        if t['kind'] == 'text' and area > 10 and covered > 0.12:
            fail('TEXT_COVERED', f'{name.split(":", 2)[-1][:30]!r} is {covered:.0%} covered by later layers', 'lower the z of whatever sits on the text, or move it')
        if t['kind'] == 'face':
            if covered > 0.15:
                fail('FACE_OCCLUDED', f'{t["meta"]["who"]} face {covered:.0%} covered by later layers', 'give the covering item a lower z or move it away from the face')
            exp = t['meta'].get('expected_px', 0)
            if exp > 0 and area / exp < 0.85 and not t['meta'].get('allow_crop'):
                fail('FACE_CLIPPED', f'{t["meta"]["who"]} face only {area / exp:.0%} inside the frame', 'reframe the camera, or set "allow_face_crop": true on a deliberate close-up')

    faces = [t['mask'] for t in S.tracked.values() if t['kind'] == 'face']
    heads = [(t['meta']['who'], t['mask']) for t in S.tracked.values() if t['kind'] == 'head']
    for n in S.notes:
        if n['kind'] == 'ui_card':
            x0, y0, x1, y1 = n['rect']
            if n.get('shrunk', 1.0) < 0.6:
                fail('UI_TEXT_TOO_LONG', f'card "{n["text"][:24]}" had to shrink to {n["shrunk"]:.0%} to fit', 'shorten the card text or split it into two cards')
            if y0 < SAFE['top'] or y1 > SAFE['bottom'] or x0 < SAFE['left'] or x1 > SAFE['right']:
                fail('UI_SAFE_ZONE', f'card "{n["text"][:24]}" at y {y0:.0f}..{y1:.0f}', f'keep cards between y {SAFE["top"]} and {SAFE["bottom"]} (Shorts UI covers the rest)')
            for fm in faces:
                ov = float((fm * n['mask']).sum()) / max(float(fm.sum()), 1)
                if ov > 0.02:
                    fail('UI_OVER_FACE', f'card "{n["text"][:24]}" covers {ov:.0%} of a face', 'move the card (y) away from the face')
            for who, hm in heads:
                ov = float((hm * n['mask']).sum()) / max(float(hm.sum()), 1)
                if ov > 0.03:
                    fail('UI_OVER_HEAD', f'card "{n["text"][:24]}" sits on {ov:.0%} of {who}\'s head/hair', 'move the card (y) or reframe (camera.center) so there is clear space above the head')
        elif n['kind'] == 'text_overflow' and n['over'] > 0.01:
            fail('TEXT_OVERFLOW', f'"{n["label"][:30]}" runs {n["over"]:.0%} past the edge of its paper', 'shorten the text, enlarge the paper (w/h or box), or lower "size"; props fit the text, this one cannot fit at all')
        elif n['kind'] == 'seated_no_seat':
            fail('SEATED_NO_SEAT', f'{n["who"]} is "seated" but sits on nothing', 'add a seat item with an "id" (chair, rattan_chair, bicycle...) and give the actor "sit_on": "@<id>" (or "sit_on": "floor" for lesehan)')
        elif n['kind'] == 'hand_hidden' and n['hidden'] > 0.6:
            fail('HAND_HIDDEN', f'{n["who"]} {n["side"]} hand/forearm {n["hidden"]:.0%} hidden behind the held prop: the grip does not read', 'hold the prop lower or smaller ("at", item w/h), or keep the default chest hold')
        elif n['kind'] == 'hero':
            ys, xs = np.nonzero(n['mask'] > 0.3)
            size = shot.get('size', 'medium')
            ratio = (ys.max() - ys.min()) / n['mask'].shape[0] if len(ys) else 0.0
            if ratio < HERO_MIN[size]:
                fail('HERO_SIZE', f'hero {n["who"]} fills {ratio:.0%} of frame height, a "{size}" shot needs >= {HERO_MIN[size]:.0%}', 'move the camera closer (camera.zoom) or scale the actor')
        elif n['kind'] == 'container_fill':
            if n['width_ratio'] < 0.6 or n['height_ratio'] < 0.18:
                fail('CONTAINER_FILL', f'world inside {n["who"]} fills {n["width_ratio"]:.0%} of the rim width and {n["height_ratio"]:.0%} of it in height', 'author contents across x -500..500 and at least ~200 units tall (they auto-scale to the rim)')
        elif n['kind'] == 'hold_reach' and n['moved'] > 120:
            fail('HOLD_OUT_OF_REACH', f'{n["who"]} could not reach the {n["item"]}; it was pulled {n["moved"]:.0f} units toward the shoulder',
                 'place the actor closer to the "at" point (or drop "at" to use the chest default)')
        elif n['kind'] == 'honest_shadow':
            m = n['mask'] > 0.5
            ring = (cv2.dilate(m.astype(np.uint8), np.ones((int(40 * K) | 1,) * 2, np.uint8)) > 0) & ~(cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0)
            if m.sum() and ring.sum():
                inside, outside = float(L[m].mean()), float(L[ring].mean())
                drop = 1 - inside / max(outside, 1)
                if drop < 0.22:
                    fail('HONEST_SHADOW', f'shadow only {drop:.0%} darker than the wall', 'raise strength, keep the light low and to the side, use a light wall behind')
    return {'stats': stats, 'problems': P, 'hero_view': next((n['view'] for n in S.notes if n['kind'] == 'hero'), None),
            'cards': sum(1 for n in S.notes if n['kind'] == 'ui_card')}


def check_board(board, results, first_last=None):
    P = []
    fail = lambda code, what, fix: P.append({'level': 'fail', 'code': code, 'what': what, 'fix': fix})
    cards = sum(r['cards'] for r in results.values())
    budget = board.get('card_budget', 5)
    if cards > budget:
        fail('UI_CARD_BUDGET', f'{cards} cards in the video, budget {budget}', 'keep the hook card, the question card and at most 3 more')
    views = [r['hero_view'] for r in results.values() if r['hero_view']]
    if views and views.count('front') / len(views) > 0.6:
        fail('VIEW_MONOTONY', f'hero faces the camera in {views.count("front")}/{len(views)} shots', 'use view "3q", "side" or "back" for at least 40% of hero shots')
    sizes = {s.get('size', 'medium') for s in board['shots']}
    if len(sizes) < 3:
        fail('SIZE_VARIETY', f'only shot sizes {sorted(sizes)}', 'mix wide, medium, close and insert shots')
    if first_last is not None:
        a, b = first_last
        ha = cv2.calcHist([a], [0, 1, 2], None, [8, 8, 8], [0, 256] * 3)
        hb = cv2.calcHist([b], [0, 1, 2], None, [8, 8, 8], [0, 256] * 3)
        corr = cv2.compareHist(cv2.normalize(ha, ha), cv2.normalize(hb, hb), cv2.HISTCMP_CORREL)
        if corr < 0.5:
            fail('LOOP', f'last shot looks unlike the first (colour correlation {corr:.2f})', 'end on the same set/palette the video opens with so the loop is seamless')
    return P
