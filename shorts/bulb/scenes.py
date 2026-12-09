"""Shots for 'Why Ships Wear a Ball on Their Nose' (bulbous bow)."""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'tools'))
from engine import *

WORDS = words_from(os.path.join(HERE, 'words.json'), os.path.join(HERE, 'script.txt'))
END = WORDS[-1]['e'] + 0.12

def T(i):  # start time of script word i
    return WORDS[i]['s']

# ----------------------------------------------------------------------------- shared set pieces
SKY_DAY = [(0, (70, 130, 220)), (0.55, (135, 190, 245)), (1, (215, 235, 250))]
SEA_DAY = [(0, (40, 120, 175)), (1, (10, 45, 100))]


def sky(cv, y1, stops=SKY_DAY, seed=1, ncl=6):
    g = vgrad(PW * SS, int(y1 * SS), stops)
    cv.im.paste(g, (0, 0))
    clouds(cv, np.random.default_rng(seed), 80, y1 * 0.7, ncl)


def sea_band(cv, y0, y1, stops=SEA_DAY, seed=2, glint=(255, 255, 255)):
    h = int((y1 - y0) * SS)
    g = vgrad(PW * SS, h, stops)
    g = add_noise(g, 9, 60, seed, stretch=(6, 0.6))
    cv.im.paste(g, (0, int(y0 * SS)))
    rng = np.random.default_rng(seed)
    for _ in range(220):
        y = rng.uniform(y0, y1)
        x = rng.uniform(0, PW)
        L = rng.uniform(20, 90) * (0.4 + (y - y0) / (y1 - y0))
        cv.line([(x, y), (x + L, y)], fill=tuple(int(c * 0.85) for c in glint) if rng.random() < 0.5 else (120, 180, 220), w=rng.uniform(1.5, 4))


def hull(cv, xs, xb, deck, wl, keel, bulb=True, shade_light=True, containers=True, seed=4):
    """Side view of a cargo ship heading right. xs stern x, xb bow x at deck."""
    m = Image.new('L', cv.im.size, 0)
    md = ImageDraw.Draw(m)
    pts = [(xs, deck - 30), (xb, deck - 60), (xb - 30, deck + (wl - deck) * 0.5), (xb - 80, wl + 40),
           (xb - 120, keel - 40), (xb - 200, keel), (xs + 120, keel), (xs + 30, wl + 60), (xs, wl - 40)]
    md.polygon([(x * SS, y * SS) for x, y in pts], fill=255)
    if bulb:
        bx, by, br = xb - 70, keel - 105, 105
        md.ellipse([(bx - br * 1.25) * SS, (by - br) * SS, (bx + br * 1.05) * SS, (by + br) * SS], fill=255)
        md.rectangle([(bx - 260) * SS, (by - br) * SS, bx * SS, (by + br) * SS], fill=255)
    paint = Image.new('RGB', cv.im.size)
    top = vgrad(cv.im.width, int(wl * SS), [(0, (40, 50, 72)), (1, (22, 28, 44))])
    bot = vgrad(cv.im.width, cv.im.height - int(wl * SS), [(0, (178, 58, 48)), (0.4, (140, 40, 36)), (1, (80, 22, 22))])
    paint.paste(top, (0, 0)); paint.paste(bot, (0, int(wl * SS)))
    paint = add_noise(paint, 6, 25, seed)
    cv.im.paste(paint, (0, 0), m)
    # outline + plating lines
    edge = m.filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(9))
    cv.im.paste(INK, (0, 0), edge)
    for k in range(1, 6):
        y = deck + (keel - deck) * k / 6
        cv.d.line(cv.s(xs + 40, y, xb - 120, y), fill=(0, 0, 0), width=2 * SS)
    for x in np.arange(xs + 160, xb - 140, 160):
        cv.d.line(cv.s(x, deck + 10, x, keel - 30), fill=(10, 10, 16), width=2 * SS)
    # anchor & name
    cv.ellipse(xb - 130, deck + 90, 26, 26, (30, 30, 40), outline=INK, w=4)
    cv.text(xb - 420, deck + 70, 'MARINA BLUE', 46, (235, 235, 235))
    # bulb highlight
    if bulb:
        hl = shade_ball(br * 0.98, (160, 52, 44))
        cv.paste(hl, bx - br * 0.98 + 10, by - br * 0.98)
        cv.ellipse(bx + 10, by, br * 0.98, br * 0.98, None, w=6)
    if containers:
        rng = np.random.default_rng(seed)
        cols = [(214, 70, 52), (45, 120, 190), (240, 170, 40), (60, 150, 90), (200, 200, 205), (120, 70, 160)]
        x = xs + 380
        while x < xb - 330:
            hgt = rng.integers(3, 6)
            for j in range(hgt):
                c = cols[rng.integers(0, len(cols))]
                y1 = deck - 30 - j * 70
                cv.rect(x, y1 - 68, x + 150, y1, c, INK, 4)
                for k in range(1, 7):
                    cv.d.line(cv.s(x + k * 21, y1 - 62, x + k * 21, y1 - 6), fill=tuple(int(v * 0.75) for v in c), width=3 * SS)
            x += 156
        # bridge
        bx0 = xs + 60
        cv.rect(bx0, deck - 470, bx0 + 260, deck - 30, (238, 236, 230), INK, 5)
        for r_ in range(5):
            for c_ in range(3):
                cv.rect(bx0 + 30 + c_ * 75, deck - 440 + r_ * 80, bx0 + 80 + c_ * 75, deck - 395 + r_ * 80, (60, 90, 130), INK, 3)
        cv.rect(bx0 - 30, deck - 520, bx0 + 300, deck - 470, (230, 228, 220), INK, 5)
        cv.rect(bx0 + 150, deck - 640, bx0 + 230, deck - 520, (200, 60, 50), INK, 5)


def water_tint(bg, surf, y_bot, color=(20, 90, 150), alpha=0.6, foam=True, x0=0, x1=None):
    """Translucent water below a surface curve surf(x)->y (plate 1x)."""
    x1 = PW if x1 is None else x1
    xs = np.arange(x0, x1 + 6, 6)
    ys = [surf(x) for x in xs]
    m = Image.new('L', bg.size, 0)
    d = ImageDraw.Draw(m)
    d.polygon(list(zip(xs, ys)) + [(x1, y_bot), (x0, y_bot)], fill=int(alpha * 255))
    col = vgrad(bg.width, bg.height, [(0, tuple(min(255, c + 60) for c in color)), (0.6, color), (1, tuple(c // 3 for c in color))])
    bg.paste(col, (0, 0), m)
    if foam:
        d2 = ImageDraw.Draw(bg)
        d2.line(list(zip(xs, ys)), fill=(240, 250, 255), width=7, joint='curve')
        d2.line([(x, y + 12) for x, y in zip(xs, ys)], fill=(140, 200, 235), width=3)
    return bg


def chars_plate(specs):
    cv = Canvas('RGBA')
    for s in specs:
        character(cv, **s)
    return cv.done()


def ground_shadow(cv, x, y, w):
    sh = Image.new('RGBA', (int(w * 2.4 * SS), int(w * 0.5 * SS)), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([0, 0, sh.width, sh.height], fill=(0, 0, 0, 90))
    sh = sh.filter(ImageFilter.GaussianBlur(10 * SS))
    cv.paste(sh, x - w * 1.2, y - w * 0.25)


# =============================================================================== shot builders
def b_ship_wide():
    cv = Canvas()
    sky(cv, 1400, seed=11, ncl=7)
    sea_band(cv, 1400, PH, [(0, (60, 140, 190)), (1, (8, 40, 90))])
    hull(cv, -260, 1320, 1150, 1480, 2010, bulb=True)
    bg = cv.done()
    bg = soft_glow(bg, 1200, 300, 700, (255, 240, 200), 0.35)
    return vignette(bg, 0.3), None


def a_ship_wide(bg, fg, t):
    surf = lambda x: 1480 + 10 * math.sin(x / 70 - t * 3) + 6 * math.sin(x / 31 + t * 2)
    water_tint(bg, surf, PH, (30, 130, 170), 0.42)
    d = ImageDraw.Draw(bg)
    rng = np.random.default_rng(1)
    for k in range(18):   # bubbles drifting past the bulb
        x = (rng.uniform(0, PW) - t * 160 * rng.uniform(0.6, 1.4)) % PW
        y = rng.uniform(1600, 2300) - (t * 40) % 80
        r = rng.uniform(4, 11)
        d.ellipse([x - r, y - r, x + r, y + r], outline=(200, 235, 255), width=3)
    return bg, fg


def b_deck(expr='puzzled', pose='lean'):
  def build():
      cv = Canvas()
      sky(cv, 1200, seed=21)
      sea_band(cv, 1200, PH)
      bg = soft_glow(cv.done(), 300, 250, 600, (255, 245, 210), 0.4)
      f = Canvas('RGBA')
      ch = character(f, 760, 2000, 900, 'captain', expr, look=0.6, pose=pose)
      # deck + railing in front of the figure
      f.rect(-10, 1880, PW + 10, PH + 10, (190, 150, 105), INK, 6)
      for k in range(0, PW, 90):
          f.d.line(f.s(k, 1880, k - 140, PH), fill=(150, 112, 76), width=4 * SS)
      for x in range(40, PW, 210):
          f.rect(x, 1700, x + 30, 1890, (235, 235, 235), INK, 5)
      f.rect(-10, 1680, PW + 10, 1730, (245, 245, 245), INK, 6)
      f.rect(-10, 1790, PW + 10, 1815, (230, 230, 230), INK, 5)
      # life ring
      f.ellipse(240, 1760, 120, 120, (230, 80, 50), w=7)
      f.ellipse(240, 1760, 62, 62, (150, 200, 230), w=7)
      for a in (45, 135, 225, 315):
          x0, y0 = 240 + 62 * math.cos(math.radians(a)), 1760 + 62 * math.sin(math.radians(a))
          x1, y1 = 240 + 120 * math.cos(math.radians(a)), 1760 + 120 * math.sin(math.radians(a))
          f.line([(x0, y0), (x1, y1)], fill=(245, 245, 245), w=22)
      return vignette(bg, 0.25), f.done()
  return build


def b_yard(swing=True):
    def build():
        cv = Canvas()
        sky(cv, 1500, [(0, (90, 150, 225)), (1, (230, 225, 210))], seed=31, ncl=5)
        # distant hills & sheds
        cv.poly([(0, 1500), (300, 1380), (650, 1460), (1000, 1350), (PW, 1430), (PW, 1520), (0, 1520)], (120, 140, 160))
        for x in range(60, PW, 330):
            cv.rect(x, 1330, x + 240, 1520, (170, 160, 150), INK, 4)
            cv.poly([(x - 10, 1330), (x + 120, 1260), (x + 250, 1330)], (150, 60, 50), INK, 4)
        g = vgrad(PW * SS, (PH - 1500) * SS, [(0, (170, 165, 155)), (1, (95, 90, 85))])
        g = add_noise(g, 10, 30, 7)
        cv.im.paste(g, (0, 1500 * SS))
        for k in range(-PW, PW * 2, 260):
            cv.d.line(cv.s(PW / 2 + (k - PW / 2) * 0.25, 1520, k, PH), fill=(120, 115, 108), width=3 * SS)
        for y in (1600, 1760, 2000, 2350):
            cv.d.line(cv.s(0, y, PW, y), fill=(120, 115, 108), width=3 * SS)
        # crane: lattice tower + jib
        tx = 120
        for x0 in (tx, tx + 120):
            cv.rect(x0, 420, x0 + 22, 1640, (240, 190, 40), INK, 4)
        for y in range(440, 1640, 120):
            cv.line([(tx + 10, y), (tx + 130, y + 120)], fill=(220, 170, 30), w=10)
            cv.line([(tx + 130, y), (tx + 10, y + 120)], fill=(220, 170, 30), w=10)
        cv.rect(tx - 60, 360, PW - 120, 430, (240, 190, 40), INK, 5)
        for x in range(tx, PW - 160, 110):
            cv.line([(x, 365), (x + 110, 425)], fill=(210, 160, 30), w=8)
        cv.rect(tx - 40, 300, tx + 180, 440, (220, 70, 50), INK, 5)
        cv.text(PW - 420, 395, 'DOCK 7', 44, (40, 40, 40))
        bg = cv.done()
        bg = soft_glow(bg, 1100, 200, 800, (255, 230, 180), 0.35)
        f = Canvas('RGBA')
        ground_shadow(f, 1020, 2330, 160)
        character(f, 1020, 2330, 860, 'engineer', 'puzzled', look=-0.5, pose='shrug')
        return vignette(bg, 0.25), f.done()
    return build


_BALL = {}


def a_yard(bg, fg, t):
    if 'b' not in _BALL:
        _BALL['b'] = shade_ball(250, (150, 152, 160)).resize((500, 500), Image.LANCZOS)
    ang = 0.05 * math.sin(t * 1.8)
    px, py = 820, 430
    L = 900
    bx, by = px + L * math.sin(ang), py + L * math.cos(ang)
    d = ImageDraw.Draw(bg)
    d.line([(px, py), (bx, by - 250)], fill=INK, width=8)
    d.polygon([(bx - 60, by - 250), (bx + 60, by - 250), (bx, by - 200)], fill=(60, 60, 60))
    bg.paste(_BALL['b'], (int(bx - 250), int(by - 250)), _BALL['b'])
    d.ellipse([bx - 250, by - 250, bx + 250, by + 250], outline=INK, width=6)
    # weld seam ring + bolts
    d.arc([bx - 250, by - 80, bx + 250, by + 80], 0, 180, fill=(90, 90, 98), width=6)
    return bg, fg


def surf_bow(t, kind):
    """Water surface for cross-section shots; bow at x~820 heading right."""
    def f(x):
        base = 1330 + 6 * math.sin(x / 45 + t * 6)
        if kind == 'nobulb':
            grow = min(1, 0.25 + t / 4)
            hump = 190 * grow * math.exp(-((x - 900) / 140) ** 2)
            trail = 50 * grow * math.sin((x - 900) / 60) * math.exp(-((x - 600) / 260) ** 2)
            return base - hump - trail
        if kind == 'bulb':
            k = max(0.15, 1 - t / 3.2)
            hump = 190 * k * math.exp(-((x - 900) / 140) ** 2)
            small = -40 * (1 - k) * math.exp(-((x - 1080) / 90) ** 2)
            return base - hump - small
        if kind == 'slow':
            return base - 120 * math.exp(-((x - 880) / 120) ** 2) - 90 * math.exp(-((x - 1160) / 110) ** 2) \
                   + 30 * math.sin(x / 90 + t * 2)
        return base
    return f


def b_section(kind, expr, bulb):
    def build():
        cv = Canvas()
        sky(cv, 1340, seed=41 if kind != 'slow' else 47, ncl=6)
        # underwater backdrop
        g = vgrad(PW * SS, (PH - 1340) * SS, [(0, (70, 150, 200)), (1, (10, 40, 90))])
        cv.im.paste(add_noise(g, 6, 50, 3), (0, 1340 * SS))
        # light rays
        lay = Image.new('RGBA', cv.im.size, (0, 0, 0, 0))
        ld = ImageDraw.Draw(lay)
        for x in range(100, PW, 230):
            ld.polygon([(x * SS, 1340 * SS), ((x + 60) * SS, 1340 * SS), ((x + 220) * SS, PH * SS), ((x + 90) * SS, PH * SS)], fill=(255, 255, 255, 30))
        cv.im.paste(lay.filter(ImageFilter.GaussianBlur(10 * SS)), (0, 0), lay.filter(ImageFilter.GaussianBlur(10 * SS)))
        hull(cv, -900, 840, 1000, 1330, 1800, bulb=bulb, containers=True, seed=5)
        bg = vignette(cv.done(), 0.25)
        f = Canvas('RGBA')
        character(f, 300, 920, 520, 'captain', expr, look=0.7, pose='point' if kind == 'nobulb' else ('cheer' if kind == 'bulb' else 'idle'))
        if kind == 'slow':
            sweat(f, 400, 520, 34)
        return bg, f.done()
    return build


def a_section(kind):
    def a(bg, fg, t):
        surf = surf_bow(t, kind)
        water_tint(bg, surf, PH, (25, 100, 165), 0.62)
        d = ImageDraw.Draw(bg)
        sp = 260 if kind != 'slow' else 70
        for k in range(10):     # foam streaks moving past
            x = (PW - ((t * sp + k * 160) % (PW + 200)))
            y = surf(x) + 30 + (k % 3) * 22
            d.line([(x, y), (x + 70, y)], fill=(225, 245, 255), width=5)
        if kind == 'bulb':      # small wave made by the bulb
            pass
        return bg, fg
    return a


def b_engine():
    cv = Canvas()
    g = vgrad(PW * SS, PH * SS, [(0, (70, 52, 44)), (0.5, (110, 80, 60)), (1, (50, 38, 34))])
    cv.im.paste(add_noise(g, 10, 40, 9), (0, 0))
    # wall panels
    for x in range(0, PW, 300):
        cv.rect(x + 10, 120, x + 290, 1900, (120, 92, 70), (60, 45, 38), 5, r=14)
        for y in (160, 1860):
            for xx in (x + 40, x + 260):
                cv.ellipse(xx, y, 9, 9, (90, 70, 55), outline=INK, w=2)
    # pipes
    for y, c in ((260, (170, 60, 40)), (380, (60, 110, 140)), (1950, (150, 150, 150))):
        cv.rect(-10, y, PW + 10, y + 70, c, INK, 5)
        hl = tuple(min(255, v + 60) for v in c)
        cv.rect(-10, y + 12, PW + 10, y + 22, hl)
        for x in range(150, PW, 380):
            cv.rect(x, y - 12, x + 40, y + 82, tuple(int(v * 0.7) for v in c), INK, 4)
    cv.rect(1250, 380, 1320, PH, (60, 110, 140), INK, 5)
    # gauge
    cv.ellipse(729, 900, 330, 330, (200, 170, 70), w=8)
    cv.ellipse(729, 900, 285, 285, (250, 248, 238), w=6)
    for k in range(11):
        a = math.radians(210 - k * 24)
        r0, r1 = 225, 270
        cv.line([(729 + r0 * math.cos(a), 900 - r0 * math.sin(a)), (729 + r1 * math.cos(a), 900 - r1 * math.sin(a))], w=8)
    cv.d.arc(cv.s(729 - 255, 900 - 255, 729 + 255, 900 + 255), 210 + 0, 240, fill=(220, 40, 40), width=24 * SS)
    cv.text(729, 1060, 'FUEL', 70, (40, 30, 30))
    cv.text(729 - 190, 1000, 'E', 54, (200, 40, 40))
    cv.text(729 + 190, 1000, 'F', 54, (40, 40, 40))
    # fuel sight tube
    cv.rect(1080, 1200, 1180, 1880, (210, 230, 235), INK, 6, r=30)
    cv.text(1130, 1160, 'TANK', 40, (250, 240, 220))
    bg = cv.done()
    bg = Image.eval(bg, lambda v: int(v * 0.42))
    bg = soft_glow(bg, 729, 900, 520, (255, 190, 110), 0.8)
    bg = soft_glow(bg, 729, 150, 300, (255, 230, 160), 1.2)
    bg = vignette(bg, 0.6)
    f = Canvas('RGBA')
    ground_shadow(f, 520, 2400, 150)
    character(f, 520, 2400, 860, 'captain', 'worried', look=0.4, pose='idle')
    sweat(f, 690, 1450, 42)
    return bg, f.done()


def a_engine(bg, fg, t):
    d = ImageDraw.Draw(bg)
    a = math.radians(-30 + 200 * max(0, 1 - t / 4.2) + 3 * math.sin(t * 25))   # needle drops toward E
    a = math.radians(210) - (math.radians(210) - a) * 1.0
    ang = math.radians(210) - (1 - max(0, 1 - t / 4.6)) * math.radians(200)
    ang = math.radians(10) + (math.radians(200)) * max(0.02, 1 - t / 4.6) + 0.02 * math.sin(t * 30)
    x1, y1 = 729 + 230 * math.cos(ang), 900 - 230 * math.sin(ang)
    d.line([(729, 900), (x1, y1)], fill=(200, 30, 30), width=16)
    d.ellipse([709, 880, 749, 920], fill=INK)
    lvl = 1210 + 640 * min(1, 0.25 + t / 5)
    d.rounded_rectangle([1088, lvl, 1172, 1872], radius=24, fill=(60, 50, 40))
    d.line([(1088, lvl), (1172, lvl)], fill=(250, 200, 80), width=6)
    return bg, fg


def b_idea():
    cv = Canvas()
    g = vgrad(PW * SS, PH * SS, [(0, (40, 70, 120)), (1, (20, 35, 70))])
    cv.im.paste(add_noise(g, 8, 50, 12), (0, 0))
    # blueprints on the wall
    for (x, y, w, h) in ((80, 300, 600, 420), (760, 220, 600, 520), (300, 820, 820, 380)):
        cv.rect(x, y, x + w, y + h, (40, 100, 170), (230, 240, 255), 5)
        for k in range(1, 8):
            cv.d.line(cv.s(x + k * w / 8, y, x + k * w / 8, y + h), fill=(70, 130, 200), width=SS)
        for k in range(1, 5):
            cv.d.line(cv.s(x, y + k * h / 5, x + w, y + k * h / 5), fill=(70, 130, 200), width=SS)
    cv.d.arc(cv.s(820, 300, 1300, 650), 0, 180, fill=(230, 240, 255), width=5 * SS)
    cv.ellipse(1240, 560, 50, 50, None, outline=(230, 240, 255), w=5)
    cv.d.line(cv.s(380, 1000, 1000, 1000), fill=(230, 240, 255), width=4 * SS)
    for k in range(8):
        x = 380 + k * 80
        cv.d.arc(cv.s(x, 950, x + 80, 1050), 180, 360, fill=(230, 240, 255), width=4 * SS)
    # desk
    cv.rect(-10, 1900, PW + 10, PH + 10, (120, 80, 50), INK, 6)
    bg = vignette(soft_glow(cv.done(), 729, 700, 700, (255, 230, 170), 0.5), 0.4)
    f = Canvas('RGBA')
    character(f, 700, 2600, 1350, 'engineer', 'smirk', look=0.2, pose='point')
    return bg, f.done()


def star(d, x, y, r, a=255):
    pts = []
    for k in range(8):
        rr = r if k % 2 == 0 else r * 0.22
        ang = k * math.pi / 4
        pts.append((x + rr * math.cos(ang), y + rr * math.sin(ang)))
    d.polygon(pts, fill=(255, 255, 230, a) if len(d.im.mode) == 4 else (255, 255, 230))


def a_idea(bg, fg, t):
    bg = soft_glow(bg, 1010, 1080, 160 + 60 * t, (255, 240, 180), 0.9)
    d = ImageDraw.Draw(bg)
    star(d, 1010, 1080, 40 + 80 * min(1, t * 2.5))
    return bg, fg


def b_tank(expr):
    def build():
        cv = Canvas()
        g = vgrad(PW * SS, PH * SS, [(0, (225, 228, 222)), (0.62, (200, 204, 200)), (0.63, (150, 140, 130)), (1, (110, 100, 95))])
        cv.im.paste(add_noise(g, 6, 40, 14), (0, 0))
        for x in range(0, PW, 180):
            cv.d.line(cv.s(x, 0, x, 1630), fill=(210, 212, 206), width=3 * SS)
        cv.text(729, 330, 'WAVE LAB', 90, (60, 70, 90))
        cv.rect(320, 420, 1140, 460, (60, 70, 90))
        # lamps
        for x in (250, 729, 1210):
            cv.line([(x, 0), (x, 120)], w=6)
            cv.d.chord(cv.s(x - 90, 90, x + 90, 230), 180, 360, fill=(60, 70, 90), outline=INK, width=4 * SS)
        # tank stand
        cv.rect(60, 1500, PW - 60, 1560, (80, 90, 100), INK, 5)
        for x in (100, PW - 160):
            cv.rect(x, 1560, x + 60, 1900, (80, 90, 100), INK, 5)
        bg = cv.done()
        for x in (250, 729, 1210):
            bg = soft_glow(bg, x, 260, 420, (255, 245, 220), 0.35)
        bg = vignette(bg, 0.3)
        f = Canvas('RGBA')
        ground_shadow(f, 1050, 2380, 140)
        character(f, 1050, 2380, 760, 'engineer', expr, look=-0.6, pose='point' if expr != 'happy' else 'cheer')
        return bg, f.done()
    return build


def a_tank(bg, fg, t):
    t = t + _TOFF[0]
    # t from shot start; second wave fades in, the sum flattens
    tb = max(0, min(1, (t - 2.6) / 3.6))
    def wa(x): return 120 * math.sin((x - 100) / 140 - t * 2.2) * math.exp(-((x - 729) / 520) ** 2)
    def wb(x): return -tb * 120 * math.sin((x - 100) / 140 - t * 2.2) * math.exp(-((x - 729) / 520) ** 2)
    surf = lambda x: 1180 - wa(x) - wb(x)
    x0, x1 = 100, PW - 100
    water_tint(bg, surf, 1490, (40, 140, 190), 0.7, x0=x0, x1=x1)
    d = ImageDraw.Draw(bg)
    xs = np.arange(x0, x1, 8)
    d.line([(x, 1180 - wa(x)) for x in xs], fill=(250, 140, 40), width=6)
    if tb > 0:
        d.line([(x, 1180 - wb(x) / max(tb, 1e-3) * min(1, tb * 1.6)) for x in xs], fill=(80, 60, 220), width=6)
    # glass
    d.rectangle([x0, 820, x1, 1500], outline=INK, width=8)
    glass = Image.new('RGBA', bg.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glass)
    gd.rectangle([x0, 820, x1, 1500], fill=(220, 240, 255, 40))
    gd.polygon([(x0 + 80, 830), (x0 + 160, 830), (x0 + 40, 1490), (x0 + 10, 1490)], fill=(255, 255, 255, 70))
    bg.paste(glass, (0, 0), glass)
    return bg, fg


def b_under():
    cv = Canvas()
    g = vgrad(PW * SS, PH * SS, [(0, (150, 205, 240)), (0.22, (150, 205, 240)), (0.23, (60, 150, 205)), (1, (8, 30, 80))])
    cv.im.paste(add_noise(g, 7, 60, 17), (0, 0))
    lay = Image.new('RGBA', cv.im.size, (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    for x in range(-200, PW, 170):
        ld.polygon([(x * SS, 600 * SS), ((x + 50) * SS, 600 * SS), ((x + 380) * SS, PH * SS), ((x + 230) * SS, PH * SS)], fill=(255, 255, 255, 26))
    lay = lay.filter(ImageFilter.GaussianBlur(12 * SS))
    cv.im.paste(lay, (0, 0), lay)
    # hull coming from the left, bulb in the middle
    m = Image.new('L', cv.im.size, 0)
    md = ImageDraw.Draw(m)
    md.polygon([(x * SS, y * SS) for x, y in [(-50, 300), (640, 300), (600, 700), (560, 1350), (450, 1900), (-50, 1900)]], fill=255)
    paint = vgrad(cv.im.width, cv.im.height, [(0, (40, 50, 72)), (0.24, (40, 50, 72)), (0.25, (165, 52, 44)), (1, (60, 18, 18))])
    cv.im.paste(add_noise(paint, 6, 30, 2), (0, 0), m)
    edge = m.filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(9))
    cv.im.paste(INK, (0, 0), edge)
    cv.rect(380, 1620, 760, 1900, (150, 46, 40), INK, 6)
    ball = shade_ball(300, (175, 58, 48))
    cv.paste(ball, 760 - 300 + 60, 1760 - 300)
    cv.ellipse(820, 1760, 300, 300, None, w=8)
    for k in range(6):
        a = math.radians(-60 + k * 24)
        cv.ellipse(820 + 250 * math.cos(a) - 60, 1760 + 250 * math.sin(a), 8, 8, (90, 30, 30), outline=None)
    # fish
    for (x, y, s) in ((1180, 1150, 1.0), (1290, 1240, 0.7), (1080, 2150, 0.9)):
        cv.ellipse(x, y, 50 * s, 26 * s, (240, 190, 60), w=4)
        cv.poly([(x + 45 * s, y), (x + 85 * s, y - 25 * s), (x + 85 * s, y + 25 * s)], (240, 190, 60), INK, 4)
        cv.ellipse(x - 25 * s, y - 6 * s, 6, 6, INK, outline=None)
    return vignette(cv.done(), 0.35), None


def a_under(bg, fg, t):
    surf = lambda x: 600 + 8 * math.sin(x / 50 - t * 4) - 70 * math.exp(-((x - 1000 - 10 * math.sin(t)) / 130) ** 2) * min(1, 0.3 + t / 2)
    d = ImageDraw.Draw(bg)
    xs = np.arange(0, PW + 8, 8)
    d.polygon([(x, 0) for x in (0, PW)][::-1] + [(PW, 0)] + [(x, surf(x)) for x in xs[::-1]], fill=None)
    # sky band above surface
    sky_ = vgrad(PW, 620, [(0, (120, 180, 240)), (1, (210, 235, 250))])
    m = Image.new('L', (PW, 620), 0)
    ImageDraw.Draw(m).polygon([(0, 0), (PW, 0)] + [(x, surf(x)) for x in xs[::-1]], fill=255)
    bg.paste(sky_, (0, 0), m)
    d.line([(x, surf(x)) for x in xs], fill=(240, 250, 255), width=8)
    rng = np.random.default_rng(7)
    for k in range(26):
        x0 = rng.uniform(820, 1150)
        y = 1640 - ((t * rng.uniform(120, 260) + rng.uniform(0, 900)) % 900)
        x = x0 + 18 * math.sin(t * 3 + k)
        r = rng.uniform(5, 14)
        d.ellipse([x - r, y - r, x + r, y + r], outline=(220, 240, 255), width=3)
    return bg, fg


def b_barrels():
    cv = Canvas()
    sky(cv, 1350, [(0, (100, 160, 230)), (1, (235, 225, 205))], seed=51)
    sea_band(cv, 1350, 1500)
    g = vgrad(PW * SS, (PH - 1500) * SS, [(0, (170, 130, 90)), (1, (110, 80, 55))])
    cv.im.paste(add_noise(g, 10, 30, 19, stretch=(4, 1)), (0, 1500 * SS))
    for y in range(1520, PH, 70):
        cv.d.line(cv.s(0, y, PW, y), fill=(120, 88, 60), width=3 * SS)
    # a ship far away
    cv.rect(980, 1300, 1380, 1355, (40, 50, 72), INK, 3)
    cv.rect(1020, 1250, 1300, 1300, (214, 70, 52), INK, 3)
    cv.rect(1300, 1215, 1350, 1300, (238, 236, 230), INK, 3)
    bg = vignette(soft_glow(cv.done(), 300, 300, 700, (255, 240, 200), 0.4), 0.25)
    f = Canvas('RGBA')
    character(f, 1060, 2400, 800, 'captain', 'happy', look=-0.5, pose='cheer')
    return bg, f.done()


_BAR = {}


def barrel_patch():
    if 'p' in _BAR:
        return _BAR['p']
    w, h = 150, 210
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    body = hgrad(w, h, [(0, (90, 30, 20)), (0.35, (220, 80, 50)), (0.55, (240, 120, 80)), (1, (80, 25, 15))]).convert('RGBA')
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle([3, 3, w - 3, h - 3], radius=22, fill=255)
    im.paste(body, (0, 0), m)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([3, 3, w - 3, h - 3], radius=22, outline=INK, width=6)
    for y in (60, 150):
        d.line([(6, y), (w - 6, y)], fill=INK, width=5)
    d.ellipse([w / 2 - 22, 95, w / 2 + 22, 115], outline=(250, 230, 200), width=4)
    _BAR['p'] = im
    return im


def a_barrels(bg, fg, t):
    p = barrel_patch()
    t_gone = T(190) - T(172)    # 'tenth'
    for k in range(10):
        row, col = divmod(k, 5)
        x = 90 + col * 165 + row * 60
        y = 1660 + row * 240
        if k == 9:
            u = max(0, (t - t_gone) / 0.5)
            if u >= 1:
                continue
            q = p.resize((max(2, int(150 * (1 - u))), max(2, int(210 * (1 - u)))))
            bg.paste(q, (int(x + 75 - q.width / 2), int(y + 105 - q.height / 2 - 260 * u)), q)
            if u > 0:
                d = ImageDraw.Draw(bg)
                star(d, x + 75, y + 105 - 260 * u, 70 * u + 20)
            continue
        bg.paste(p, (x, y), p)
    return bg, fg


def b_weld():
    cv = Canvas()
    sky(cv, 900, [(0, (240, 150, 90)), (1, (250, 215, 170))], seed=61, ncl=4)
    # dry dock walls
    g = vgrad(PW * SS, (PH - 900) * SS, [(0, (150, 145, 140)), (1, (80, 76, 72))])
    cv.im.paste(add_noise(g, 10, 30, 21), (0, 900 * SS))
    for y in range(980, PH, 120):
        cv.d.line(cv.s(0, y, PW, y), fill=(110, 105, 100), width=3 * SS)
    # ship bow from the right, missing bulb
    m = Image.new('L', cv.im.size, 0)
    ImageDraw.Draw(m).polygon([(x * SS, y * SS) for x, y in [(PW + 50, 300), (760, 380), (820, 900), (880, 1500), (960, 1900), (PW + 50, 1950)]], fill=255)
    paint = vgrad(cv.im.width, cv.im.height, [(0, (40, 50, 72)), (0.3, (40, 50, 72)), (0.31, (165, 52, 44)), (1, (90, 28, 24))])
    cv.im.paste(add_noise(paint, 6, 30, 22), (0, 0), m)
    edge = m.filter(ImageFilter.FIND_EDGES).point(lambda v: 255 if v > 40 else 0).filter(ImageFilter.MaxFilter(9))
    cv.im.paste(INK, (0, 0), edge)
    # blocks under the hull
    for x in (980, 1200):
        cv.rect(x, 1950, x + 160, 2100, (150, 110, 70), INK, 5)
    # old bulb lying on the ground
    ob = shade_ball(170, (120, 70, 60))
    cv.paste(ob, 120, 2120 - 340)
    cv.ellipse(290, 1950, 170, 170, None, w=7)
    cv.text(290, 1950, 'OLD', 80, (240, 240, 230))
    # new bulb on chains
    cv.line([(600, 0), (600, 1350)], w=8)
    nb = shade_ball(190, (200, 70, 55))
    cv.paste(nb, 600 - 190, 1540 - 190)
    cv.ellipse(600, 1540, 190, 190, None, w=7)
    cv.text(600, 1540, 'NEW', 80, (255, 250, 235))
    bg = vignette(cv.done(), 0.3)
    f = Canvas('RGBA')
    ground_shadow(f, 760, 2470, 130)
    character(f, 760, 2470, 720, 'engineer', 'determined', look=0.6, pose='point')
    return bg, f.done()


def a_weld(bg, fg, t):
    sx, sy = 830, 1580
    bg = soft_glow(bg, sx, sy, 260 + 30 * math.sin(t * 40), (255, 220, 150), 0.9)
    d = ImageDraw.Draw(bg)
    rng = np.random.default_rng(int(abs(t) * 30) + 100)
    for k in range(40):
        a = rng.uniform(-math.pi, 0.3)
        L = rng.uniform(40, 230)
        x1, y1 = sx + L * math.cos(a), sy + L * math.sin(a) + 0.002 * L * L
        d.line([(sx + L * 0.6 * math.cos(a), sy + L * 0.6 * math.sin(a)), (x1, y1)], fill=(255, rng.integers(170, 240), 80), width=4)
    d.ellipse([sx - 18, sy - 18, sx + 18, sy + 18], fill=(255, 255, 240))
    return bg, fg


def b_sunset():
    cv = Canvas()
    sky(cv, 1450, [(0, (70, 60, 140)), (0.45, (220, 110, 120)), (0.8, (250, 170, 90)), (1, (255, 215, 140))], seed=71, ncl=5)
    sea_band(cv, 1450, PH, [(0, (220, 130, 100)), (0.3, (110, 70, 120)), (1, (30, 25, 70))], glint=(255, 210, 150))
    bg = cv.done()
    bg = soft_glow(bg, 1100, 1400, 420, (255, 220, 150), 1.0)
    cv2 = Canvas()
    cv2.im.paste(bg.resize(cv2.im.size), (0, 0))
    hull(cv2, -500, 1150, 1260, 1520, 1900, bulb=True, seed=8)
    bg = cv2.done()
    # warm light on the hull
    bg = soft_glow(bg, 1000, 1200, 700, (255, 160, 80), 0.25)
    f = Canvas('RGBA')
    character(f, 760, 1230, 300, 'captain', 'happy', look=0.6, pose='cheer')
    character(f, 980, 1230, 290, 'engineer', 'happy', look=-0.3, pose='idle')
    return vignette(bg, 0.35), f.done()


def a_sunset(bg, fg, t):
    surf = lambda x: 1520 + 8 * math.sin(x / 60 - t * 3) - 25 * math.exp(-((x - 1260) / 70) ** 2)
    water_tint(bg, surf, PH, (70, 50, 110), 0.55)
    return bg, fg


# ===================================================================================== shot list
_eng_tank = {}
_TOFF = [0.0]


def a_tank_at(off):
    def a(bg, fg, t):
        _TOFF[0] = off
        return a_tank_switch(bg, fg, t, off)
    return a


def a_tank_switch(bg, fg, t, off=0.0):
    bg, fg = a_tank(bg, fg, t)
    if t + off > T(120) - T(94):
        if 'h' not in _eng_tank:
            _eng_tank['h'] = b_tank('happy')()[1]
        fg = _eng_tank['h']
    return bg, fg


CUT_WORDS = [0, 12, 17, 25, 43, 74, 90, 94, 126, 151, 164, 172, 193, 201, 217, 226, 237]
cuts = [0.0] + [T(i) + 0.1 for i in CUT_WORDS[1:]] + [END]
D = [b - a for a, b in zip(cuts, cuts[1:])]

PLAN = [
    ('ship_wide', b_ship_wide, [(0, 0.38, 0.22, 1.15), (1.6, 0.5, 0.38, 1.3), (None, 0.64, 0.55, 1.6)], a_ship_wide),
    ('bulb_close', b_ship_wide, [(0, 0.8, 0.7, 1.5), (None, 0.86, 0.76, 2.0)], a_ship_wide),
    ('deck', b_deck(), [(0, 0.44, 0.64, 1.08), (None, 0.58, 0.54, 1.5)], None),
    ('yard', b_yard(), [(0, 0.5, 0.28, 1.6), (1.8, 0.56, 0.48, 1.3), (None, 0.68, 0.72, 1.7)], a_yard),
    # long take: travel along the hull to the bow wave
    ('bow_wave', b_section('nobulb', 'neutral', False),
     [(0, 0.22, 0.36, 1.45), (2.6, 0.38, 0.5, 1.25), (5.0, 0.58, 0.55, 1.4), (None, 0.66, 0.5, 1.85)], a_section('nobulb')),
    ('engine', b_engine, [(0, 0.52, 0.26, 1.35), (None, 0.42, 0.64, 1.7)], a_engine),
    ('idea', b_idea, [(0, 0.48, 0.58, 1.02), (None, 0.6, 0.44, 1.45)], a_idea),
    # long take: along the tank, the second wave flattens the first
    ('tank', b_tank('determined'),
     [(0, 0.18, 0.4, 1.7), (3.0, 0.42, 0.46, 1.3), (5.5, 0.62, 0.5, 1.2), (None, 0.72, 0.56, 1.5)], a_tank_at(0.0)),
    # long take: on the bulb, rise to the little wave at the surface
    ('under', b_under, [(0, 0.52, 0.66, 1.75), (2.0, 0.58, 0.55, 1.3), (None, 0.68, 0.26, 1.45)], a_under),
    ('with_bulb', b_section('bulb', 'happy', True), [(0, 0.68, 0.52, 1.75), (None, 0.5, 0.48, 1.2)], a_section('bulb')),
    ('captain_happy', b_deck('happy', 'cheer'), [(0, 0.5, 0.58, 1.1), (None, 0.55, 0.52, 1.55)], None),
    ('barrels', b_barrels, [(0, 0.22, 0.74, 1.65), (None, 0.5, 0.66, 1.15)], a_barrels),
    ('slow', b_section('slow', 'worried', True), [(0, 0.28, 0.3, 1.25), (None, 0.42, 0.4, 1.6)], a_section('slow')),
    ('slow_waves', b_section('slow', 'worried', True), [(0, 0.72, 0.6, 1.7), (None, 0.55, 0.5, 1.2)], a_section('slow')),
    ('old_bulb', b_weld, [(0, 0.18, 0.74, 1.35), (None, 0.34, 0.66, 1.75)], a_weld),
    ('weld', b_weld, [(0, 0.48, 0.58, 1.25), (None, 0.56, 0.62, 1.75)], a_weld),
    ('sunset', b_sunset, [(0, 0.7, 0.56, 1.8), (None, 0.6, 0.5, 1.15)], a_sunset),
]

SHOTS = []
for k, (name, build, keys, anim) in enumerate(PLAN):
    d = D[k]
    last = k == len(PLAN) - 1
    keys = [(((d - 0.45) if last else d) if kt is None else kt,) + tuple(rest) for kt, *rest in keys]
    hold = (0.62 * d, 0.37) if (k % 2 == 1 and d > 1.8) or name in ('bow_wave', 'tank', 'under') else None
    if hold:   # stretch keys so the move still lands on time
        keys = [(kt * (d - hold[1]) / d,) + tuple(r) if kt > 0 else (kt,) + tuple(r) for kt, *r in keys]
    SHOTS.append(Shot(name, cuts[k], cuts[k + 1], build, keys, anim, settle=last, hold=hold))
SFX = [(T(227) - 0.2, sizzle(1.6))]
