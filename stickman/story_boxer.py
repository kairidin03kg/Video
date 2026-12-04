"""Original story in the stickman-motivation genre:
"YOU'RE TOO WEAK FOR BOXING" -> discipline montage -> champion -> 10 years later the
mocker brings his own "weak" son to the hero's gym.

    python3 story_boxer.py            # full render -> out/video.mp4
    python3 story_boxer.py --preview  # contact sheet -> out/preview.jpg
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import audio
from engine import (GREY, GREY_LINE, HERO, POSES, W, Canvas, Scene, Stick, bench, bubble, caption,
                    ceiling_lamp, clamp, confetti, ease, ease_out, heavy_bag, impact, lerp, mix,
                    poster, room, run_pose, seg, sweat, walk_pose, wall_clock, window, glow_layer, build, composite)

P = POSES
GROUND = 1400
FLOOR_Y = 1300
RED = (205, 52, 52)
BLUE = (60, 110, 210)


def hero(x, face=1, **kw):
    d = dict(gloves=RED, headband=None)
    d.update(kw)
    return Stick(x, GROUND, face, 1.0, **d)


def rival(x, face=1, **kw):
    d = dict(body=GREY, line=GREY_LINE, cap=BLUE)
    d.update(kw)
    return Stick(x, GROUND, face, 1.0, **d)


def coach(x, face=1):
    return Stick(x, GROUND, face, 1.0, body=(130, 134, 144), line=(60, 62, 70), cap=(50, 52, 58), whistle=True)


# ================================================================ backgrounds
def bg_gym(base, s):
    c = Canvas(base, s)
    room(c, wall=(38, 42, 54), floor_y=FLOOR_Y, floor=(34, 36, 44))
    # beam the bag hangs from
    c.rect(0, 400, W, 420, (24, 26, 32))
    window(c, 90, 610, 220, 230, night=True)
    poster(c, 380, 620, 210, 150, "BOXING", "TRAIN HARD")
    wall_clock(c, 660, 560, hour=7.3)
    # gloves on hooks
    for i, col in enumerate([RED, BLUE, (40, 40, 40)]):
        c.line([(470 + i * 50, 830), (470 + i * 50, 860)], (90, 90, 90), 3)
        c.circle(470 + i * 50, 880, 20, col)
    # mat
    c.poly([(0, 1350), (W, 1350), (W, 1460), (0, 1460)], (40, 60, 110, 160))
    ceiling_lamp(base, s, 300, top=400, floor_y=FLOOR_Y, strength=34)
    ceiling_lamp(base, s, 790, top=400, floor_y=FLOOR_Y, strength=40)


def bg_locker(base, s):
    c = Canvas(base, s)
    room(c, wall=(34, 38, 48), floor_y=FLOOR_Y, floor=(30, 32, 38))
    for i in range(6):
        x = 60 + i * 120
        if 640 < x < 900:
            continue
        c.rect(x, 640, x + 110, FLOOR_Y, (58, 66, 82), outline=(30, 34, 42), width=4)
        for j in range(4):
            c.rect(x + 30, 680 + j * 12, x + 80, 686 + j * 12, (35, 40, 50))
        c.circle(x + 92, 960, 6, (160, 160, 170))
    ceiling_lamp(base, s, 540, top=400, floor_y=FLOOR_Y, strength=46, width=130, spread=260)


def bg_bedroom(base, s):
    c = Canvas(base, s)
    room(c, wall=(30, 34, 52), floor_y=FLOOR_Y, floor=(44, 36, 32))
    window(c, 640, 600, 300, 300, night=True)
    poster(c, 120, 620, 180, 230, "CHAMP", "ONE DAY")
    # bed
    c.rect(80, 1150, 600, 1230, (60, 70, 110), r=10)
    c.rect(80, 1230, 600, 1290, (50, 38, 30))
    c.rect(70, 1060, 100, 1300, (60, 44, 34))
    c.rect(100, 1120, 200, 1160, (220, 220, 230), r=14)
    # nightstand
    c.rect(640, 1180, 780, 1300, (70, 52, 40))
    c.rect(660, 1130, 760, 1180, (20, 20, 22), r=8)

    def moon(cc):
        cc.poly([(640, 600), (940, 600), (1000, FLOOR_Y + 60), (420, FLOOR_Y + 60)], (120, 150, 230, 40))

    composite(base, glow_layer(base.size, s, moon, 30))


def bg_street(base, s):
    c = Canvas(base, s)
    c.rect(0, 0, W, 1600, (0, 0, 0))
    for i in range(30):
        col = (int(lerp(10, 40, i / 29)), int(lerp(14, 48, i / 29)), int(lerp(30, 80, i / 29)))
        c.rect(0, 360 + i * 32, W, 360 + (i + 1) * 32, col)
    c.circle(820, 560, 40, (240, 240, 220))
    rnd = random.Random(2)
    for _ in range(40):
        c.circle(rnd.random() * W, 380 + rnd.random() * 400, 1.8, (220, 220, 255))
    x = 0
    while x < W:
        w = rnd.randint(90, 170)
        h = rnd.randint(200, 420)
        c.rect(x, 1180 - h, x + w, 1180, (22, 26, 38))
        for wy in range(int(1180 - h + 20), 1160, 40):
            for wx in range(int(x + 14), int(x + w - 20), 34):
                if rnd.random() < 0.3:
                    c.rect(wx, wy, wx + 14, wy + 20, (255, 210, 120, 160))
        x += w + rnd.randint(4, 20)
    c.rect(0, 1180, W, 1600, (28, 30, 36))
    c.rect(0, 1180, W, 1196, (60, 62, 70))


def bg_garage(base, s):
    c = Canvas(base, s)
    room(c, wall=(44, 42, 46), floor_y=FLOOR_Y, floor=(40, 38, 40))
    # garage door slats
    for i in range(9):
        c.rect(80, 600 + i * 50, 560, 646 + i * 50, (64, 62, 66), outline=(36, 34, 38), width=3)
    # calendar frame
    c.rect(700, 600, 960, 860, (240, 240, 240), outline=(80, 80, 80), width=4, r=6)
    c.rect(700, 600, 960, 660, (200, 50, 50), r=6)
    c.text(830, 630, "CALENDAR", 26, (255, 255, 255))
    ceiling_lamp(base, s, 470, top=400, floor_y=FLOOR_Y, strength=44, width=130, spread=300,
                 color=(255, 230, 180))


def bg_home_bag(base, s):
    c = Canvas(base, s)
    room(c, wall=(36, 36, 48), floor_y=FLOOR_Y, floor=(46, 38, 34))
    c.rect(0, 400, W, 420, (24, 24, 30))
    window(c, 420, 620, 200, 220, night=True)
    wall_clock(c, 560, 540, hour=11.5)
    # door frame (left)
    c.rect(60, 760, 300, FLOOR_Y, (20, 18, 22))
    c.rect(50, 750, 310, 770, (70, 56, 44))
    c.rect(50, 750, 70, FLOOR_Y, (70, 56, 44))
    c.rect(290, 750, 310, FLOOR_Y, (70, 56, 44))
    ceiling_lamp(base, s, 760, top=400, floor_y=FLOOR_Y, strength=44)


def bg_arena(base, s):
    c = Canvas(base, s)
    c.rect(0, 0, W, 1600, (0, 0, 0))
    c.rect(0, 360, W, 1300, (14, 16, 24))
    # banners
    c.rect(330, 720, 750, 800, (120, 24, 24), outline=(220, 180, 70), width=4)
    c.text(540, 760, "CHAMPIONSHIP", 40, (255, 225, 120))
    # ring apron
    c.poly([(40, 1290), (1040, 1290), (1080, 1480), (0, 1480)], (52, 70, 110))
    c.poly([(0, 1480), (1080, 1480), (1080, 1540), (0, 1540)], (30, 40, 66))
    # back posts and ropes
    for x in (60, 1020):
        c.rect(x - 12, 960, x + 12, 1300, (200, 200, 210))
    for i, col in enumerate([(220, 60, 60), (240, 240, 240), (60, 100, 220)]):
        c.line([(60, 990 + i * 60), (1020, 990 + i * 60)], col, 7, False)
    for x in (300, 780):
        def spot(cc, x=x):
            cc.poly([(x - 30, 380), (x + 30, 380), (x + 340, 1330), (x - 340, 1330)], (255, 250, 230, 50))
            cc.ellipse(x, 1360, 300, 70, (255, 250, 230, 60))
        composite(base, glow_layer(base.size, s, spot, 30))


def bg_club(base, s):
    c = Canvas(base, s)
    room(c, wall=(46, 44, 50), floor_y=FLOOR_Y, floor=(58, 46, 38))
    c.rect(330, 590, 1000, 700, (24, 24, 28), outline=(200, 160, 60), width=4, r=8)
    c.text(665, 632, "IRON WILL", 46, (255, 210, 100))
    c.text(665, 676, "B O X I N G   C L U B", 22, (220, 220, 220))
    # door
    c.rect(50, 760, 250, FLOOR_Y, (26, 22, 22))
    c.rect(40, 750, 260, 770, (90, 70, 50))
    c.rect(40, 750, 58, FLOOR_Y, (90, 70, 50))
    c.rect(242, 750, 260, FLOOR_Y, (90, 70, 50))
    # framed photo + trophy shelf
    c.rect(420, 760, 600, 900, (230, 220, 200), outline=(120, 90, 40), width=6)
    c.rect(436, 776, 584, 884, (60, 60, 70))
    c.text(510, 830, "CHAMP", 26, (255, 210, 100))
    c.rect(700, 880, 980, 896, (90, 70, 50))
    for i, hgt in enumerate([70, 100, 80]):
        x = 740 + i * 90
        c.rect(x - 14, 880 - hgt, x + 14, 880 - 20, (230, 180, 60))
        c.rect(x - 24, 860, x + 24, 880, (150, 110, 40))
    ceiling_lamp(base, s, 420, top=400, floor_y=FLOOR_Y, strength=40, color=(255, 236, 200))
    ceiling_lamp(base, s, 820, top=400, floor_y=FLOOR_Y, strength=40, color=(255, 236, 200))


def bg_black(base, s):
    Canvas(base, s).rect(0, 0, W, 1920, (0, 0, 0))


# ================================================================ per-frame drawing
def breathe(t, k=1.5):
    return math.sin(t * 2 * math.pi * 0.5) * k


def d_hook(c, t):
    # bag: hit at 0.5s, swings out, swings back into hero at ~1.05s
    hit = 0.5
    if t < hit:
        ang = math.sin(t * 3) * 1.5
    else:
        tt = t - hit
        ang = 14 * math.sin(tt * 4.2) * math.exp(-tt * 0.9)
    bag_mid = heavy_bag(c, 830, 420, ang, length=330)
    co = coach(170)
    co.draw(c, mix(P["stand"], P["point"], seg(t, 3.2, 3.5)) if t < 6.3 else P["point"])
    # rival laughing (shoulders shaking)
    lp = mix(P["stand"], P["hunched"], 0.3) if 1.5 < t < 3.4 else P["idle_arms"]
    lp = dict(lp)
    if 1.5 < t < 3.4:
        lp["t"] += math.sin(t * 30) * 4
        lp["h"] = -18 + math.sin(t * 30) * 6
    rival(370, gloves=BLUE).draw(c, lp)
    # hero
    h = hero(640)
    if t < 0.32:
        p = P["guard"]
    elif t < 0.5:
        p = mix(P["guard"], P["punch"], seg(t, 0.32, 0.45))
    elif t < 0.95:
        p = mix(P["punch"], P["guard"], seg(t, 0.5, 0.8))
    elif t < 1.25:
        p = mix(P["guard"], P["hurt"], seg(t, 0.95, 1.15))
    elif t < 1.6:
        p = mix(P["hurt"], P["lying"], seg(t, 1.25, 1.55))
    elif t < 4.6:
        p = P["lying"]
    else:
        sit_floor = dict(P["sit_sad"]); sit_floor.update(sh1=86, sh2=82, t=14, h=40)
        p = mix(P["lying"], sit_floor, seg(t, 4.6, 5.3))
    h.x = 640 - 130 * seg(t, 0.95, 1.55)
    h.draw(c, p)
    if 1.0 < t < 1.3:
        impact(c, 700, 1060, (t - 1.0) / 0.3)
    if 1.55 < t < 1.9:
        c.ellipse(560, GROUND + 4, 160 * ease_out((t - 1.55) / 0.3), 16, (200, 200, 210, int(120 * (1 - (t - 1.55) / 0.35))))
    bubble(c, "HAHA! LOOK AT HIM!", 380, 790, (370, 900), t - 1.5, 1.9)
    bubble(c, "YOU'RE TOO WEAK. BOXING ISN'T FOR YOU.", 330, 760, (190, 880), t - 3.45, 3.0, maxw=20)


def d_alone(c, t):
    bench(c, 540, 1250, 360)
    c.circle(760, 1380, 22, RED); c.circle(800, 1388, 22, RED)
    st = Stick(540, 1250, 1, 1.0, gloves=None)
    p = dict(P["sit_head_hands"]); p["t"] += breathe(t, 1.2)
    st.draw(c, p, y_hip=1236, shadow=False)
    c.ellipse(540, GROUND + 6, 150, 14, (0, 0, 0, 90))


def ov_alone(c, t):
    pass


def d_alarm(c, t):
    blink = (t * 4) % 1 < 0.55 if t < 1.4 else True
    c.text(710, 1156, "5:00", 40, (255, 60, 60) if blink else (90, 20, 20))
    if t < 1.4 and blink:
        for r in (40, 60):
            c.circle(710, 1155, r, (0, 0, 0, 0), (255, 80, 80, 90), 3)
    k = seg(t, 0.7, 1.4)
    st = Stick(lerp(260, 420, k), lerp(1172, GROUND, k), 1, 1.0, gloves=None,
               headband=RED if t > 1.75 else None)
    p = mix(P["lying"], P["stand"], k)
    if t > 1.6:
        p = mix(P["stand"], P["fist_up"], seg(t, 1.6, 1.95))
    if k == 0:
        st.ground = 1172
    st.draw(c, p, shadow=k > 0.5)
    if t < 0.7:  # blanket
        c.rect(290, 1112, 590, 1158, (80, 92, 140), r=14)


def ov_alarm(c, t):
    caption(c, "5:00 AM", 455, t, 2.6, 30)


def d_run(c, t):
    speed = 520
    # near street lamps scrolling
    for i in range(4):
        x = (i * 380 - t * speed) % (4 * 380) - 200
        for r, a in ((240, 22), (170, 26), (100, 30)):
            c.poly([(x - 24, 700), (x + 24, 700), (x + r, 1420), (x - r, 1420)], (255, 220, 150, a))
        c.rect(x - 6, 700, x + 6, 1420, (60, 62, 70))
        c.rect(x - 40, 690, x + 6, 706, (60, 62, 70))
        c.ellipse(x - 30, 712, 22, 9, (255, 230, 170))
    # sidewalk lines
    for i in range(8):
        x = (i * 180 - t * speed * 1.1) % (8 * 180) - 90
        c.rect(x, 1440, x + 90, 1448, (70, 72, 80))
    ph = t * 2 * math.pi * 2.2
    st = Stick(470, GROUND, 1, 1.0, gloves=None, headband=RED)
    J = st.draw(c, run_pose(ph), airborne=10 * abs(math.sin(ph)))
    sweat(c, J["head"][0] - 30, J["head"][1], t, 3, 4)
    # breath puffs
    k = (t * 1.1) % 1
    c.circle(J["head"][0] + 50 + 40 * k, J["head"][1] + 10, 10 + 16 * k, (220, 220, 240, int(90 * (1 - k))))


def ov_run(c, t):
    caption(c, "EVERY SINGLE DAY", 455, t, 3.6, 30)


def d_rope(c, t, dur=3.2):
    day = int(1 + 364 * ease(clamp(t / (dur - 0.4))))
    c.text(830, 760, f"DAY {day}", 56, (30, 30, 30))
    ph = t * 2 * math.pi * 2.6
    air = 46 * abs(math.sin(ph / 2 + 0.6))
    st = Stick(460, GROUND, 1, 1.0, gloves=None, headband=RED)
    J = st.draw(c, P["rope"], airborne=air)
    a, b = J["ha1"], J["ha2"]
    midx = (a[0] + b[0]) / 2
    R = 300
    cy = a[1] + R * math.cos(ph / 2 * 2) * 1.0
    pts = []
    for i in range(21):
        u = i / 20
        x = (1 - u) ** 2 * b[0] + 2 * (1 - u) * u * midx + u * u * a[0]
        y = (1 - u) ** 2 * b[1] + 2 * (1 - u) * u * cy + u * u * a[1]
        pts.append((x, y))
    c.line(pts, (40, 40, 44), 5)
    sweat(c, J["head"][0], J["head"][1] - 20, t, 4, 2)


def ov_rope(c, t):
    caption(c, "NO DAYS OFF", 455, t, 3.2, 30)


def d_party(c, t):
    # door opening
    k = seg(t, 0.1, 0.5)
    dw = 240 * math.cos(k * 1.3)
    c.rect(60, 760, 60 + dw, 1300, (98, 74, 56), outline=(60, 44, 34), width=4)
    if dw > 40:
        c.circle(60 + dw - 26, 1040, 8, (200, 180, 90))
    # friends + balloons
    for i, (x0, x1, col) in enumerate([(110, 230, (240, 90, 120)), (40, 120, (90, 190, 240))]):
        x = lerp(x0 - 120, x1, seg(t, 0.35 + i * 0.15, 1.1 + i * 0.15))
        moving = 0.35 + i * 0.15 < t < 1.1 + i * 0.15
        f = Stick(x, GROUND, 1, 0.96, body=GREY, line=GREY_LINE, hair=(70, 70, 76) if i else None,
                  cap=(220, 70, 160) if i == 0 else None)
        if moving:
            p = walk_pose(t * 9)
        elif t > 2.7:
            p = P["shrug"]
        else:
            p = P["wave"] if i == 0 else P["idle_arms"]
        J = f.draw(c, p)
        hx, hy = J["ha1"] if i == 1 else J["ha2"]
        for j in range(2):
            bxp = hx + (j - 0.5) * 50 + math.sin(t * 2 + j) * 8
            byp = hy - 300 - j * 40
            c.line([(hx, hy), (bxp, byp + 40)], (200, 200, 200), 2, False)
            c.ellipse(bxp, byp, 34, 42, col if j == 0 else (255, 210, 90))
    # bag + hero punching
    rate = 2.6
    cyc = (t * rate) % 1
    working = t < 2.2 or t > 3.9
    ang = (6 * math.sin(t * rate * 2 * math.pi - 1.2)) if working else 2 * math.sin(t * 3)
    heavy_bag(c, 830, 420, ang, length=330)
    h = hero(660, headband=RED)
    if working:
        punch = P["punch"] if int(t * rate) % 2 == 0 else P["punch2"]
        p = mix(P["guard"], punch, math.sin(cyc * math.pi) ** 2)
    else:
        p = mix(P["guard"], P["stand"], seg(t, 2.2, 2.5))
    h.draw(c, p)
    bubble(c, "BRO, PARTY TONIGHT! COME ON!", 330, 720, (200, 900), t - 0.9, 1.5, maxw=18)
    bubble(c, "NOT TODAY. I HAVE WORK TO DO.", 660, 740, (660, 900), t - 2.4, 1.6, maxw=16)


def d_growth(c, t):
    rate = 3.0
    cyc = (t * rate) % 1
    ang = 24 * math.sin(t * rate * math.pi - 0.6)
    heavy_bag(c, 830, 420, ang, length=330)
    coach(170).draw(c, mix(P["stand"], P["hand_head"], seg(t, 0.8, 1.2)))
    rival(370, gloves=BLUE).draw(c, mix(P["idle_arms"], P["shrug"], seg(t, 1.4, 1.8)))
    h = hero(640, headband=RED)
    punch = P["punch"] if int(t * rate) % 2 == 0 else P["punch2"]
    J = h.draw(c, mix(P["guard"], punch, math.sin(cyc * math.pi) ** 2))
    if math.sin(cyc * math.pi) ** 2 > 0.9:
        impact(c, 760, 1040, 0.35)
    sweat(c, J["head"][0], J["head"][1] - 10, t, 4, 9)
    bubble(c, "...IS THAT THE SAME KID?", 260, 780, (180, 890), t - 1.2, 2.6, maxw=14)


def ov_growth(c, t):
    caption(c, "1 YEAR LATER", 455, t, 4.0, 30)


def crowd(c, t, cheer=0.0, seed=5):
    rnd = random.Random(seed)
    for row, (y, r, col) in enumerate([(1500, 34, (16, 18, 24)), (1560, 40, (10, 12, 16))]):
        for i in range(14):
            x = i * 82 + (row * 40) + rnd.random() * 20
            bob = abs(math.sin(t * 9 + i * 1.7)) * 26 * cheer
            c.circle(x, y - bob, r, col)
            c.rect(x - r * 1.2, y - bob + r * 0.7, x + r * 1.2, y + 200, col, r=20)
            if cheer > 0.5 and i % 3 == 0:
                c.line([(x - 20, y - bob + 30), (x - 40, y - bob - 60)], col, 16)


def front_ropes(c):
    for x in (60, 1020):
        c.rect(x - 14, 1100, x + 14, 1500, (220, 220, 230))
    for i, col in enumerate([(220, 60, 60), (240, 240, 240), (60, 100, 220)]):
        c.line([(60, 1150 + i * 70), (1020, 1150 + i * 70)], col, 9, False)


def d_fight(c, t):
    bob = math.sin(t * 6) * 4
    h = hero(430, headband=RED, shorts=RED)
    r = rival(690, -1, gloves=BLUE, cap=None, shorts=BLUE, headband=BLUE)
    # rival attacks twice, hero dodges, then hero counters
    if t < 0.8:
        rp, hp = P["guard"], P["guard"]
    elif t < 1.2:
        k = math.sin(seg(t, 0.8, 1.15) * math.pi)
        rp = mix(P["guard"], P["punch"], k); hp = mix(P["guard"], P["dodge"], k)
    elif t < 1.4:
        rp, hp = P["guard"], P["guard"]
    elif t < 1.8:
        k = math.sin(seg(t, 1.4, 1.75) * math.pi)
        rp = mix(P["guard"], P["punch2"], k); hp = mix(P["guard"], P["dodge"], k)
    elif t < 2.15:
        rp = P["guard"]; hp = mix(P["guard"], P["punch"], seg(t, 1.95, 2.12))
    else:
        hp = mix(P["punch"], P["guard"], seg(t, 2.3, 2.6))
        if t > 3.1:
            hp = mix(P["guard"], P["fist_up"], seg(t, 3.1, 3.4))
        rp = mix(P["hurt"], P["lying"], seg(t, 2.35, 2.8)) if t > 2.35 else mix(P["guard"], P["hurt"], seg(t, 2.12, 2.3))
        r.x = 690 + 120 * seg(t, 2.12, 2.8)
    h.draw(c, hp, airborne=0 if t > 2.1 else max(0, bob))
    r.draw(c, rp)
    if 2.1 < t < 2.5:
        impact(c, 640, 1000, (t - 2.1) / 0.4, (255, 255, 255))
        if t < 2.2:
            c.rect(0, 0, W, 1920, (255, 255, 255, int(120 * (1 - (t - 2.1) / 0.1))))
    front_ropes(c)
    crowd(c, t, cheer=seg(t, 2.3, 2.8))


def ov_fight(c, t):
    caption(c, "THE FINAL", 455, t, 2.0, 30, (255, 220, 120))


def d_win(c, t):
    ref = Stick(590, GROUND, -1, 1.0, body=(70, 72, 80), line=(30, 30, 34), glasses=True)
    raise_k = seg(t, 0.2, 0.6)
    ref.draw(c, mix(P["stand"], P["fist_up"], raise_k))
    h = hero(450, headband=RED, shorts=RED, medal=t > 1.2)
    J = h.draw(c, mix(P["stand"], P["belt"] if t > 1.6 else P["fist_up"], raise_k))
    # belt
    if t > 1.6:
        k = ease_out((t - 1.6) / 0.3)
        hx = (J["ha1"][0] + J["ha2"][0]) / 2
        hy = min(J["ha1"][1], J["ha2"][1]) + 20
        c.rect(hx - 130 * k, hy - 16, hx + 130 * k, hy + 16, (180, 130, 30), r=8)
        c.ellipse(hx, hy, 44 * k, 40, (255, 210, 80), (140, 100, 20), 4)
    confetti(c, t)
    front_ropes(c)
    crowd(c, t, cheer=1.0)


def ov_win(c, t):
    k = ease_out((t - 0.4) / 0.4)
    if k > 0:
        c.text(540, 445, "CHAMPION", 64 * (0.8 + 0.2 * k), (255, 214, 90, int(255 * clamp(k))),
               stroke=3, stroke_fill=(90, 50, 0))


def d_club(c, t):
    # door swings open at 0.3s
    k = seg(t, 0.2, 0.6) * (1 - seg(t, 2.6, 3.0))
    dw = 200 * math.cos(k * 1.3)
    c.rect(50, 760, 50 + dw, 1300, (110, 84, 60), outline=(70, 52, 38), width=4)
    # rival, older: walks in hunched with his kid
    rx = lerp(-80, 330, seg(t, 0.4, 2.2))
    moving = 0.4 < t < 2.2
    r = Stick(rx, GROUND, 1, 1.0, body=(140, 144, 152), line=GREY_LINE, cap=BLUE, mustache=True)
    rp = mix(walk_pose(t * 8, 0.7), P["hunched"], 0.5) if moving else P["hunched"]
    if 5.2 < t < 7.4:
        rp = mix(P["hunched"], P["hand_head"], seg(t, 5.2, 5.5) * (1 - seg(t, 7.0, 7.4)))
    kx = lerp(-200, 190, seg(t, 0.6, 2.5))
    kid = Stick(kx, GROUND, 1, 0.62, body=(170, 174, 182), line=GREY_LINE, hair=(80, 80, 86))
    kmove = 0.6 < t < 2.5
    kid.draw(c, walk_pose(t * 10) if kmove else (P["sad_stand"] if t < 7.6 else mix(P["sad_stand"], P["fist_up"], seg(t, 8.6, 8.9))))
    r.draw(c, rp)
    # hero coach walks over at 5.6s
    hx = lerp(800, 330 + 170, seg(t, 7.3, 8.3))
    hmove = 7.3 < t < 8.3
    h = Stick(hx, GROUND, -1, 1.0, headband=RED, whistle=True, gloves=None)
    if hmove:
        hp = walk_pose(t * 8)
    elif t > 8.3:
        hp = mix(P["stand"], P["hand_shoulder"], seg(t, 8.3, 8.6))
        hp = dict(hp); hp["ua1"] = lerp(-6, 40, seg(t, 8.3, 8.6)); hp["la1"] = lerp(-4, 60, seg(t, 8.3, 8.6))
    else:
        hp = P["hands_hips"] if t < 3.0 else P["idle_arms"]
    h.draw(c, hp)
    bubble(c, "EXCUSE ME... COACH?", 330, 800, (330, 920), t - 2.3, 1.6)
    bubble(c, "OH... IT'S YOU.", 760, 800, (790, 920), t - 3.9, 1.3)
    bubble(c, "MY SON WANTS TO BOX... BUT THEY SAY HE'S TOO WEAK.", 380, 770, (330, 920), t - 5.2, 2.2, maxw=18)
    bubble(c, "SO WAS I. WE START TOMORROW.", 600, 790, (hx, 920), t - 8.4, 1.75, maxw=16)


def ov_club(c, t):
    caption(c, "10 YEARS LATER", 455, t, 2.2, 30)


def d_end(c, t):
    pass


def ov_end(c, t):
    k1 = clamp((t - 0.2) / 0.5)
    k2 = clamp((t - 1.1) / 0.5)
    c.text(540, 900, "NEVER LET ANYONE", 54, (255, 255, 255, int(255 * k1)))
    c.text(540, 980, "DECIDE WHO YOU'LL BECOME.", 54, (255, 255, 255, int(255 * k1)))
    c.text(540, 1090, "STAY DISCIPLINED.", 40, (255, 210, 90, int(255 * k2)))


SCENES = [
    Scene("hook", 6.6, bg_gym, d_hook, zoom=(1.0, 1.06), focus=(420, 1050), fade_in=0.0),
    Scene("alone", 3.4, bg_locker, d_alone, zoom=(1.08, 1.0), focus=(540, 1100)),
    Scene("alarm", 2.6, bg_bedroom, d_alarm, zoom=(1.0, 1.05), focus=(500, 1150), overlay=ov_alarm),
    Scene("run", 3.6, bg_street, d_run, zoom=(1.03, 1.03), focus=(500, 1100), overlay=ov_run),
    Scene("rope", 3.2, bg_garage, d_rope, zoom=(1.0, 1.04), focus=(560, 1050), overlay=ov_rope),
    Scene("party", 4.2, bg_home_bag, d_party, zoom=(1.0, 1.04), focus=(480, 1050)),
    Scene("growth", 4.0, bg_gym, d_growth, zoom=(1.0, 1.07), focus=(560, 1050), overlay=ov_growth),
    Scene("fight", 5.2, bg_arena, d_fight, zoom=(1.0, 1.1), focus=(560, 1080), overlay=ov_fight),
    Scene("win", 4.0, bg_arena, d_win, zoom=(1.02, 1.1), focus=(500, 1050), overlay=ov_win),
    Scene("club", 9.8, bg_club, d_club, zoom=(1.0, 1.06), focus=(480, 1060), overlay=ov_club),
    Scene("end", 3.2, bg_black, d_end, zoom=(1.0, 1.0), overlay=ov_end, fade_out=0.6),
]

STARTS = {}
_acc = 0.0
for _s in SCENES:
    STARTS[_s.name] = _acc
    _acc += _s.dur
TOTAL = _acc


def make_audio(path, total):
    S = STARTS
    sections = [
        (0.0, S["alarm"], "sad"),
        (S["alarm"], S["fight"] + 2.1, "build"),
        (S["fight"] + 2.1, S["club"], "epic"),
        (S["club"], total, "resolve"),
    ]
    ev = [
        ("whoosh", S["hook"] + 0.3), ("punch", S["hook"] + 0.48, {"vel": 0.7}),
        ("punch", S["hook"] + 1.05, {"vel": 1.0}), ("thud", S["hook"] + 1.55),
        ("pop", S["hook"] + 1.5), ("pop", S["hook"] + 3.45),
        ("rain", S["alone"], {"dur": 3.4}),
        ("alarm", S["alarm"] + 0.0, {"dur": 1.4}), ("whoosh", S["alarm"] + 0.8),
        ("steps", S["run"], {"dur": 3.6, "rate": 4.4}),
        ("rope", S["rope"], {"dur": 3.2, "rate": 2.6}),
        ("door", S["party"] + 0.1), ("pop", S["party"] + 0.9), ("pop", S["party"] + 2.4),
        ("pop", S["growth"] + 1.2),
        ("whoosh", S["fight"] + 0.85), ("whoosh", S["fight"] + 1.45),
        ("punch", S["fight"] + 2.1, {"vel": 1.4}), ("boom", S["fight"] + 2.1, {"vel": 0.8}),
        ("thud", S["fight"] + 2.75), ("bell", S["fight"] + 3.0),
        ("crowd", S["fight"] + 2.3, {"dur": 6.8, "vel": 0.6}),
        ("door", S["club"] + 0.2), ("steps", S["club"] + 0.4, {"dur": 1.8, "rate": 2.2}),
        ("pop", S["club"] + 2.3), ("pop", S["club"] + 3.9), ("pop", S["club"] + 5.2), ("pop", S["club"] + 8.4),
        ("steps", S["club"] + 7.3, {"dur": 1.0, "rate": 2.0}),
    ]
    # punches during montage
    for i in range(int(4.2 * 2.6)):
        tt = i / 2.6 + 0.19
        if tt < 2.2 or tt > 3.9:
            ev.append(("punch", S["party"] + tt, {"vel": 0.45}))
    for i in range(int(4.0 * 3.0)):
        ev.append(("punch", S["growth"] + i / 3.0 + 0.16, {"vel": 0.6}))
    return audio.make(path, total, sections, ev)


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    os.chdir(here)
    build("story_boxer", SCENES, make_audio, out_dir=os.path.join(here, "out"),
          preview="--preview" in sys.argv)
