"""Split-screen comparison short (format: "LEFT WORD vs RIGHT WORD").

Three original metaphors, each ~12.5 s, then an end card:
  INTENSITY vs CONSISTENCY  - drowning a plant with one bucket vs watering it a little every day
  MOTION vs ACTION          - endless planning at a desk vs laying bricks one by one
  DREAMING vs DOING         - lying under the stairs vs climbing them step by step

    python3 story_split.py [--preview] [--music assets/music_ref.wav]
"""
import math
import os
import random
import subprocess
import sys
import wave

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import audio
from engine import (SS, W, H, POSES, Canvas, Scene, Stick, bubble, build, clamp, composite, ease, ease_out,
                    glow_layer, lerp, mix, pose, seg, sweat, walk_pose)

P = POSES
PW = W // 2          # panel width (design units)
GROUND = 1360
LABEL_Y = 455
SC = 0.95            # stickman scale inside a panel
GREEN = (96, 180, 90)
BROWN = (120, 90, 50)
BRICK = (170, 74, 52)

SIT_FLOOR = pose(t=14, h=36, th1=88, sh1=86, th2=84, sh2=82, ua1=36, la1=62, ua2=30, la2=58)
CROUCH = pose(t=55, h=10, th1=95, sh1=-10, th2=80, sh2=-25, ua1=60, la1=50, ua2=50, la2=40)
CARRY = pose(t=4, h=-4, ua1=70, la1=110, ua2=60, la2=100)
LIE_UP = pose(rot=-88, t=0, h=-30, ua1=-150, la1=-100, ua2=-160, la2=-110, th1=30, sh1=-40, th2=-4, sh2=0)


# ------------------------------------------------------------------ panel backgrounds
def panel_room(c, wall, floor, lamp_x=PW / 2, warm=(255, 236, 200), base=None, s=SS):
    c.rect(0, 0, PW, H, (0, 0, 0))
    c.rect(0, 360, PW, GROUND - 30, wall)
    for i in range(14):
        c.rect(0, 360 + i * 12, PW, 360 + (i + 1) * 12, (0, 0, 0, int(70 * (1 - i / 14))))
    c.rect(0, GROUND - 30, PW, 1560, floor)
    for i in range(10):
        y0 = GROUND - 30 + i * (1590 - GROUND) / 10
        c.rect(0, y0, PW, y0 + (1590 - GROUND) / 10 + 1, (0, 0, 0, int(120 * i / 10)))
    if base is not None:
        def cone(cc):
            cc.poly([(lamp_x - 50, 390), (lamp_x + 50, 390), (lamp_x + 260, GROUND + 20), (lamp_x - 260, GROUND + 20)],
                    warm + (38,))
            cc.ellipse(lamp_x, GROUND + 40, 250, 60, warm + (50,))
        composite(base, glow_layer(base.size, s, cone, 24))
        c.rect(lamp_x - 60, 378, lamp_x + 60, 390, (225, 228, 235), r=4)


def bg_plant(base, s, side):
    c = Canvas(base, s)
    panel_room(c, (40, 38, 46) if side == 0 else (38, 44, 48), (44, 38, 34), base=base, s=s)
    c.rect(330, 620, 480, 760, (24, 26, 36), outline=(70, 70, 80), width=6)  # window
    c.rect(330, 686, 480, 694, (70, 70, 80))
    c.rect(401, 620, 409, 760, (70, 70, 80))


def bg_build(base, s, side):
    c = Canvas(base, s)
    # night outdoor construction lot
    c.rect(0, 0, PW, H, (0, 0, 0))
    for i in range(24):
        col = (int(lerp(12, 34, i / 23)), int(lerp(14, 40, i / 23)), int(lerp(26, 66, i / 23)))
        c.rect(0, 360 + i * 40, PW, 360 + (i + 1) * 40, col)
    rnd = random.Random(11 + side)
    for _ in range(18):
        c.circle(rnd.random() * PW, 380 + rnd.random() * 300, 1.6, (220, 220, 255))
    c.rect(0, GROUND - 20, PW, 1560, (40, 36, 32))
    for i in range(10):
        y0 = GROUND - 20 + i * 24
        c.rect(0, y0, PW, y0 + 25, (0, 0, 0, int(110 * i / 10)))

    def cone(cc):
        cc.poly([(270 - 40, 380), (270 + 40, 380), (270 + 280, GROUND + 20), (270 - 280, GROUND + 20)], (255, 230, 170, 34))
        cc.ellipse(270, GROUND + 30, 260, 50, (255, 230, 170, 46))
    composite(base, glow_layer(base.size, s, cone, 24))
    if side == 0:
        # desk + lamp for the planner
        c.rect(150, GROUND - 130, 400, GROUND - 112, (96, 72, 52))
        c.rect(165, GROUND - 112, 180, GROUND - 22, (70, 52, 38))
        c.rect(370, GROUND - 112, 385, GROUND - 22, (70, 52, 38))
        c.rect(70, GROUND - 160, 80, GROUND - 22, (60, 60, 66))  # chair back
    else:
        # brick pile
        for r in range(4):
            for k in range(4 - r):
                x = 22 + k * 30 + r * 15
                y = GROUND - 30 - r * 16
                c.rect(x, y - 16, x + 28, y, BRICK, outline=(80, 34, 24), width=2)


def stairs_geom(k):
    """Top-left corner of step k (k=0 is the ground)."""
    return 100 + k * 29, GROUND - 10 - k * 40


N_STEPS = 10


def bg_stairs(base, s, side):
    c = Canvas(base, s)
    c.rect(0, 0, PW, H, (0, 0, 0))
    for i in range(24):
        col = (int(lerp(16, 46, i / 23)), int(lerp(14, 30, i / 23)), int(lerp(34, 60, i / 23)))
        c.rect(0, 360 + i * 40, PW, 360 + (i + 1) * 40, col)
    c.circle(90, 520, 30, (240, 236, 210))
    rnd = random.Random(21)
    for _ in range(22):
        c.circle(rnd.random() * PW, 380 + rnd.random() * 380, 1.6, (230, 230, 255))
    c.rect(0, GROUND - 10, PW, 1560, (34, 36, 40))
    # staircase
    for k in range(1, N_STEPS + 1):
        x, y = stairs_geom(k)
        c.rect(x, y, PW, y + 40, (78, 82, 92), outline=(44, 46, 54), width=3)
    x, y = stairs_geom(N_STEPS)
    c.rect(x, y, PW, GROUND - 10, (64, 68, 78))
    for k in range(1, N_STEPS + 1):
        xx, yy = stairs_geom(k)
        c.rect(xx, yy, PW, yy + 6, (110, 114, 124))


def bg_black(base, s):
    Canvas(base, s).rect(0, 0, W, H, (0, 0, 0))


# ------------------------------------------------------------------ props
def plant(c, x, h, wilt=0.0, leaves=0, flower=0.0, dead=0.0, sway=0.0):
    pot_top = GROUND - 90
    c.poly([(x - 62, pot_top), (x + 62, pot_top), (x + 46, GROUND), (x - 46, GROUND)], (168, 92, 60),
           outline=(90, 46, 30), width=4)
    c.rect(x - 70, pot_top - 14, x + 70, pot_top + 4, (184, 104, 70), r=4)
    c.ellipse(x, pot_top - 10, 58, 8, (70, 50, 36))
    stem_col = tuple(int(lerp(a, b, dead)) for a, b in zip(GREEN, BROWN))
    leaf_col = tuple(int(lerp(a, b, dead)) for a, b in zip((120, 200, 100), (140, 104, 60)))
    if h <= 0:
        return
    pts = [(x, pot_top - 8)]
    ang = 0.0
    n = 12
    for i in range(1, n + 1):
        ang += (wilt * 2.6 / n) + sway * 0.02
        px, py = pts[-1]
        stepl = h / n
        pts.append((px + math.sin(ang) * stepl, py - math.cos(ang) * stepl))
    c.line(pts, stem_col, 9 + h / 60)
    for j in range(leaves):
        idx = int(2 + (j / max(1, leaves)) * (n - 3))
        px, py = pts[idx]
        side = 1 if j % 2 == 0 else -1
        la = math.radians(side * (55 + wilt * 60) + math.degrees(ang) * 0.3)
        L = 34 + h / 12
        tip = (px + math.sin(la) * L, py - math.cos(la) * L * (1 - wilt * 1.6))
        mid = ((px + tip[0]) / 2, (py + tip[1]) / 2)
        nx, ny = -(tip[1] - py), tip[0] - px
        nl = math.hypot(nx, ny) or 1
        wv = 10 + h / 40
        c.poly([(px, py), (mid[0] + nx / nl * wv, mid[1] + ny / nl * wv), tip,
                (mid[0] - nx / nl * wv, mid[1] - ny / nl * wv)], leaf_col)
    if flower > 0:
        fx, fy = pts[-1]
        r = 26 * ease_out(flower)
        for k in range(6):
            a = k / 6 * 2 * math.pi
            c.circle(fx + math.cos(a) * r, fy + math.sin(a) * r, r * 0.7, (240, 110, 130))
        c.circle(fx, fy, r * 0.6, (255, 210, 80))
    return pts[-1]


def water(c, x0, y0, x1, y1, amount, t):
    """Falling water from (x0,y0) to (x1,y1); amount 0..1 controls thickness."""
    if amount <= 0:
        return
    rnd = random.Random(5)
    n = int(6 + 40 * amount)
    for i in range(n):
        ph = (t * 3 + rnd.random()) % 1
        jx = (rnd.random() - 0.5) * 30 * amount
        x = lerp(x0, x1, ph) + jx
        y = lerp(y0, y1, ph * ph)
        r = 3 + 8 * amount * rnd.random()
        c.ellipse(x, y, r, r * 1.4, (110, 170, 240, 220))


def bucket(c, x, y, tilt, big=True):
    w = 70 if big else 40
    h = 70 if big else 36
    a = math.radians(tilt)
    pts = [(-w / 2, 0), (w / 2, 0), (w / 2 * 0.8, h), (-w / 2 * 0.8, h)]
    rp = [(x + px * math.cos(a) - py * math.sin(a), y + px * math.sin(a) + py * math.cos(a)) for px, py in pts]
    c.poly(rp, (110, 120, 140) if big else (90, 160, 110), outline=(50, 56, 66), width=3)
    if not big:  # watering-can spout
        sx, sy = rp[1]
        c.line([(sx, sy + 8), (sx + 34 * math.cos(a) + 0, sy - 10 + 34 * math.sin(a))], (90, 160, 110), 7)
    return rp


def day_tag(c, txt, x, y=1480, k=1.0):
    c.text(x, y, txt, 30, (230, 230, 230, int(255 * k)))


# ------------------------------------------------------------------ panel drawing (design coords 0..540)
def hero(x, face=1, **kw):
    return Stick(x, GROUND, face, SC, gloves=None, **kw)


DAYS = [(0.0, "DAY 1"), (3.0, "DAY 7"), (6.0, "DAY 30"), (9.0, "DAY 90")]


def day_at(t):
    cur = DAYS[0]
    for d in DAYS:
        if t >= d[0]:
            cur = d
    return cur


def p_intensity(c, t):
    # one huge bucket on day 1, then nothing; the plant drowns and dies
    pour = seg(t, 0.6, 1.2) * (1 - seg(t, 2.4, 2.8))
    wilt = seg(t, 3.0, 8.0)
    dead = seg(t, 5.0, 9.5)
    # puddle
    pud = seg(t, 0.8, 2.6) * (1 - seg(t, 6, 9) * 0.6)
    if pud > 0:
        c.ellipse(330, GROUND + 6, 180 * pud, 18 * pud, (80, 130, 200, 170))
    plant(c, 330, lerp(60, 50, wilt), wilt=wilt, leaves=2, dead=dead)
    h = hero(150)
    if t < 2.8:
        p = mix(P["stand"], CARRY, seg(t, 0.1, 0.5))
        p = dict(p); p["ua1"] = lerp(p["ua1"], 120, pour); p["la1"] = lerp(p["la1"], 130, pour)
        p["ua2"] = lerp(p["ua2"], 110, pour); p["la2"] = lerp(p["la2"], 120, pour)
        J = h.draw(c, p)
        hx, hy = J["ha1"]
        bucket(c, hx - 20, hy - 30, -10 + 95 * pour, big=True)
        water(c, hx + 40, hy - 10, 330, GROUND - 100, pour, t)
    elif t < 6.0:
        h.draw(c, mix(P["stand"], P["think"], seg(t, 2.8, 3.2)))
        bucket(c, 60, GROUND - 70, 0, big=True)
    elif t < 8.6:
        h.draw(c, mix(P["think"], P["hand_head"], seg(t, 6.0, 6.4)))
        bucket(c, 60, GROUND - 70, 0, big=True)
    else:
        h.draw(c, mix(P["hand_head"], SIT_FLOOR, seg(t, 8.6, 9.2)))
        bucket(c, 60, GROUND - 70, 0, big=True)


def p_consistency(c, t):
    # a little water every day; the plant keeps growing and finally blooms
    g = ease(clamp(t / 11.0))
    hgt = lerp(60, 420, g)
    leaves = int(2 + 8 * g)
    fl = seg(t, 9.6, 10.4)
    plant(c, 330, hgt, wilt=0.0, leaves=leaves, flower=fl, sway=math.sin(t * 2) * 0.5)
    h = hero(150)
    cyc = (t * 0.9) % 1
    pour = math.sin(clamp((cyc - 0.25) / 0.5) * math.pi) * 0.35 if t < 10.0 else 0
    if t < 10.0:
        p = dict(CARRY)
        p["ua1"] = lerp(70, 105, pour * 2.5); p["la1"] = lerp(110, 120, pour * 2.5)
        J = h.draw(c, p)
        hx, hy = J["ha1"]
        rp = bucket(c, hx - 10, hy - 20, -5 + 60 * pour * 2.5, big=False)
        water(c, rp[1][0] + 30, rp[1][1] - 10, 330, GROUND - 100, pour * 0.5, t)
    else:
        h.draw(c, mix(CARRY, P["cheer"], seg(t, 10.0, 10.4)))
        bucket(c, 60, GROUND - 40, 0, big=False)


def p_motion(c, t):
    # planning forever: papers pile up, nothing is built
    h = Stick(110, GROUND, 1, SC, gloves=None)
    sp = dict(P["sit"]); sp["ua1"] = 50; sp["la1"] = 95; sp["ua2"] = 40; sp["la2"] = 90
    if t > 6.0:
        sp = mix(sp, pose(t=10, h=30, th1=88, sh1=0, th2=84, sh2=-2, ua1=58, la1=168, ua2=50, la2=160),
                 seg(t, 6.0, 6.5))
    # writing jitter
    if t < 6.0:
        sp = dict(sp); sp["la1"] += math.sin(t * 22) * 6
    h.draw(c, sp, y_hip=GROUND - 150, shadow=False)
    # papers stacked on desk + crumpled balls on floor
    stack = int(1 + 10 * seg(t, 0, 10))
    for i in range(stack):
        c.rect(250 + (i % 3) * 3, GROUND - 136 - i * 5, 330 + (i % 3) * 3, GROUND - 131 - i * 5,
               (235, 235, 230), outline=(150, 150, 150), width=1)
    rnd = random.Random(3)
    balls = int(12 * seg(t, 1.0, 11.0))
    for i in range(balls):
        c.circle(200 + rnd.random() * 300, GROUND - 8 - rnd.random() * 20, 12, (225, 225, 220), (150, 150, 150), 2)
    # empty plot sign
    c.rect(452, GROUND - 160, 460, GROUND, (90, 70, 50))
    c.rect(400, GROUND - 200, 512, GROUND - 140, (200, 180, 120), outline=(110, 90, 50), width=3)
    c.text(456, GROUND - 170, "SOON", 24, (60, 40, 20))
    bubble(c, "I'LL START TOMORROW...", 270, 820, (140, 1010), t - 3.2, 2.6, size=26, maxw=12)


WALL_X0, WALL_X1 = 190, 520
BW, BH = 55, 26
ROWS = 13


def bricks_total():
    return ROWS * int((WALL_X1 - WALL_X0) / BW)


def p_action(c, t):
    per_row = int((WALL_X1 - WALL_X0) / BW)
    total = bricks_total()
    n = int(total * ease(clamp(t / 9.6)))
    for i in range(n):
        r, k = divmod(i, per_row)
        off = (BW / 2) if r % 2 else 0
        x = WALL_X0 + k * BW + off - (BW / 2 if r % 2 else 0)
        y = GROUND - 20 - (r + 1) * BH
        c.rect(x + 2, y + 2, x + BW - 2, y + BH - 2, BRICK, outline=(80, 34, 24), width=2)
    if t > 9.8:  # roof appears: wall becomes a house
        k = ease_out((t - 9.8) / 0.5)
        top = GROUND - 20 - ROWS * BH
        c.poly([(WALL_X0 - 20, top), (WALL_X1 + 20, top), ((WALL_X0 + WALL_X1) / 2, top - 150 * k)], (90, 60, 50),
               outline=(50, 30, 24), width=4)
        c.rect(320, GROUND - 160, 390, GROUND - 20, (60, 44, 34))
        c.rect(230, top + 60, 290, top + 120, (255, 214, 130))
        c.rect(420, top + 60, 480, top + 120, (255, 214, 130))
    h = hero(120)
    if t < 10.0:
        cyc = (t * 1.2) % 1
        p = mix(CARRY, CROUCH, math.sin(cyc * math.pi) ** 2)
        J = h.draw(c, p)
        if cyc > 0.5:
            hx, hy = J["ha1"]
            c.rect(hx - 4, hy - 26, hx + 46, hy - 4, BRICK, outline=(80, 34, 24), width=2)
        sweat(c, J["head"][0], J["head"][1] - 10, t, 3, 6)
    else:
        h.draw(c, mix(CARRY, P["cheer"], seg(t, 10.0, 10.4)))


def p_dreaming(c, t):
    h = Stick(80, GROUND - 8, 1, SC, gloves=None)
    dream = pose(t=-12, h=-38, th1=88, sh1=86, th2=84, sh2=82, ua1=-30, la1=-20, ua2=-40, la2=-30)
    h.draw(c, dream if t < 9 else mix(dream, SIT_FLOOR, seg(t, 9, 9.6)))
    # flag far up, unreachable
    x, y = stairs_geom(N_STEPS)
    c.line([(x + 60, y), (x + 60, y - 170)], (200, 200, 200), 6)
    c.poly([(x + 63, y - 170), (x + 125, y - 150), (x + 63, y - 128)], (220, 60, 60))
    bubble(c, "ONE DAY...", 170, 900, (110, 1040), t - 1.0, 3.0, size=26)
    bubble(c, "MAYBE NEXT YEAR.", 180, 900, (110, 1040), t - 6.0, 2.8, size=26, maxw=12)


def p_doing(c, t):
    x, y = stairs_geom(N_STEPS)
    prog = clamp(t / 9.2)
    kf = prog * N_STEPS
    k = int(kf)
    frac = kf - k
    if k >= N_STEPS:
        k, frac = N_STEPS, 0
    x0, y0 = stairs_geom(k) if k > 0 else (60, GROUND - 10)
    x1, y1 = stairs_geom(min(N_STEPS, k + 1))
    hx = lerp(x0 + 14, x1 + 14, ease(frac)) if k < N_STEPS else x0 + 30
    gy = lerp(y0, y1, ease(clamp((frac - 0.2) / 0.6))) if k < N_STEPS else y0
    h = Stick(hx, gy, 1, SC, gloves=None, headband=(205, 52, 52))
    flag_up = seg(t, 9.6, 10.4)
    if t < 9.3:
        p = walk_pose(t * 7.0, 0.9); p = dict(p); p["t"] = 10
        J = h.draw(c, p)
        sweat(c, J["head"][0], J["head"][1] - 10, t, 2, 3)
    else:
        h.draw(c, mix(P["stand"], P["cheer"], seg(t, 9.4, 9.8)))
    c.line([(x + 60, y), (x + 60, y - 170)], (200, 200, 200), 6)
    fy = lerp(y - 40, y - 170, ease_out(flag_up))
    c.poly([(x + 63, fy), (x + 125, fy + 20), (x + 63, fy + 42)], (220, 60, 60))


# ------------------------------------------------------------------ split compositor
_bg_cache = {}


def split_scene(name, dur, left_word, right_word, bg_fn, left_fn, right_fn, days=True):
    def draw(c, t):
        s = c.s
        for side, fn in ((0, left_fn), (1, right_fn)):
            key = (name, side)
            if key not in _bg_cache:
                img = Image.new("RGB", (PW * s, H * s))
                bg_fn(img, s, side)
                _bg_cache[key] = img
            pimg = _bg_cache[key].copy()
            pc = Canvas(pimg, s)
            fn(pc, t)
            c.img.paste(pimg, (side * PW * s, 0))
        c.rect(PW - 2, 360, PW + 2, 1560, (0, 0, 0))

    def overlay(c, t):
        k = clamp(t / 0.4)
        sp = lambda w: " ".join(w)
        c.text(PW / 2, LABEL_Y, sp(left_word), 30, (240, 240, 240, int(255 * k)))
        c.text(PW + PW / 2, LABEL_Y, sp(right_word), 30, (240, 240, 240, int(255 * k)))
        if days:
            st, txt = day_at(t)
            kk = clamp((t - st) / 0.3)
            for x in (PW / 2, PW + PW / 2):
                c.text(x, 1505, txt, 30, (255, 210, 110, int(255 * kk)))

    return Scene(name, dur, bg_black, draw, zoom=(1.0, 1.0), overlay=overlay, fade_in=0.2, fade_out=0.3)


def end_overlay(c, t):
    k1 = clamp((t - 0.2) / 0.5)
    k2 = clamp((t - 1.2) / 0.5)
    c.text(540, 900, "GREAT THINGS ARE BUILT", 52, (255, 255, 255, int(255 * k1)))
    c.text(540, 975, "ONE DAY AT A TIME.", 52, (255, 255, 255, int(255 * k1)))
    c.text(540, 1080, "SMALL STEPS. EVERY DAY.", 34, (255, 210, 90, int(255 * k2)))


SCENES = [
    split_scene("plant", 12.5, "INTENSITY", "CONSISTENCY", bg_plant, p_intensity, p_consistency),
    split_scene("build", 12.5, "MOTION", "ACTION", bg_build, p_motion, p_action),
    split_scene("stairs", 12.5, "DREAMING", "DOING", bg_stairs, p_dreaming, p_doing),
    Scene("end", 4.85, bg_black, lambda c, t: None, zoom=(1.0, 1.0), overlay=end_overlay, fade_out=0.8),
]
SCENES[0].fade_in = 0.0
TOTAL = sum(s_.dur for s_ in SCENES)

MUSIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "music_ref.wav")


def load_wav(path, total):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-t", str(total), "-ac", "2", "-ar", str(audio.SR),
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64).reshape(-1, 2)
    n = int(total * audio.SR)
    if len(x) < n:  # loop if the track is shorter than the video
        x = np.tile(x, (n // max(1, len(x)) + 1, 1))
    x = x[:n]
    if len(x) < n:
        x = np.vstack([x, np.zeros((n - len(x), 2))])
    return x


def make_audio(path, total):
    starts, acc = {}, 0.0
    for s_ in SCENES:
        starts[s_.name] = acc
        acc += s_.dur
    if os.path.exists(MUSIC):
        buf = load_wav(MUSIC, total)
        buf = buf / (np.max(np.abs(buf)) + 1e-9) * 0.8
    else:  # fallback: synthesized track
        m = audio.music(total, [(0, total, "build")])[: int(total * audio.SR)]
        buf = np.stack([m, m], axis=1)
    sfx = np.zeros(len(buf))
    S = starts
    ev = [("whoosh", S["build"]), ("whoosh", S["stairs"]), ("whoosh", S["end"]),
          ("pop", S["build"] + 3.2), ("pop", S["stairs"] + 1.0), ("pop", S["stairs"] + 6.0),
          ("bell", S["plant"] + 9.6, {"vel": 0.25}), ("bell", S["build"] + 9.8, {"vel": 0.25}),
          ("bell", S["stairs"] + 9.6, {"vel": 0.25})]
    for e in ev:
        kw = dict(e[2]) if len(e) > 2 else {}
        audio.add(sfx, audio.SFX[e[0]](**kw), e[1], 0.5)
    out = buf + sfx[:, None]
    fo = int(1.5 * audio.SR)
    out[-fo:] *= np.linspace(1, 0, fo)[:, None]
    st = np.clip(out, -0.95, 0.95)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(audio.SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())
    return path


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    os.chdir(here)
    if "--music" in sys.argv:
        MUSIC = os.path.abspath(sys.argv[sys.argv.index("--music") + 1])
    build("story_split", SCENES, make_audio, out_dir=os.path.join(here, "out_split"),
          preview="--preview" in sys.argv)
