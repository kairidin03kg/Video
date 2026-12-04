"""'1 METER FROM DIAMONDS' - fast-paced underground cross-section short (~25 s).

Two miners dig down side by side. The grey one quits 1 meter above a hidden diamond cave;
the white one keeps digging and breaks through.

    python3 story_miners.py [--preview] [--music assets/music_ref.wav]
"""
import math
import os
import random
import sys
import wave

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import audio
from engine import (SS, W, H, POSES, HERO, HERO_LINE, GREY, GREY_LINE, Canvas, Scene, Stick, bubble, build,
                    clamp, ease, ease_out, lerp, pose, seg, mix, sweat, walk_pose)

P = POSES
SC = 0.55                    # miner scale in world units
SURF = 700                   # surface y
XL, XR = 310, 770            # shafts: white hero (left), grey (right)
SHAFT_W = 200
CAVE_TOP, CAVE_BOT = 2600, 2840
GREY_STOP = 2472             # 1 m (=128 units) above the diamonds
GOLD = (255, 190, 70)
CYAN = (90, 230, 255)
RED = (255, 70, 70)

HAT = (245, 196, 40)
MUSIC = None
HEAD = [0.0, 0.0]

# ------------------------------------------------------------------ static world data
_rnd = random.Random(7)
STONES = [(_rnd.uniform(-300, 1380), _rnd.uniform(SURF + 30, 3300), _rnd.uniform(8, 34), _rnd.uniform(0.5, 1.0),
           _rnd.random()) for _ in range(420)]
LAYERS = [(SURF, (96, 70, 44)), (900, (86, 62, 42)), (1250, (76, 56, 42)), (1650, (66, 50, 42)),
          (2050, (58, 46, 44)), (2450, (50, 42, 46)), (3400, None)]
_r2 = random.Random(21)
CRYSTALS = []
for i in range(46):
    x = _r2.uniform(140, 940)
    up = _r2.random() < 0.68
    CRYSTALS.append((x, up, _r2.uniform(40, 120), _r2.uniform(16, 30), _r2.uniform(-28, 28), _r2.random()))
CRYSTALS.sort(key=lambda c: c[2])
_r3 = random.Random(5)
STARS = [(_r3.uniform(-400, 1480), _r3.uniform(-900, SURF - 80), _r3.uniform(1, 2.6)) for _ in range(160)]


def camera(c, fx, fy, k):
    c.cam(k, 540 - fx * k, 960 - fy * k)


# ------------------------------------------------------------------ drawing
def sky(c):
    for i in range(16):
        y0 = -1400 + i * (SURF + 1400) / 16
        k = i / 15
        c.rect(-800, y0, 1900, y0 + (SURF + 1400) / 16 + 2, (int(lerp(4, 26, k)), int(lerp(6, 30, k)), int(lerp(16, 58, k))))
    for x, y, r in STARS:
        c.circle(x, y, r, (230, 230, 255, 200))
    c.circle(860, 180, 54, (238, 238, 220))
    c.circle(838, 168, 50, (24, 28, 54))  # crescent


def earth(c, bL, bR, cave_open=0.0, t=0.0):
    for (y0, col), (y1, _) in zip(LAYERS[:-1], LAYERS[1:]):
        c.rect(-800, y0, 1900, y1 + 1, col)
        # soft band edge
        c.rect(-800, y0, 1900, y0 + 10, tuple(int(v * 0.86) for v in col))
    for x, y, r, sq, sh in STONES:
        if CAVE_TOP - 30 < y < CAVE_BOT + 30 and 100 < x < 980:
            continue
        col = (int(lerp(40, 110, sh)), int(lerp(34, 92, sh)), int(lerp(32, 84, sh)))
        c.ellipse(x, y, r, r * sq, col)
        c.ellipse(x - r * 0.25, y - r * sq * 0.3, r * 0.45, r * sq * 0.3, tuple(min(255, v + 22) for v in col))
    # grass rim
    c.rect(-800, SURF - 14, 1900, SURF + 6, (52, 92, 48))
    for i in range(80):
        gx = -400 + i * 25
        c.poly([(gx, SURF - 12), (gx + 6, SURF - 34 - (i * 7) % 14), (gx + 12, SURF - 12)], (62, 110, 56))
    cave(c, cave_open, t)
    for x, b in ((XL, bL), (XR, bR)):
        shaft(c, x, b)


def shaft(c, x, b):
    if b <= SURF + 2:
        return
    hw = SHAFT_W / 2
    c.rect(x - hw - 8, SURF - 2, x + hw + 8, b + 6, (30, 24, 22))
    c.rect(x - hw, SURF - 2, x + hw, b, (16, 13, 14))
    # wooden support beams every 260 units
    y = SURF + 200
    while y < b - 40:
        c.rect(x - hw, y, x + hw, y + 14, (92, 66, 40))
        y += 260
    # ladder on the left wall
    lx = x - hw + 22
    c.rect(lx - 4, SURF - 40, lx + 4, b, (120, 88, 52))
    c.rect(lx + 34, SURF - 40, lx + 42, b, (120, 88, 52))
    y = SURF - 20
    while y < b - 10:
        c.rect(lx, y, lx + 38, y + 6, (140, 104, 62))
        y += 42


def cave(c, k, t):
    """Diamond cave. k=0: sealed (dim, seen in cross-section), k=1: broken open and blazing."""
    x0, x1 = 110, 970
    c.rect(x0 - 10, CAVE_TOP - 10, x1 + 10, CAVE_BOT + 10, (36, 30, 40), r=90)
    c.rect(x0, CAVE_TOP, x1, CAVE_BOT, (14, 22, 36), r=80)
    a = lerp(0.35, 1.0, k) * (0.85 + 0.15 * math.sin(t * 5))
    for i in range(7):
        rr = 520 - i * 60
        c.ellipse(540, (CAVE_TOP + CAVE_BOT) / 2, rr, rr * 0.3, (60, 200, 255, int(16 * a)))
    for x, up, h, w, ang, sh in CRYSTALS:
        base = CAVE_BOT if up else CAVE_TOP
        sgn = -1 if up else 1
        h2 = h * (0.7 if not up else 1.0)
        ra = math.radians(ang)
        dx, dy = math.sin(ra) * h2, sgn * math.cos(ra) * h2
        px, py = math.cos(ra) * w / 2, math.sin(ra) * w / 2 * sgn
        tip = (x + dx * 1.18, base + dy * 1.18)
        body = [(x - px, base + 4 * -sgn), (x - px + dx, base + dy), tip, (x + px + dx, base + dy), (x + px, base + 4 * -sgn)]
        bright = lerp(0.45, 1.0, k)
        col = (int(lerp(60, 150, sh) * bright), int(lerp(180, 245, sh) * bright), int(255 * bright))
        c.poly(body, col)
        c.poly([(x - px * 0.2, base), (x - px * 0.2 + dx, base + dy), tip, (x + px * 0.1 + dx * 0.9, base + dy * 0.9)],
               (int(220 * bright), int(250 * bright), int(255 * bright)))
    # sparkles
    if k > 0:
        rs = random.Random(int(t * 10))
        for i in range(int(14 * k)):
            sx, sy = rs.uniform(140, 940), rs.uniform(CAVE_TOP + 20, CAVE_BOT - 20)
            r = rs.uniform(4, 10)
            c.poly([(sx, sy - r * 2), (sx + r * 0.4, sy), (sx, sy + r * 2), (sx - r * 0.4, sy)], (255, 255, 255, 220))
            c.poly([(sx - r * 2, sy), (sx, sy - r * 0.4), (sx + r * 2, sy), (sx, sy + r * 0.4)], (255, 255, 255, 220))


def lamp_glow(c, x, y, a=1.0, r=230, col=(255, 222, 150)):
    for i in range(8):
        rr = r * (1 - i / 9)
        c.circle(x, y, rr, col + (int(11 * a),))


def miner(x, ground, face=1, hero=True):
    return Stick(x, ground, face=face, scale=SC, body=HERO if hero else GREY, line=HERO_LINE if hero else GREY_LINE,
                 cap=HAT if hero else (150, 128, 70))


def dig_pose(ph):
    """ph in [0,1): raise, strike at 0.72, recover."""
    raise_ = pose(t=-4, h=-6, ua1=168, la1=200, ua2=160, la2=192, th1=10, sh1=0, th2=-8, sh2=-4)
    strike = pose(t=30, h=10, ua1=62, la1=40, ua2=56, la2=34, th1=34, sh1=-10, th2=-10, sh2=-26)
    if ph < 0.55:
        return mix(strike, raise_, ease(ph / 0.55))
    if ph < 0.72:
        return mix(raise_, strike, ease_out((ph - 0.55) / 0.17) ** 1.4)
    return strike


def pickaxe(c, J, s, col=(150, 110, 70), head=(190, 196, 206)):
    ex, ey = J["el1"]
    hx, hy = J["ha1"]
    d = math.hypot(hx - ex, hy - ey) or 1
    ux, uy = (hx - ex) / d, (hy - ey) / d
    p0 = (hx - ux * 18 * s, hy - uy * 18 * s)
    p1 = (hx + ux * 150 * s, hy + uy * 150 * s)
    c.line([p0, p1], (60, 40, 24), 16 * s)
    c.line([p0, p1], col, 10 * s)
    nx, ny = -uy, ux
    a = (p1[0] + nx * 70 * s + ux * 14 * s, p1[1] + ny * 70 * s + uy * 14 * s)
    b = (p1[0] - nx * 70 * s + ux * 14 * s, p1[1] - ny * 70 * s + uy * 14 * s)
    c.line([a, (p1[0] + ux * 6 * s, p1[1] + uy * 6 * s), b], (70, 74, 84), 22 * s)
    c.line([a, (p1[0] + ux * 6 * s, p1[1] + uy * 6 * s), b], head, 14 * s)
    return p1


def draw_digger(c, x, ground, t, rate, hero=True, face=1, phase0=0.0, rocks=True):
    st = miner(x, ground, face, hero)
    ph = (t * rate + phase0) % 1.0
    p = dig_pose(ph)
    st.draw(c, p)
    J = st.joints(p)
    hx, hy = J["head"]
    lamp_glow(c, hx + face * 20 * SC, hy, 1.0 if hero else 0.7)
    tip = pickaxe(c, J, SC)
    since = ph - 0.72
    if rocks and 0 <= since < 0.25:
        rs = random.Random(int(t * rate + phase0) * 13 + int(x))
        tt = since / rate
        for i in range(7):
            vx, vy = rs.uniform(-260, 260), rs.uniform(-420, -200)
            px, py = tip[0] + vx * tt, ground - 6 + vy * tt + 900 * tt * tt
            c.circle(px, min(py, ground - 4), rs.uniform(4, 9), (120, 96, 72))
    return J


def hud_text(c, txt, y, size, col=(255, 255, 255), a=1.0, pop=1.0, stroke=7):
    if a <= 0.01:
        return
    c.text(W / 2, y, txt, int(size * pop), col + (int(255 * a),), stroke=stroke, stroke_fill=(0, 0, 0, int(220 * a)))


def popk(tl, dur):
    """alpha, scale for a caption that appears at tl=0 and leaves at dur."""
    if tl < 0 or tl > dur:
        return 0.0, 1.0
    a = clamp(tl / 0.12) * clamp((dur - tl) / 0.18)
    return a, 1 + 0.25 * math.exp(-tl * 14)


def caption(c, lines, tl, dur, y=1500, size=82, col=(255, 255, 255)):
    a, pk = popk(tl, dur)
    for i, s in enumerate(lines):
        cl = col[i] if isinstance(col, list) else col
        hud_text(c, s, y + i * (size + 14) - (len(lines) - 1) * (size + 14) / 2, size, cl, a, pk)


def bracket(c, x, y0, y1, a, label="1 METER"):
    if a <= 0:
        return
    al = int(255 * a)
    c.line([(x, y0), (x, y1)], RED + (al,), 7)
    c.line([(x - 26, y0), (x + 26, y0)], RED + (al,), 7)
    c.line([(x - 26, y1), (x + 26, y1)], RED + (al,), 7)
    c.text(x - 40, (y0 + y1) / 2, label, 46, RED + (al,), anchor="rm", stroke=6, stroke_fill=(0, 0, 0, al))


def black(base, s):
    pass


# ------------------------------------------------------------------ scenes
# 1. HOOK: the ending first - grey sits 1 m above the diamonds
def d_hook(c, t):
    k = lerp(1.9, 1.6, ease(t / 2.6))
    camera(c, 720, 2540, k)
    sky(c)
    earth(c, 2620, GREY_STOP, 0.0, t)
    st = miner(XR + 20, GREY_STOP, -1, hero=False)
    st.draw(c, P["sit_head_hands"])
    J = st.joints(P["sit_head_hands"])
    lamp_glow(c, J["head"][0] - 12 * SC, J["head"][1], 0.55)
    draw_pick_floor(c, XR - 60, GREY_STOP)
    bracket(c, XR + 110, GREY_STOP, CAVE_TOP, clamp((t - 0.5) / 0.3))


def draw_pick_floor(c, x, g):
    c.line([(x - 70, g - 8), (x + 60, g - 14)], (60, 40, 24), 10)
    c.line([(x - 70, g - 8), (x + 60, g - 14)], (150, 110, 70), 6)
    c.line([(x + 52, g - 50), (x + 62, g - 14), (x + 70, g - 4)], (190, 196, 206), 9)


def o_hook(c, t):
    caption(c, ["HE QUIT HERE."], t - 0.1, 1.3, y=330, size=92)
    caption(c, ["1 METER FROM", "DIAMONDS."], t - 1.25, 1.35, y=330, size=92, col=[(255, 255, 255), CYAN])


# 2. START on the surface
def d_start(c, t):
    k = lerp(1.75, 1.6, ease(t / 3.0))
    camera(c, 540, 560, k)
    sky(c)
    d = lerp(SURF, SURF + 90, clamp((t - 1.3) / 1.7))
    earth(c, d, d, 0.0, t)
    # sign
    c.rect(533, SURF - 200, 547, SURF, (110, 80, 50))
    c.rect(450, SURF - 250, 630, SURF - 170, (140, 104, 62), r=8)
    c.text(540, SURF - 210, "DIAMONDS?", 30, (40, 28, 18))
    if t < 1.3:
        for x, hero, f in ((XL, True, 1), (XR, False, -1)):
            st = miner(x, SURF, f, hero)
            p = mix(P["stand"], pose(ua1=150, la1=170, ua2=-6, la2=-4), clamp((t - 0.2) / 0.3))
            st.draw(c, p)
            J = st.joints(p)
            pickaxe(c, J, SC)
            lamp_glow(c, J["head"][0] + f * 10, J["head"][1], 0.6)
    else:
        draw_digger(c, XL, d, t, 2.0, True, 1, 0.0)
        draw_digger(c, XR, d, t, 2.0, False, -1, 0.35)


def o_start(c, t):
    caption(c, ["TWO MINERS."], t - 0.1, 1.4, y=1430)
    caption(c, ["SAME DREAM."], t - 1.5, 1.45, y=1430, col=GOLD)


# 3. DIG MONTAGE: descending, day counter
def depth_m(t):
    return lerp(SURF + 90, 2440, ease(clamp(t / 5.0)) * 0.92 + clamp(t / 5.0) * 0.08)


def d_dig(c, t):
    d = depth_m(t)
    k = lerp(1.35, 1.15, t / 5)
    camera(c, 540, d - 160, k)
    sky(c)
    earth(c, d, d, 0.0, t)
    draw_digger(c, XL, d, t, 2.6, True, 1, 0.0)
    draw_digger(c, XR, d, t, 2.6, False, -1, 0.4)
    J = miner(XR, d, -1, False).joints(dig_pose(0.6))
    if t > 3.0:
        sweat(c, J["head"][0], J["head"][1], t, 3, seed=4)


def o_dig(c, t):
    day = int(lerp(1, 90, clamp(t / 4.9)))
    hud_text(c, f"DAY {day}", 250, 96)
    caption(c, ["DAY AFTER DAY."], t - 0.2, 2.2, y=1520)
    caption(c, ["DEEPER AND DEEPER."], t - 2.6, 2.3, y=1520)


# 4. DOUBT: grey stops
def d_doubt(c, t):
    camera(c, 560, 2300, 1.45)
    sky(c)
    bL = lerp(2440, 2520, t / 3.6)
    bR = lerp(2440, GREY_STOP, clamp(t / 0.6))
    earth(c, bL, bR, 0.0, t)
    draw_digger(c, XL, bL, t, 2.6, True, 1, 0.0)
    st = miner(XR + 20, bR, -1, hero=False)
    if t < 0.7:
        draw_digger(c, XR, bR, t, 2.6, False, -1, 0.4, rocks=True)
        return
    k = clamp((t - 0.7) / 0.35)
    p = mix(P["sad_stand"], P["sit_head_hands"], clamp((t - 2.2) / 0.3))
    st.draw(c, p)
    J = st.joints(p)
    lamp_glow(c, J["head"][0] - 12 * SC, J["head"][1], 0.55)
    draw_pick_floor(c, XR - 60, bR)
    sweat(c, J["head"][0], J["head"][1], t, 3, seed=9)
    HEAD[:] = [J["head"][0] * c.k + c.tx, (J["head"][1] - 40) * c.k + c.ty]


def o_doubt(c, t):
    if t < 0.7:
        return
    hx, hy = HEAD
    bubble(c, "THERE'S NOTHING DOWN HERE...", 620, hy - 260, (hx, hy), t - 0.8, 1.4, size=46, maxw=16)
    bubble(c, "I QUIT.", 700, hy - 220, (hx, hy), t - 2.35, 1.2, size=64)


# 5. QUIT: grey climbs out, camera reveals how close he was
def d_quit(c, t):
    k = lerp(1.4, 1.0, ease(clamp(t / 1.8)))
    fy = lerp(2250, 2480, ease(clamp(t / 1.8)))
    camera(c, 560, fy, k)
    sky(c)
    bL = lerp(2520, 2575, t / 3.4)
    earth(c, bL, GREY_STOP, 0.0, t)
    draw_digger(c, XL, bL, t, 2.6, True, 1, 0.0)
    draw_pick_floor(c, XR - 60, GREY_STOP)
    # climbing grey on the ladder
    lx = XR - SHAFT_W / 2 + 40
    ph = t * 3.2
    y_hip = GREY_STOP - 130 - t * 260
    s = math.sin(ph)
    p = pose(t=0, h=6, ua1=160 + 14 * s, la1=175, ua2=160 - 14 * s, la2=175,
             th1=50 + 30 * s, sh1=-10, th2=50 - 30 * s, sh2=-10)
    st = miner(lx + 40, GREY_STOP, -1, hero=False)
    st.draw(c, p, y_hip=y_hip, shadow=False)
    bracket(c, XR + 110, GREY_STOP, CAVE_TOP, clamp((t - 1.5) / 0.3))


def o_quit(c, t):
    caption(c, ["HE WAS 1 METER AWAY."], t - 1.6, 1.8, y=300, size=78, col=RED)


# 6. BREAKTHROUGH
def d_break(c, t):
    hit = 1.25
    op = clamp((t - hit) / 0.25)
    shake = 14 * math.exp(-max(0, t - hit) * 6) * (1 if t > hit else 0)
    k = lerp(1.7, 1.45, ease(clamp((t - hit) / 1.5)))
    camera(c, XL + 60 + shake * math.sin(t * 90), lerp(2470, 2560, ease(clamp((t - hit) / 1.2))) + shake * math.cos(t * 77), k)
    sky(c)
    bL = lerp(2575, CAVE_TOP, clamp(t / hit))
    earth(c, bL, GREY_STOP, op, t)
    draw_pick_floor(c, XR - 60, GREY_STOP)
    if t < hit:
        draw_digger(c, XL, bL, t, 2.2, True, 1, 0.72 - 2.2 * hit % 1)
        # cracks spreading in the floor
        n = int(clamp(t / hit) * 6)
        for i in range(n):
            a = -0.5 + i * 0.25
            c.line([(XL + 40, bL), (XL + 40 + math.cos(a) * 90, bL + 30 + i * 6)], (230, 250, 255, 160), 4)
    else:
        # floor gone: hero stands on the cave's crystal bed, arm raised with a diamond
        g = CAVE_BOT - 30
        y_fall = lerp(CAVE_TOP, g, ease_out(clamp((t - hit) / 0.45)))
        st = miner(XL + 40, y_fall, 1, hero=True)
        p = P["fist_up"] if t > hit + 0.5 else P["guard"]
        st.draw(c, p)
        J = st.joints(p)
        lamp_glow(c, J["head"][0], J["head"][1], 1.0, 320, (150, 235, 255))
        if t > hit + 0.5:
            hx, hy = J["ha1"]
            r = 26 + 4 * math.sin(t * 8)
            cy = hy - r * 1.1
            c.poly([(hx - r * 1.2, cy - r * 0.4), (hx - r * 0.6, cy - r), (hx + r * 0.6, cy - r), (hx + r * 1.2, cy - r * 0.4),
                    (hx, cy + r * 1.2)], (150, 230, 255))
            c.poly([(hx - r * 1.2, cy - r * 0.4), (hx + r * 1.2, cy - r * 0.4), (hx, cy + r * 1.2)], (100, 200, 250))
            c.poly([(hx - r * 0.6, cy - r), (hx, cy - r * 0.4), (hx - r * 0.2, cy + r * 0.6), (hx - r * 1.2, cy - r * 0.4)],
                   (235, 252, 255))
            lamp_glow(c, hx, hy - r * 0.6, 1.4, 170, (160, 240, 255))
    if t > hit:
        fl = math.exp(-(t - hit) * 5)
        c.rect(-1000, -1000, 3000, 4000, (220, 248, 255, int(230 * fl)))


def o_break(c, t):
    caption(c, ["BUT HE KEPT DIGGING."], t - 0.05, 1.15, y=300, size=76)
    caption(c, ["AND FOUND IT."], t - 1.55, 2.0, y=300, size=96, col=CYAN)


# 7. END: wide shot of both
def d_end(c, t):
    k = lerp(0.78, 0.6, ease(clamp(t / 2.5)))
    camera(c, 540, lerp(2100, 1760, ease(clamp(t / 2.5))), k)
    sky(c)
    earth(c, CAVE_TOP, GREY_STOP, 1.0, t)
    draw_pick_floor(c, XR - 60, GREY_STOP)
    st = miner(XR + 150, SURF, -1, hero=False)
    st.draw(c, P["sit_sad"])
    g = CAVE_BOT - 30
    h = miner(XL + 40, g, 1, hero=True)
    h.draw(c, P["cheer"])
    J = h.joints(P["cheer"])
    lamp_glow(c, J["head"][0], J["head"][1], 1.0, 360, (150, 235, 255))
    bracket(c, XR + 110, GREY_STOP, CAVE_TOP, 1.0, label="1 M")


def o_end(c, t):
    caption(c, ["MOST PEOPLE QUIT", "RIGHT BEFORE", "THE BREAKTHROUGH."], t - 0.3, 2.4, y=330, size=76)
    caption(c, ["KEEP DIGGING."], t - 2.8, 1.9, y=330, size=104, col=GOLD)


SCENES = [
    Scene("hook", 2.6, black, d_hook, zoom=(1, 1), fade_in=0.0, fade_out=0.0, overlay=o_hook, vig=False),
    Scene("start", 3.0, black, d_start, zoom=(1, 1), fade_in=0.0, fade_out=0.0, overlay=o_start, vig=False),
    Scene("dig", 5.0, black, d_dig, zoom=(1, 1), fade_in=0.0, fade_out=0.0, overlay=o_dig, vig=False),
    Scene("doubt", 3.6, black, d_doubt, zoom=(1, 1), fade_in=0.0, fade_out=0.0, overlay=o_doubt, vig=False),
    Scene("quit", 3.4, black, d_quit, zoom=(1, 1), fade_in=0.0, fade_out=0.0, overlay=o_quit, vig=False),
    Scene("break", 3.6, black, d_break, zoom=(1, 1), fade_in=0.0, fade_out=0.0, overlay=o_break, vig=False),
    Scene("end", 4.8, black, d_end, zoom=(1, 1), fade_in=0.0, fade_out=0.5, overlay=o_end, vig=False),
]
STARTS, _acc = {}, 0.0
for _s in SCENES:
    STARTS[_s.name] = _acc
    _acc += _s.dur
TOTAL = _acc


def events():
    S = STARTS
    ev = [("whoosh", S["start"] - 0.05, {"dur": 0.3, "vel": 0.5}), ("pop", S["hook"] + 0.1), ("pop", S["hook"] + 1.25)]
    # pickaxe hits: strike at phase 0.72
    def hits(sc, rate, ph0, t0, t1, vel):
        n = 0
        while True:
            tt = (n + 0.72 - ph0) / rate
            n += 1
            if tt < t0:
                continue
            if tt > t1:
                break
            ev.append(("thud", S[sc] + tt, {"vel": vel}))
    hits("start", 2.0, 0.0, 1.3, 3.0, 0.5)
    hits("dig", 2.6, 0.0, 0, 5.0, 0.45)
    hits("doubt", 2.6, 0.0, 0, 3.6, 0.35)
    hits("quit", 2.6, 0.0, 0, 3.4, 0.3)
    ev += [("whoosh", S["dig"] - 0.05, {"dur": 0.3, "vel": 0.4}), ("pop", S["doubt"] + 0.8), ("pop", S["doubt"] + 2.35),
           ("whoosh", S["quit"] + 0.3, {"dur": 0.8, "vel": 0.5}), ("thud", S["quit"] + 1.55, {"vel": 0.9}),
           ("boom", S["break"] + 1.25), ("bell", S["break"] + 1.3), ("bell", S["break"] + 1.8, {"vel": 0.5}),
           ("pop", S["end"] + 0.3), ("boom", S["end"] + 2.8, {"vel": 0.6})]
    return ev


def make_audio(path, total):
    S = STARTS
    ev = events()
    if MUSIC:
        from story_split import load_wav
        buf = load_wav(MUSIC, total)
        buf = buf / (np.max(np.abs(buf)) + 1e-9) * 0.8
        sfx = np.zeros(len(buf))
        for e in ev:
            kw = dict(e[2]) if len(e) > 2 else {}
            audio.add(sfx, audio.SFX[e[0]](**kw), e[1], 0.45)
        out = buf + sfx[:, None]
        fo = int(1.0 * audio.SR)
        out[-fo:] *= np.linspace(1, 0, fo)[:, None]
        out = np.clip(out, -0.95, 0.95)
        with wave.open(path, "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(audio.SR)
            w.writeframes((out * 32767).astype(np.int16).tobytes())
        return path
    secs = [(0, S["start"], "sad"), (S["start"], S["doubt"], "build"), (S["doubt"], S["break"] + 1.2, "sad"),
            (S["break"] + 1.2, total, "epic")]
    return audio.make(path, total, secs, ev)


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    os.chdir(here)
    if "--music" in sys.argv:
        MUSIC = os.path.abspath(sys.argv[sys.argv.index("--music") + 1])
    build("story_miners", SCENES, make_audio, out_dir=os.path.join(here, "out_miners" + ("_ref" if MUSIC else "")),
          preview="--preview" in sys.argv)
