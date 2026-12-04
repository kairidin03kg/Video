"""Original story: "YOU'LL NEVER MAKE IT WITHOUT THIS COMPANY."
Fired -> garage start-up -> 3 AM packing -> first $50 order -> warehouse -> own tower ->
5 years later the old boss walks in for a job interview.

    python3 story_startup.py [--preview] [--music path]
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import audio
from engine import (GREY, GREY_LINE, POSES, W, H, Canvas, Scene, Stick, bubble, build, caption, ceiling_lamp,
                    clamp, composite, confetti, ease, ease_out, glow_layer, lerp, mix, pose, poster, room, seg,
                    sweat, walk_pose, wall_clock, window)

P = POSES
GROUND = 1400
FLOOR_Y = 1300
TIE_RED = (180, 40, 46)
TIE_BLUE = (50, 90, 190)
BOX = (196, 150, 98)
BOX_D = (140, 100, 60)
NEON = (255, 150, 60)

CARRY_BOX = pose(t=2, h=6, ua1=30, la1=96, ua2=22, la2=92)
SAD_BOX = pose(t=8, h=30, ua1=26, la1=92, ua2=18, la2=88)
TYPE = pose(t=8, h=14, th1=88, sh1=0, th2=84, sh2=-2, ua1=46, la1=96, ua2=38, la2=92)
DESK_SIT = pose(t=0, h=0, th1=88, sh1=0, th2=84, sh2=-2, ua1=40, la1=100, ua2=32, la2=96)
DESK_LEAN = pose(t=10, h=6, th1=88, sh1=0, th2=84, sh2=-2, ua1=56, la1=120, ua2=50, la2=116)
TAPE = pose(t=26, h=20, ua1=62, la1=92, ua2=54, la2=86)


def hero(x, face=1, **kw):
    return Stick(x, GROUND, face, 1.0, gloves=None, **kw)


def boss(x, face=1, **kw):
    d = dict(body=(140, 144, 152), line=GREY_LINE, glasses=True, tie=TIE_BLUE, hair=(90, 90, 96))
    d.update(kw)
    return Stick(x, GROUND, face, 1.0, **d)


# ------------------------------------------------------------------ props
def cardboard(c, x, y, w=110, h=80, open_=False, label=None):
    """Box with its bottom-center at (x, y)."""
    c.rect(x - w / 2, y - h, x + w / 2, y, BOX, outline=BOX_D, width=3)
    c.rect(x - 6, y - h, x + 6, y - h * 0.45, (210, 190, 140))
    if open_:
        c.poly([(x - w / 2, y - h), (x - w / 2 - 22, y - h - 26), (x - 8, y - h - 22), (x, y - h)], (176, 132, 84))
        c.poly([(x + w / 2, y - h), (x + w / 2 + 22, y - h - 26), (x + 8, y - h - 22), (x, y - h)], (176, 132, 84))
    if label:
        c.text(x, y - h * 0.3, label, 16, (90, 60, 30))


def desk(c, x, w=360, top=1190, col=(70, 54, 42)):
    c.rect(x - w / 2, top, x + w / 2, top + 22, col, r=4)
    c.rect(x - w / 2 + 16, top + 22, x - w / 2 + 34, FLOOR_Y + 70, (48, 38, 30))
    c.rect(x + w / 2 - 34, top + 22, x + w / 2 - 16, FLOOR_Y + 70, (48, 38, 30))
    c.rect(x - w / 2 + 34, top + 22, x + w / 2 - 34, top + 120, (58, 46, 36))


def monitor(c, x, top=1190, glow=(90, 150, 230), text=None):
    c.rect(x - 8, top - 40, x + 8, top, (40, 40, 46))
    c.rect(x - 70, top - 140, x + 70, top - 38, (30, 30, 36), r=6)
    c.rect(x - 62, top - 132, x + 62, top - 46, glow)
    if text:
        c.text(x, top - 89, text, 18, (255, 255, 255))


def office_chair(c, x, seat_y=1250, face=1):
    c.rect(x - 50, seat_y, x + 50, seat_y + 18, (40, 40, 46), r=6)
    c.rect(x - 6, seat_y + 18, x + 6, FLOOR_Y + 60, (60, 60, 66))
    c.rect(x - 50, FLOOR_Y + 56, x + 50, FLOOR_Y + 66, (60, 60, 66), r=4)
    bx = x - face * 54
    c.rect(bx - 9, seat_y - 170, bx + 9, seat_y + 10, (40, 40, 46), r=6)


def laptop(c, x, y, screen=(80, 140, 220), text=None):
    c.poly([(x - 60, y), (x + 60, y), (x + 70, y + 10), (x - 70, y + 10)], (150, 154, 164))
    c.poly([(x - 58, y), (x + 50, y), (x + 62, y - 82), (x - 46, y - 82)], (60, 62, 70))
    c.poly([(x - 50, y - 6), (x + 44, y - 6), (x + 54, y - 76), (x - 40, y - 76)], screen)
    if text:
        c.text(x + 2, y - 42, text, 15, (255, 255, 255))


def skyline(c, x0, y0, x1, y1, seed=1, lit=0.35):
    rnd = random.Random(seed)
    steps = 10
    for i in range(steps):
        col = (int(lerp(14, 34, i / 9)), int(lerp(18, 40, i / 9)), int(lerp(40, 80, i / 9)))
        c.rect(x0, y0 + i * (y1 - y0) / steps, x1, y0 + (i + 1) * (y1 - y0) / steps + 1, col)
    x = x0
    while x < x1:
        w = rnd.randint(50, 110)
        h = rnd.randint(int((y1 - y0) * 0.25), int((y1 - y0) * 0.8))
        c.rect(x, y1 - h, min(x1, x + w), y1, (18, 22, 34))
        for wy in range(int(y1 - h + 12), int(y1 - 8), 22):
            for wx in range(int(x + 8), int(min(x1, x + w) - 10), 18):
                if rnd.random() < lit:
                    c.rect(wx, wy, wx + 8, wy + 11, (255, 214, 130, 200))
        x += w + rnd.randint(2, 10)


def notification(c, x, y, t_local, dur, title, amount):
    if t_local < 0 or t_local > dur:
        return
    k = ease_out(t_local / 0.25) * (1 - clamp((t_local - dur + 0.2) / 0.2))
    sc = lerp(0.6, 1.0, k)
    w, h = 320 * sc, 120 * sc
    a = int(255 * k)
    c.rect(x - w / 2 - 4, y - h / 2 - 4, x + w / 2 + 4, y + h / 2 + 4, (255, 255, 255, a), r=22)
    c.rect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, (30, 150, 80, a), r=20)
    c.text(x, y - 22 * sc, title, 26 * sc, (255, 255, 255, a))
    c.text(x, y + 24 * sc, amount, 46 * sc, (255, 255, 255, a))


def rain(c, t, alpha=120, n=90, seed=4, speed=1500):
    rnd = random.Random(seed)
    for _ in range(n):
        x = rnd.random() * (W + 200) - 100
        ph = rnd.random()
        y = 360 + ((ph + t * speed / 1200) % 1) * 1240
        c.line([(x, y), (x - 10, y + 40)], (170, 190, 230, alpha), 2, False)


# ------------------------------------------------------------------ backgrounds
def bg_office(base, s):
    c = Canvas(base, s)
    room(c, wall=(40, 44, 56), floor_y=FLOOR_Y, floor=(46, 48, 56))
    c.rect(560, 560, 1000, 900, (60, 64, 76))
    skyline(c, 572, 572, 988, 888, seed=3)
    c.rect(776, 572, 784, 888, (60, 64, 76))
    poster(c, 110, 600, 220, 150, "Q3 TARGETS", "NO EXCUSES", accent=(60, 120, 220))
    wall_clock(c, 440, 600, hour=6.0)
    ceiling_lamp(base, s, 330, top=380, floor_y=FLOOR_Y, strength=34, color=(230, 240, 255))
    ceiling_lamp(base, s, 780, top=380, floor_y=FLOOR_Y, strength=38, color=(230, 240, 255))
    c = Canvas(base, s)
    desk(c, 760, 400)
    monitor(c, 905, text="REPORT")
    c.rect(620, 1166, 690, 1190, (230, 230, 225))


def bg_street(base, s):
    c = Canvas(base, s)
    c.rect(0, 0, W, H, (0, 0, 0))
    skyline(c, 0, 360, W, 1260, seed=9, lit=0.25)
    c.rect(0, 1260, W, 1600, (26, 28, 34))
    c.rect(0, 1260, W, 1272, (60, 62, 70))
    for x in (180, 820):
        def cone(cc, x=x):
            cc.poly([(x - 30, 760), (x + 30, 760), (x + 260, 1420), (x - 260, 1420)], (255, 220, 150, 34))
            cc.ellipse(x, 1430, 260, 50, (255, 220, 150, 44))
        composite(base, glow_layer(base.size, s, cone, 20))
        c.rect(x - 7, 760, x + 7, 1420, (54, 56, 64))
        c.rect(x - 46, 748, x + 7, 764, (54, 56, 64))
        c.ellipse(x - 34, 770, 24, 9, (255, 230, 170))
    # puddle reflections
    c.ellipse(560, 1470, 200, 14, (90, 110, 150, 90))


def bg_garage(base, s):
    c = Canvas(base, s)
    room(c, wall=(44, 42, 46), floor_y=FLOOR_Y, floor=(52, 50, 52))
    for i in range(9):  # roller door
        c.rect(560, 560 + i * 54, 1000, 610 + i * 54, (70, 68, 72), outline=(40, 38, 42), width=3)
    # shelf with a few boxes
    c.rect(80, 820, 420, 834, (90, 70, 50))
    c.rect(80, 1000, 420, 1014, (90, 70, 50))
    for i in range(2):
        cardboard(c, 140 + i * 110, 820, 90, 64)
    cardboard(c, 160, 1000, 100, 70, label="FRAGILE")
    ceiling_lamp(base, s, 470, top=380, floor_y=FLOOR_Y, strength=44, width=90, spread=300, color=(255, 228, 170))


def bg_warehouse(base, s):
    c = Canvas(base, s)
    room(c, wall=(36, 40, 50), floor_y=FLOOR_Y, floor=(50, 52, 58))
    rnd = random.Random(5)
    for rx in (40, 560):
        for lvl in range(4):
            y = 700 + lvl * 160
            c.rect(rx, y, rx + 480, y + 12, (70, 90, 140))
            x = rx + 10
            while x < rx + 460:
                w = rnd.randint(60, 100)
                h = rnd.randint(60, 120)
                if x + w > rx + 470:
                    break
                cardboard(c, x + w / 2, y, w, min(h, 140))
                x += w + 6
        c.rect(rx, 700, rx + 12, FLOOR_Y, (70, 90, 140))
        c.rect(rx + 468, 700, rx + 480, FLOOR_Y, (70, 90, 140))

    def neon(cc):
        cc.text(540, 610, "NOVA", 100, NEON + (255,))
    composite(base, glow_layer(base.size, s, neon, 18))
    composite(base, glow_layer(base.size, s, neon, 6))
    c.text(540, 610, "NOVA", 100, (255, 230, 200))
    ceiling_lamp(base, s, 290, top=380, floor_y=FLOOR_Y, strength=30)
    ceiling_lamp(base, s, 790, top=380, floor_y=FLOOR_Y, strength=30)


def bg_tower(base, s):
    c = Canvas(base, s)
    c.rect(0, 0, W, H, (0, 0, 0))
    c.rect(0, 360, W, FLOOR_Y, (30, 32, 40))
    # floor-to-ceiling window
    skyline(c, 40, 420, 1040, FLOOR_Y - 10, seed=12, lit=0.45)
    for x in range(40, 1041, 250):
        c.rect(x - 5, 420, x + 5, FLOOR_Y, (50, 54, 64))
    c.rect(40, 412, 1040, 424, (50, 54, 64))
    c.rect(0, FLOOR_Y, W, 1560, (58, 50, 44))
    for i in range(10):
        y0 = FLOOR_Y + i * 26
        c.rect(0, y0, W, y0 + 27, (0, 0, 0, int(110 * i / 10)))

    def neon(cc):
        cc.text(540, 560, "NOVA", 70, NEON + (255,))
    composite(base, glow_layer(base.size, s, neon, 14))
    c.text(540, 560, "NOVA", 70, (255, 230, 200))
    ceiling_lamp(base, s, 760, top=380, floor_y=FLOOR_Y, strength=30, color=(255, 236, 200))


def bg_black(base, s):
    Canvas(base, s).rect(0, 0, W, H, (0, 0, 0))


# ------------------------------------------------------------------ scenes
def d_fired(c, t):
    b = boss(800, -1, glasses=True)
    office_chair(c, 860, face=-1)
    bp = DESK_SIT
    if 0.5 < t < 2.4:
        bp = mix(DESK_SIT, P["point"], seg(t, 0.5, 0.8))
        bp = dict(bp); bp.update(th1=88, sh1=0, th2=84, sh2=-2)
    elif t >= 2.4:
        bp = mix(DESK_SIT, DESK_LEAN, seg(t, 2.4, 2.8))
    b.draw(c, bp, y_hip=1238, shadow=False)
    desk(c, 760, 400)
    monitor(c, 905, text="REPORT")
    # hero holding his box of things
    hx = 400 if t < 5.4 else lerp(400, -160, seg(t, 5.4, 6.6))
    h = hero(hx, 1, tie=TIE_RED)
    if t < 5.4:
        p = mix(CARRY_BOX, SAD_BOX, seg(t, 2.6, 3.4))
        h.face = 1
    else:
        h.face = -1
        p = walk_pose(t * 6, 0.6); p = dict(p); p.update(ua1=26, la1=92, ua2=18, la2=88, h=30)
    J = h.draw(c, p)
    bx = (J["ha1"][0] + J["ha2"][0]) / 2
    by = max(J["ha1"][1], J["ha2"][1]) + 12
    cardboard(c, bx, by, 120, 80, open_=True)
    c.rect(bx - 30, by - 104, bx - 4, by - 80, (90, 170, 90))   # plant in the box
    c.circle(bx - 17, by - 112, 14, (110, 190, 100))
    c.rect(bx + 10, by - 100, bx + 40, by - 80, (230, 230, 225))  # papers
    bubble(c, "YOU'RE FIRED.", 760, 790, (800, 920), t - 0.5, 1.7)
    bubble(c, "YOU'LL NEVER MAKE IT WITHOUT THIS COMPANY.", 700, 780, (800, 920), t - 2.4, 3.2, maxw=20)


def d_street(c, t):
    rain(c, t, 90, 70, seed=1)
    x = lerp(980, 280, t / 3.5)
    h = hero(x, -1, tie=TIE_RED)
    p = walk_pose(t * 5, 0.5); p = dict(p); p.update(ua1=26, la1=92, ua2=18, la2=88, h=34, t=8)
    J = h.draw(c, p)
    bx = (J["ha1"][0] + J["ha2"][0]) / 2
    by = max(J["ha1"][1], J["ha2"][1]) + 12
    cardboard(c, bx, by, 120, 80, open_=True)
    rain(c, t, 150, 50, seed=2, speed=1900)


def d_garage(c, t):
    # crate as a desk, laptop on it
    cardboard(c, 640, GROUND - 6, 170, 140, label="THIS SIDE UP")
    laptop(c, 640, GROUND - 146, text="MY SHOP")
    cardboard(c, 420, GROUND - 6, 120, 110)
    h = Stick(420, GROUND, 1, 1.0, gloves=None)
    p = dict(TYPE); p["la1"] += math.sin(t * 24) * 8; p["la2"] += math.sin(t * 24 + 1.5) * 8
    h.draw(c, p, y_hip=GROUND - 118, shadow=False)
    # flickering bulb tint
    if 1.2 < t < 1.35 or 2.6 < t < 2.68:
        c.rect(0, 0, W, H, (0, 0, 0, 90))


def ov_garage(c, t):
    caption(c, "DAY 1", 455, t, 4.0, 30)


def d_packing(c, t):
    wall_clock(c, 760, 600, hour=3.0)
    # growing stack of finished boxes
    n = int(1 + 8 * ease(clamp(t / 3.6)))
    for i in range(n):
        r, k = divmod(i, 3)
        cardboard(c, 700 + k * 104 + (r % 2) * 20, GROUND - 6 - r * 76, 100, 74)
    # work table
    c.rect(300, 1180, 600, 1198, (96, 76, 56))
    c.rect(316, 1198, 332, GROUND, (70, 54, 40)); c.rect(568, 1198, 584, GROUND, (70, 54, 40))
    cardboard(c, 470, 1180, 120, 80)
    h = hero(300, 1)
    p = dict(TAPE)
    sw = math.sin(t * 2 * math.pi * 1.4)
    p["ua1"] += sw * 18; p["la1"] += sw * 22
    J = h.draw(c, p)
    c.circle(J["ha1"][0], J["ha1"][1], 14, (200, 190, 160), (120, 110, 90), 3)  # tape roll
    sweat(c, J["head"][0], J["head"][1] - 10, t, 3, 8)
    c.text(470, 1135, "ORDER #" + str(100 + int(t * 9)), 16, (90, 60, 30))


def ov_packing(c, t):
    caption(c, "3 AM", 455, t, 4.0, 30)


def d_first_sale(c, t):
    cardboard(c, 640, GROUND - 6, 170, 140, label="THIS SIDE UP")
    ding = t > 0.6
    laptop(c, 640, GROUND - 146, screen=(40, 170, 90) if ding else (80, 140, 220), text="SOLD!" if ding else "MY SHOP")
    h = hero(420, 1)
    if t < 0.9:
        p = TYPE
        h.draw(c, p, y_hip=GROUND - 118, shadow=False)
        cardboard(c, 420, GROUND - 6, 120, 110)
    else:
        cardboard(c, 360, GROUND - 6, 120, 110)
        k = seg(t, 0.9, 1.1)
        air = 70 * abs(math.sin((t - 1.1) * 7)) if t > 1.1 else 0
        h.draw(c, mix(TYPE, P["cheer"], k), airborne=air)
    notification(c, 620, 820, t - 0.6, 2.4, "NEW ORDER", "+ $50")
    if t > 0.7:
        confetti(c, t - 0.7, n=40, seed=8, area=(200, 600, 900, 1500))


def d_party(c, t):
    k = seg(t, 0.1, 0.6)  # roller door opens
    c.rect(560, 560, 1000, 560 + 486 * (1 - k * 0.75), (70, 68, 72), outline=(40, 38, 42), width=3)
    if k > 0:
        c.rect(560, 560 + 486 * (1 - k * 0.75), 1000, 1046, (16, 20, 34))
    for i, x0 in enumerate((900, 1010)):
        x = lerp(x0 + 200, x0 - 120, seg(t, 0.4 + i * 0.12, 1.2 + i * 0.12))
        f = Stick(x, GROUND, -1, 0.96, body=GREY, line=GREY_LINE,
                  cap=(220, 70, 160) if i == 0 else None, hair=None if i == 0 else (70, 70, 76))
        moving = 0.4 + i * 0.12 < t < 1.2 + i * 0.12
        J = f.draw(c, walk_pose(t * 9) if moving else (P["shrug"] if t > 2.4 else P["wave"] if i == 0 else P["idle_arms"]))
        if i == 0:
            hx, hy = J["ha2"]
            c.line([(hx, hy), (hx + 10, hy - 240)], (200, 200, 200), 2, False)
            c.ellipse(hx + 10, hy - 270, 32, 40, (255, 200, 80))
    # hero packing, keeps working
    for i in range(4):
        cardboard(c, 140 + (i % 2) * 104, GROUND - 6 - (i // 2) * 76, 100, 74)
    c.rect(300, 1180, 600, 1198, (96, 76, 56))
    c.rect(316, 1198, 332, GROUND, (70, 54, 40)); c.rect(568, 1198, 584, GROUND, (70, 54, 40))
    cardboard(c, 470, 1180, 120, 80)
    h = hero(330, -1 if 2.0 < t < 3.3 else 1)
    p = dict(TAPE)
    if not (2.0 < t < 3.3):
        sw = math.sin(t * 2 * math.pi * 1.4); p["ua1"] += sw * 18; p["la1"] += sw * 22
    else:
        p = P["stand"]
    h.draw(c, p)
    bubble(c, "BRO, PARTY TONIGHT? COME ON!", 820, 760, (900, 900), t - 0.9, 1.3, maxw=16)
    bubble(c, "CAN'T. I HAVE ORDERS TO SHIP.", 330, 760, (330, 900), t - 2.2, 1.3, maxw=16)


def d_warehouse(c, t):
    # chart on a stand: line rising
    cx0, cy0 = 380, 1040
    c.rect(cx0 - 10, cy0 - 10, cx0 + 330, cy0 + 170, (235, 235, 235), outline=(90, 90, 90), width=4)
    c.rect(cx0 + 150, cy0 + 170, cx0 + 170, FLOOR_Y + 80, (90, 90, 90))
    k = ease(clamp(t / 3.2))
    pts = []
    for i in range(9):
        u = i / 8
        if u > k:
            break
        pts.append((cx0 + 10 + u * 300, cy0 + 150 - (u ** 2.2) * 140 - math.sin(i * 1.7) * 8))
    if len(pts) > 1:
        c.line(pts, (40, 170, 90), 6)
    for i in range(2):  # workers carrying boxes
        x = ((t * 180 + i * 520) % 1300) - 150
        wkr = Stick(x, GROUND + 40, 1, 0.9, body=GREY, line=GREY_LINE, cap=(255, 170, 60))
        p = walk_pose(t * 8 + i); p = dict(p); p.update(ua1=30, la1=96, ua2=22, la2=92)
        J = wkr.draw(c, p)
        cardboard(c, (J["ha1"][0] + J["ha2"][0]) / 2, max(J["ha1"][1], J["ha2"][1]) + 10, 90, 64)
    h = hero(800, -1, tie=None)
    h.draw(c, mix(P["stand"], P["point"], seg(t, 0.5, 0.9)))


def ov_warehouse(c, t):
    caption(c, "1 YEAR LATER", 455, t, 4.0, 30)


def d_tower(c, t):
    h = hero(540, 1, tie=TIE_RED)
    h.draw(c, mix(P["stand"], P["hands_hips"], seg(t, 0.4, 0.9)))


def ov_tower(c, t):
    caption(c, "5 YEARS LATER", 455, t, 4.0, 30)


def d_interview(c, t):
    # visitor chair
    c.rect(330, 1250, 450, 1266, (40, 40, 46), r=6)
    c.rect(334, 1266, 346, GROUND, (60, 60, 66)); c.rect(434, 1266, 446, GROUND, (60, 60, 66))
    # old boss walks in from the left
    walk_k = seg(t, 0.2, 2.0)
    bx = lerp(-120, 250, walk_k)
    b = boss(bx, 1, body=(150, 154, 162))
    sit_k = seg(t, 6.6, 7.2)
    if t < 2.0:
        bp = mix(walk_pose(t * 7, 0.7), P["hunched"], 0.4)
    elif t < 4.6:
        bp = P["hunched"]
    elif t < 6.6:
        bp = mix(P["hunched"], P["hand_head"], seg(t, 4.6, 4.9))
    else:
        bp = mix(P["hand_head"], P["sit_sad"], sit_k)
    if t >= 6.6:
        b.x = lerp(250, 390, sit_k)
        stand_hip = b.joints(P["hand_head"])["hip"][1]
        b.draw(c, bp, y_hip=lerp(stand_hip, 1238, sit_k), shadow=sit_k < 0.5)
    else:
        J = b.draw(c, bp)
        if t < 4.6:  # folder with CV
            c.rect(J["ha1"][0] - 6, J["ha1"][1] - 40, J["ha1"][0] + 30, J["ha1"][1] + 6, (230, 230, 225),
                   outline=(120, 120, 120), width=2)
    # hero behind his desk
    office_chair(c, 860, face=-1)
    h = Stick(800, GROUND, -1, 1.0, gloves=None, tie=TIE_RED)
    hp = DESK_SIT
    if 3.0 < t < 4.5:
        hp = DESK_LEAN
    if t > 5.0:
        hp = mix(DESK_SIT, pose(t=0, h=0, th1=88, sh1=0, th2=84, sh2=-2, ua1=80, la1=60, ua2=32, la2=96),
                 seg(t, 5.0, 5.3) * (1 - seg(t, 6.4, 6.7)))
    h.draw(c, hp, y_hip=1238, shadow=False)
    desk(c, 760, 400, col=(40, 36, 34))
    monitor(c, 905, glow=(255, 160, 80), text="NOVA")
    c.rect(620, 1166, 690, 1190, (230, 230, 225))
    bubble(c, "GOOD MORNING... I'M HERE FOR THE INTERVIEW.", 300, 760, (250, 900), t - 1.8, 2.6, maxw=18)
    bubble(c, "OH... IT'S YOU.", 780, 800, (800, 930), t - 3.0, 1.5)
    bubble(c, "PLEASE, HAVE A SEAT.", 760, 800, (800, 930), t - 5.0, 1.6, maxw=14)
    bubble(c, "SO... WHY SHOULD WE HIRE YOU?", 720, 790, (800, 930), t - 7.1, 2.3, maxw=16)


def ov_end(c, t):
    k1 = clamp((t - 0.2) / 0.5)
    k2 = clamp((t - 1.2) / 0.5)
    c.text(540, 880, "THEY SAID YOU'D", 54, (255, 255, 255, int(255 * k1)))
    c.text(540, 955, "NEVER MAKE IT.", 54, (255, 255, 255, int(255 * k1)))
    c.text(540, 1070, "PROVE THEM WRONG.", 46, (255, 170, 80, int(255 * k2)))


SCENES = [
    Scene("fired", 6.6, bg_office, d_fired, zoom=(1.0, 1.06), focus=(600, 1050), fade_in=0.0),
    Scene("street", 3.5, bg_street, d_street, zoom=(1.04, 1.0), focus=(540, 1100)),
    Scene("garage", 4.0, bg_garage, d_garage, zoom=(1.0, 1.07), focus=(540, 1150), overlay=ov_garage),
    Scene("packing", 4.0, bg_garage, d_packing, zoom=(1.0, 1.05), focus=(540, 1100), overlay=ov_packing),
    Scene("sale", 3.4, bg_garage, d_first_sale, zoom=(1.0, 1.08), focus=(560, 1050)),
    Scene("party", 3.8, bg_garage, d_party, zoom=(1.0, 1.04), focus=(540, 1050)),
    Scene("warehouse", 4.0, bg_warehouse, d_warehouse, zoom=(1.0, 1.06), focus=(540, 1050), overlay=ov_warehouse),
    Scene("tower", 3.6, bg_tower, d_tower, zoom=(1.0, 1.04), focus=(540, 1150), overlay=ov_tower),
    Scene("interview", 9.6, bg_tower, d_interview, zoom=(1.0, 1.06), focus=(520, 1060)),
    Scene("end", 3.3, bg_black, lambda c, t: None, zoom=(1.0, 1.0), overlay=ov_end, fade_out=0.8),
]
STARTS, _acc = {}, 0.0
for _s in SCENES:
    STARTS[_s.name] = _acc
    _acc += _s.dur
TOTAL = _acc
MUSIC = None


def make_audio(path, total):
    S = STARTS
    ev = [
        ("pop", S["fired"] + 0.5), ("pop", S["fired"] + 2.4), ("steps", S["fired"] + 5.4, {"dur": 1.2, "rate": 2.0}),
        ("rain", S["street"], {"dur": 3.5, "vel": 0.35}), ("steps", S["street"], {"dur": 3.4, "rate": 1.7}),
        ("rope", S["garage"] + 0.2, {"dur": 3.6, "rate": 9.0, "vel": 0.12}),
        ("whoosh", S["packing"]), ("rope", S["packing"], {"dur": 4.0, "rate": 2.8, "vel": 0.25}),
        ("bell", S["sale"] + 0.6, {"vel": 0.5}), ("pop", S["sale"] + 0.62, {"vel": 0.5}),
        ("door", S["party"] + 0.1), ("pop", S["party"] + 0.9), ("pop", S["party"] + 2.2),
        ("whoosh", S["warehouse"]), ("boom", S["warehouse"], {"vel": 0.6}),
        ("whoosh", S["tower"]),
        ("steps", S["interview"] + 0.2, {"dur": 1.8, "rate": 2.0}),
        ("pop", S["interview"] + 1.8), ("pop", S["interview"] + 3.0), ("pop", S["interview"] + 5.0),
        ("pop", S["interview"] + 7.1),
    ]
    if MUSIC:
        return music_mix(path, total, ev)
    sections = [
        (0.0, S["garage"], "sad"),
        (S["garage"], S["warehouse"], "build"),
        (S["warehouse"], S["interview"], "epic"),
        (S["interview"], total, "resolve"),
    ]
    return audio.make(path, total, sections, ev)


def music_mix(path, total, ev):
    """Use an external track as the music bed and lay the SFX on top."""
    import wave
    import numpy as np
    from story_split import load_wav
    buf = load_wav(MUSIC, total)
    buf = buf / (np.max(np.abs(buf)) + 1e-9) * 0.8
    sfx = np.zeros(len(buf))
    for e in ev:
        kw = dict(e[2]) if len(e) > 2 else {}
        audio.add(sfx, audio.SFX[e[0]](**kw), e[1], 0.45)
    out = buf + sfx[:, None]
    fo = int(1.5 * audio.SR)
    out[-fo:] *= np.linspace(1, 0, fo)[:, None]
    out = np.clip(out, -0.95, 0.95)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(audio.SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    return path


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    os.chdir(here)
    if "--music" in sys.argv:
        MUSIC = os.path.abspath(sys.argv[sys.argv.index("--music") + 1])
    build("story_startup", SCENES, make_audio, out_dir=os.path.join(here, "out_startup"),
          preview="--preview" in sys.argv)
