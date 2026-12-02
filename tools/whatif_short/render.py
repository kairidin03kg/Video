"""Рендер ролика в стиле скилла what-if-video.

Запуск:  python3 render.py OUT_DIR
Нужны: python3 + Pillow + numpy, ffmpeg (с фильтром flite для голоса).
"""
import math, os, random, subprocess, sys, wave
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import script as S

OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "out")
os.makedirs(OUT, exist_ok=True)
W, H = 1920, 1080          # рабочий холст (сглаживание при уменьшении)
OW, OH = 1280, 720         # выход
FPS = 30
SR = 48000
TOTAL = 30.0
random.seed(7)

FONT_B = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
FONT_X = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
def font(sz, disp=False):
    return ImageFont.truetype(FONT_X if disp else FONT_B, max(1, int(sz)))

# ---------------- палитра (тёплый свет, фирменный цвет героя) ----------------
WALL = (238, 224, 200)
WALL_TOP = (247, 238, 220)
FLOOR = (214, 186, 150)
BLUE = (64, 110, 190)
HERO = (32, 190, 170)      # бирюзовое худи — фирменное пятно героя
CAP = (240, 110, 50)
SKIN = (30, 30, 38)
GOLD = (255, 205, 90)

# ================================ ГОЛОС ================================
def tts(i, text):
    path = f"{OUT}/v{i:02d}.wav"
    safe = text.replace("'", "").replace(":", " ")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i",
                    f"flite=text='{safe}':voice={S.VOICE}",
                    "-af", f"aresample={SR},atempo={S.TEMPO},highpass=f=90,"
                           "equalizer=f=3000:t=q:w=1:g=4,acompressor=threshold=0.1:ratio=3",
                    "-ac", "1", path], check=True)
    with wave.open(path) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return a

voices = [tts(i, t) for i, (_, t) in enumerate(S.SHOTS)]
durs = [max(1.7, len(v) / SR + 0.3) for v in voices]
# последняя сцена добирает до 30 секунд
durs[-1] = max(2.0, TOTAL - sum(durs[:-1]))
scale = TOTAL / sum(durs)
if scale < 1:   # не влезли — поджимаем паузы
    durs = [d * scale for d in durs]
starts = np.cumsum([0] + durs[:-1]).tolist()
print("shots:", [(n, round(s, 2), round(d, 2)) for (n, _), s, d in zip(S.SHOTS, starts, durs)])

# ================================ ГРАФИКА ================================
def lerp(a, b, t): return a + (b - a) * t
def clamp(x, a=0, b=1): return max(a, min(b, x))
def ease(t): t = clamp(t); return t * t * (3 - 2 * t)
def back(t):  # пружинка для появления
    t = clamp(t); c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2
def mix(c1, c2, t): return tuple(int(lerp(a, b, t)) for a, b in zip(c1, c2))

def vgrad(w, h, top, bot):
    a = np.linspace(0, 1, h)[:, None, None]
    arr = np.array(top)[None, None] * (1 - a) + np.array(bot)[None, None] * a
    return Image.fromarray(np.repeat(arr, w, 1).astype(np.uint8))

def glow_layer(size, draw_fn, blur):
    lay = Image.new("RGBA", size, (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(lay))
    return lay.filter(ImageFilter.GaussianBlur(blur))

@lru_cache(None)
def vignette():
    y, x = np.mgrid[0:H, 0:W]
    d = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)
    v = 1 - 0.38 * np.clip(d - 0.55, 0, 1) ** 1.6
    return v[..., None]

@lru_cache(None)
def head_sprite(r):
    s = 2 * r + 8
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(mask).ellipse([4, 4, 4 + 2 * r, 4 + 2 * r], fill=255)
    base = Image.new("RGBA", (s, s), SKIN + (255,))
    # тёплый ободок справа (контровой свет) и блик сверху-слева
    rim = glow_layer((s, s), lambda d: d.ellipse([r * 1.2, r * 0.3, 2 * r + 10, 2 * r], fill=(255, 170, 90, 70)), r * 0.25)
    base = Image.alpha_composite(base, rim)
    gl = glow_layer((s, s), lambda d: d.ellipse([r * 0.45, r * 0.3, r * 1.05, r * 0.75], fill=(255, 255, 255, 150)), r * 0.09)
    base = Image.alpha_composite(base, gl)
    im.paste(base, (0, 0), mask)
    return im

@lru_cache(None)
def shadow_sprite(w):
    h = max(6, w // 5)
    return glow_layer((w * 2, h * 4), lambda d: d.ellipse([w * 0.5, h * 1.5, w * 1.5, h * 2.5], fill=(60, 35, 20, 120)), h * 0.5)

def character(img, x, gy, s, hoodie, t, mood="smile", look=(0, 0), cap=None,
              arms=("down", "down"), hair=None, bob=True, blink_seed=0):
    """Персонаж: глянцевая тёмная голова-шар, большие белые глаза, худи. (x, gy) — точка между ступнями."""
    d = ImageDraw.Draw(img)
    sh = shadow_sprite(int(110 * s))
    img.alpha_composite(sh, (int(x - sh.width / 2), int(gy - sh.height / 2)))
    by = math.sin(t * 5 + blink_seed) * 3 * s if bob else 0
    leg_h, body_h, body_w, R = 95 * s, 120 * s, 100 * s, 70 * s
    # ноги
    for dx in (-22 * s, 22 * s):
        d.rounded_rectangle([x + dx - 13 * s, gy - leg_h, x + dx + 13 * s, gy], 10 * s, fill=(38, 40, 55))
        d.rounded_rectangle([x + dx - 20 * s, gy - 14 * s, x + dx + 20 * s, gy + 4 * s], 8 * s, fill=(245, 245, 245))
    top = gy - leg_h - body_h + by
    # руки
    sl, sr = (x - body_w / 2 + 6 * s, top + 25 * s), (x + body_w / 2 - 6 * s, top + 25 * s)
    def arm(sp, pose, side):
        ang = {"down": 100, "up": -60, "point": 0, "wave": -40 + 25 * math.sin(t * 12), "hip": 135, "write": 60 + 10 * math.sin(t * 20)}[pose]
        ang = math.radians(ang if side > 0 else 180 - ang)
        L = 85 * s
        ex, ey = sp[0] + math.cos(ang) * L, sp[1] + math.sin(ang) * L
        d.line([sp, (ex, ey)], fill=mix(hoodie, (0, 0, 0), 0.12), width=int(24 * s), joint="curve")
        d.ellipse([ex - 15 * s, ey - 15 * s, ex + 15 * s, ey + 15 * s], fill=SKIN)
    arm(sl, arms[0], -1); arm(sr, arms[1], 1)
    # худи с тенью на левой стороне (свет справа)
    d.rounded_rectangle([x - body_w / 2, top, x + body_w / 2, top + body_h], 26 * s, fill=hoodie)
    d.rounded_rectangle([x - body_w / 2, top, x - body_w / 2 + 24 * s, top + body_h], 20 * s, fill=mix(hoodie, (40, 20, 30), 0.25))
    d.rounded_rectangle([x - 26 * s, top + 60 * s, x + 26 * s, top + 90 * s], 8 * s, fill=mix(hoodie, (0, 0, 0), 0.1))
    d.line([(x - 10 * s, top + 6 * s), (x - 12 * s, top + 40 * s)], fill=(250, 250, 250), width=int(4 * s))
    d.line([(x + 10 * s, top + 6 * s), (x + 12 * s, top + 40 * s)], fill=(250, 250, 250), width=int(4 * s))
    # голова
    hx, hy = x, top - R * 0.82
    hs = head_sprite(int(R))
    if hair:
        d.ellipse([hx - R * 1.1, hy - R * 1.05, hx + R * 1.1, hy + R * 1.25], fill=hair)
    img.alpha_composite(hs, (int(hx - R - 4), int(hy - R - 4)))
    d = ImageDraw.Draw(img)
    if cap:
        d.chord([hx - R * 0.97, hy - R * 1.06, hx + R * 0.97, hy - R * 0.02], 180, 360, fill=cap)
        d.rounded_rectangle([hx - R * 0.1, hy - R * 0.62, hx + R * 1.2, hy - R * 0.48], 6 * s, fill=mix(cap, (0, 0, 0), 0.2))
    # глаза
    blink = (t * 0.7 + blink_seed) % 3.3 < 0.12
    ew, eh = R * 0.36, R * (0.04 if blink else 0.46)
    if mood == "shock": ew, eh = R * 0.4, R * (0.04 if blink else 0.52)
    for ex in (hx - R * 0.36, hx + R * 0.36):
        ey = hy - R * 0.05
        d.ellipse([ex - ew, ey - eh, ex + ew, ey + eh], fill=(255, 255, 255))
        if not blink:
            pr = R * (0.13 if mood == "shock" else 0.17)
            px, py = ex + look[0] * ew * 0.45, ey + look[1] * eh * 0.45
            d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=(15, 15, 20))
            d.ellipse([px - pr * 0.2 + pr * 0.3, py - pr * 0.6, px + pr * 0.5, py - pr * 0.05], fill=(255, 255, 255))
    my = hy + R * 0.55
    if mood == "smile":
        d.arc([hx - R * 0.3, my - R * 0.25, hx + R * 0.3, my + R * 0.12], 15, 165, fill=(255, 255, 255), width=int(5 * s))
    elif mood == "shock":
        d.ellipse([hx - R * 0.12, my - R * 0.1, hx + R * 0.12, my + R * 0.2], fill=(255, 255, 255))
    elif mood == "worry":
        pts = [(hx - R * 0.28 + i * R * 0.08, my + (4 * s if i % 2 else -4 * s)) for i in range(8)]
        d.line(pts, fill=(255, 255, 255), width=int(4 * s))
        d.ellipse([hx + R * 0.75, hy - R * 0.6, hx + R * 0.9, hy - R * 0.3], fill=(140, 200, 255))  # капля пота
    elif mood == "flat":
        d.line([(hx - R * 0.15, my), (hx + R * 0.15, my)], fill=(255, 255, 255), width=int(5 * s))
    return hx, hy, R

def power_ring(img, cx, cy, r, t, alpha=1.0, color=GOLD):
    """Маркер силы: тонкое золотое кольцо + мягкое свечение."""
    if alpha <= 0: return
    a = int(255 * alpha)
    pulse = 1 + 0.03 * math.sin(t * 6)
    rr = r * pulse
    lay = glow_layer(img.size, lambda d: d.ellipse([cx - rr * 1.1, cy - rr * 1.1, cx + rr * 1.1, cy + rr * 1.1], fill=color + (int(60 * alpha),)), 40)
    img.alpha_composite(lay)
    ring = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=color + (a,), width=5)
    img.alpha_composite(ring.filter(ImageFilter.GaussianBlur(6)))
    img.alpha_composite(ring)
    d = ImageDraw.Draw(img)
    for k in range(7):   # искры
        ang = t * 1.5 + k * 0.9
        px, py = cx + math.cos(ang) * rr, cy + math.sin(ang) * rr
        sz = 6 + 4 * math.sin(t * 9 + k)
        d.polygon([(px, py - sz * 2), (px + sz * .5, py), (px, py + sz * 2), (px - sz * .5, py)], fill=(255, 245, 200, a))
        d.polygon([(px - sz * 2, py), (px, py + sz * .5), (px + sz * 2, py), (px, py - sz * .5)], fill=(255, 245, 200, a))

def stat_plate(img, cx, y, value, label="LUCK", pop=1.0, hot=False, danger=False):
    """Игровая плашка-стат над персонажем."""
    if pop <= 0: return
    w, h = 210 * pop, 74 * pop
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    col = (255, 80, 80) if danger else (GOLD if hot else (120, 190, 255))
    d.rounded_rectangle([cx - w / 2, y - h, cx + w / 2, y], 12 * pop, fill=(22, 24, 34, 230), outline=col + (255,) if hot or danger else (90, 95, 120, 255), width=3)
    if pop > 0.5:
        d.text((cx - w / 2 + 16 * pop, y - h + 12 * pop), label, font=font(17 * pop), fill=(200, 205, 225))
        d.text((cx + w / 2 - 16 * pop, y - h + 6 * pop), str(value), font=font(38 * pop), fill=(255, 255, 255), anchor="ra")
        frac = clamp(int(value) / 999) if str(value).isdigit() else 1
        d.rounded_rectangle([cx - w / 2 + 16 * pop, y - 18 * pop, cx + w / 2 - 16 * pop, y - 10 * pop], 4, fill=(50, 55, 75))
        d.rounded_rectangle([cx - w / 2 + 16 * pop, y - 18 * pop, cx - w / 2 + 16 * pop + max(8, (w - 32 * pop) * max(frac, .04)), y - 10 * pop], 4, fill=col)
    if hot or danger:
        img.alpha_composite(lay.filter(ImageFilter.GaussianBlur(10)))
    img.alpha_composite(lay)

# ---------------- фоны (кэш, рисуются один раз) ----------------
def light_beams(img, x0, x1, ytop, ybot, spread=380, strength=55):
    lay = glow_layer(img.size, lambda d: d.polygon([(x0, ytop), (x1, ytop), (x1 + spread, ybot), (x0 + spread * 0.6, ybot)], fill=(255, 214, 140, strength)), 30)
    img.alpha_composite(lay)

def room(wall=WALL, floor=FLOOR, floor_y=760, window=None, warm=True):
    img = vgrad(W, H, WALL_TOP, wall).convert("RGBA")
    d = ImageDraw.Draw(img)
    d.rectangle([0, floor_y, W, H], fill=floor)
    fl = vgrad(W, H - floor_y, mix(floor, (0, 0, 0), 0.12), mix(floor, (255, 240, 220), 0.1)).convert("RGBA")
    img.alpha_composite(fl, (0, floor_y))
    d.rectangle([0, floor_y - 22, W, floor_y], fill=mix(wall, (90, 60, 40), 0.35))
    # затемнение углов стены (мягкая тень)
    img.alpha_composite(glow_layer((W, H), lambda d: (d.rectangle([-200, 0, 120, H], fill=(70, 40, 20, 90)), d.rectangle([W - 120, 0, W + 200, H], fill=(70, 40, 20, 90))), 90))
    if window:
        x, y, w, h = window
        d = ImageDraw.Draw(img)
        d.rectangle([x - 14, y - 14, x + w + 14, y + h + 14], fill=(250, 248, 240))
        img.alpha_composite(vgrad(w, h, (150, 205, 240), (225, 240, 245)).convert("RGBA"), (x, y))
        d = ImageDraw.Draw(img)
        d.ellipse([x + w * 0.1, y + h * 0.55, x + w * 0.6, y + h * 1.2], fill=(120, 185, 110))
        d.ellipse([x + w * 0.45, y + h * 0.6, x + w * 1.0, y + h * 1.3], fill=(105, 170, 100))
        for k in range(0, h, 22):  # жалюзи
            d.rectangle([x, y + k, x + w, y + k + 7], fill=(250, 250, 245, 230))
        if warm:
            light_beams(img, x, x + w, y + h, floor_y + 250)
    return img

@lru_cache(None)
def bg(name):
    if name == "bedroom":
        im = room(wall=(225, 214, 235), floor=(200, 160, 130), window=(1180, 170, 420, 330))
        d = ImageDraw.Draw(im)
        d.rounded_rectangle([280, 600, 1000, 820], 30, fill=(150, 90, 70))           # кровать
        d.rounded_rectangle([300, 560, 470, 640], 30, fill=(250, 250, 250))          # подушка
        d.rounded_rectangle([430, 620, 1010, 800], 40, fill=(90, 130, 210))          # одеяло
        d.rounded_rectangle([1040, 640, 1220, 820], 10, fill=(170, 110, 80))         # тумбочка
        d.rectangle([1040, 640, 1220, 660], fill=(185, 125, 90))
        return im
    if name in ("street", "street_b"):
        im = vgrad(W, H, (130, 190, 240), (250, 215, 180)).convert("RGBA")
        d = ImageDraw.Draw(im)
        for i, (hx, col) in enumerate([(80, (230, 200, 160)), (620, (200, 215, 230)), (1180, (240, 190, 170)), (1700, (215, 225, 190))]):
            d.rectangle([hx, 380, hx + 420, 700], fill=col)
            d.polygon([(hx - 30, 380), (hx + 210, 250), (hx + 450, 380)], fill=mix(col, (90, 40, 40), 0.45))
            for wx in (hx + 50, hx + 260):
                d.rectangle([wx, 450, wx + 110, 560], fill=(255, 230, 160))
                d.rectangle([wx, 450, wx + 110, 560], outline=(250, 250, 250), width=8)
        for tx in (540, 1100, 1640):
            d.rectangle([tx, 560, tx + 22, 720], fill=(110, 80, 60))
            d.ellipse([tx - 90, 420, tx + 110, 600], fill=(110, 175, 100))
        d.rectangle([0, 700, W, 760], fill=(205, 200, 195))
        d.rectangle([0, 760, W, H], fill=(95, 98, 110))
        for k in range(0, W, 260):
            d.rectangle([k, 900, k + 140, 915], fill=(245, 230, 120))
        im.alpha_composite(glow_layer((W, H), lambda d: d.ellipse([W * 0.55, -300, W * 1.3, 500], fill=(255, 210, 130, 110)), 120))
        return im
    if name in ("hall", "hall_dark"):
        im = room(wall=(232, 226, 210), floor=(215, 205, 185), floor_y=800)
        d = ImageDraw.Draw(im)
        d.rectangle([0, 250, W, 268], fill=BLUE)
        for k in range(0, W, 120):   # шкафчики
            if 760 < k < 1060: continue
            d.rectangle([k + 4, 330, k + 116, 790], fill=BLUE)
            d.rectangle([k + 4, 330, k + 116, 790], outline=mix(BLUE, (0, 0, 0), 0.3), width=3)
            for v in range(0, 4):
                d.line([(k + 30, 360 + v * 9), (k + 90, 360 + v * 9)], fill=mix(BLUE, (0, 0, 0), 0.3), width=3)
            d.rectangle([k + 92, 540, k + 100, 580], fill=(210, 210, 220))
        d.rectangle([790, 330, 1030, 790], fill=(195, 160, 120))     # дверь
        d.rectangle([815, 360, 1005, 560], fill=(200, 230, 240))
        light_beams(im, 815, 1005, 560, 1080, spread=160, strength=45)
        if name == "hall_dark":
            arr = np.asarray(im.convert("RGB")).astype(np.float32)
            arr = arr * np.array([0.42, 0.28, 0.62]) + np.array([20, 5, 40])
            im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).convert("RGBA")
        return im
    if name == "class":
        im = room(wall=(236, 228, 208), floor=(205, 170, 130), window=(1450, 180, 360, 300))
        d = ImageDraw.Draw(im)
        d.rectangle([250, 170, 1150, 520], fill=(250, 250, 250), outline=(150, 150, 160), width=14)
        d.text((300, 210), "FINAL EXAM", font=font(64), fill=(200, 60, 60))
        for k in range(3):
            d.line([(300, 330 + k * 55), (300 + 600 - k * 120, 330 + k * 55)], fill=(80, 110, 190), width=8)
        return im
    if name == "endcard":
        im = vgrad(W, H, (40, 25, 70), (14, 12, 28)).convert("RGBA")
        im.alpha_composite(glow_layer((W, H), lambda d: d.ellipse([W * 0.25, H * 0.1, W * 0.75, H * 0.9], fill=(255, 190, 90, 70)), 160))
        return im
    raise KeyError(name)

# ---------------- камера ----------------
def camera(img, z, fx=0.5, fy=0.5):
    """Медленный наезд: z>=1, (fx,fy) — точка, куда наезжаем."""
    if z <= 1.0005: return img
    cw, ch = W / z, H / z
    x0 = clamp(fx * W - cw / 2, 0, W - cw); y0 = clamp(fy * H - ch / 2, 0, H - ch)
    return img.resize((W, H), Image.BICUBIC, box=(x0, y0, x0 + cw, y0 + ch))

# ---------------- сцены ----------------
NPC = [((210, 70, 70), None, None), ((150, 90, 200), None, (70, 40, 30)), ((90, 160, 80), (40, 60, 160), None), ((230, 150, 60), None, (40, 25, 20))]

def scene(name, t, T):
    p = t / T
    if name == "bedroom":
        im = bg("bedroom").copy()
        character(im, 650, 760, 1.4, HERO, t, mood="shock", look=(1, -0.3), cap=CAP, arms=("up", "up"), bob=True)
        d = ImageDraw.Draw(im)
        d.rectangle([380, 620, 1000, 820], fill=(90, 130, 210))  # одеяло поверх ног
        d.rounded_rectangle([1070, 545, 1195, 640], 16, fill=(40, 40, 48))
        on = (t * 4) % 1 < 0.6
        d.text((1132, 593), "8:59", font=font(46), fill=(255, 60, 60) if on else (120, 30, 30), anchor="mm")
        if on:
            im.alpha_composite(glow_layer((W, H), lambda d: d.ellipse([1040, 520, 1230, 670], fill=(255, 60, 60, 60)), 25))
        return camera(im, lerp(1.0, 1.18, ease(p)), 0.55, 0.6)
    if name == "bus_leave":
        im = bg("street").copy()
        bx = lerp(900, 2300, ease(p * 1.1))
        draw_bus(im, bx, 840, t)
        character(im, lerp(250, 520, p), 980, 1.35, HERO, t * 2, mood="shock", look=(1, 0), cap=CAP, arms=("down", "point"))
        return camera(im, 1.06, 0.4, 0.6)
    if name == "glow":
        im = bg("street_b").copy()
        hx, hy, R = character(im, 960, 1000, 1.5, HERO, t, mood="smile" if p > 0.25 else "flat", look=(0, -0.2), cap=CAP, arms=("hip", "hip"))
        power_ring(im, hx, hy + 60, lerp(80, 300, back(p * 3)), t, alpha=clamp(p * 4))
        return camera(im, lerp(1.08, 1.22, ease(p)), 0.5, 0.42)
    if name in ("plates", "dark"):
        dark = name == "dark"
        im = bg("hall_dark" if dark else "hall").copy()
        xs = [210, 540, 1380, 1710] if not dark else []
        for i, x in enumerate(xs):
            h, c, hair = NPC[i]
            hx, hy, R = character(im, x, 960, 1.2, h, t, mood="flat", look=(0.6 if x < 960 else -0.6, 0), cap=c, hair=hair, blink_seed=i)
            stat_plate(im, hx, hy - R - 15, [7, 12, 9, 11][i], pop=back((p - 0.08 * i) * 4))
        hx, hy, R = character(im, 960, 990, 1.4, HERO, t, mood="worry" if dark else "smile", cap=CAP, arms=("hip", "hip") if not dark else ("down", "down"))
        if dark:
            val = int(lerp(999, 3, ease(p * 1.05)))
            stat_plate(im, hx, hy - R - 20, val, pop=1, danger=True)
            return camera(im, lerp(1.05, 1.35, ease(p)), 0.5, 0.45)
        power_ring(im, hx, hy + 70, 290, t, alpha=0.8)
        stat_plate(im, hx, hy - R - 20, 999, pop=back((p - 0.35) * 4), hot=True)
        return camera(im, 1.04, 0.5, 0.5)
    if name == "bus_back":
        im = bg("street").copy()
        bx = lerp(2300, 1250, ease(clamp(p * 1.6)))
        character(im, 480, 990, 1.35, HERO, t, mood="smile" if p > 0.5 else "shock", look=(1, 0), cap=CAP, arms=("down", "wave" if p > 0.6 else "down"))
        draw_bus(im, bx, 840, t, door=clamp((p - 0.65) * 4))
        return camera(im, lerp(1.0, 1.1, ease(p)), 0.45, 0.6)
    if name == "class":
        im = bg("class").copy()
        for i, x in enumerate([300, 1620]):
            h, c, hair = NPC[i + 1]
            character(im, x, 1000, 1.15, h, t, mood="worry", look=(0, 1), cap=c, hair=hair, arms=("write", "down"), blink_seed=i)
            desk(im, x, 1000, 1.15)
        hx, hy, R = character(im, 960, 1030, 1.4, HERO, t, mood="smile", look=(0, 1), cap=CAP, arms=("down", "write"))
        desk(im, 960, 1030, 1.4)
        power_ring(im, hx, hy + 60, 260, t, alpha=0.55)
        return camera(im, lerp(1.0, 1.15, ease(p)), 0.5, 0.55)
    if name == "paper":
        im = bg("endcard").copy() if False else vgrad(W, H, (150, 110, 80), (110, 75, 55)).convert("RGBA")
        d = ImageDraw.Draw(im)
        ang = lerp(-6, -2, ease(p))
        pap = Image.new("RGBA", (900, 1100), (0, 0, 0, 0))
        pd = ImageDraw.Draw(pap)
        pd.rectangle([0, 0, 900, 1100], fill=(252, 250, 244))
        for k in range(10):
            pd.line([(60, 260 + k * 75), (840, 260 + k * 75)], fill=(175, 200, 230), width=3)
            pd.text((70, 215 + k * 75), f"{k + 1}.  {'ABCD'[(k * 7) % 4]}", font=font(40), fill=(60, 60, 90))
            if p > 0.15 + k * 0.03:
                pd.text((780, 210 + k * 75), "✓", font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 52), fill=(30, 170, 80))
        pd.text((60, 60), "NAME: ________", font=font(48), fill=(60, 60, 90))
        pap = pap.rotate(ang, expand=True, resample=Image.BICUBIC)
        im.alpha_composite(glow_layer((W, H), lambda d: d.rectangle([520, 60, 1440, 1180], fill=(0, 0, 0, 120)), 30))
        im.alpha_composite(pap, (int(W / 2 - pap.width / 2), 20))
        sp = back((p - 0.45) * 3.5)
        if sp > 0:
            st = Image.new("RGBA", (700, 400), (0, 0, 0, 0))
            sd = ImageDraw.Draw(st)
            sd.ellipse([40, 20, 660, 380], outline=(220, 30, 40), width=18)
            sd.text((350, 200), "100%", font=font(170, True), fill=(220, 30, 40), anchor="mm")
            st = st.rotate(12, expand=True, resample=Image.BICUBIC)
            st = st.resize((max(1, int(st.width * (2.2 - 1.2 * clamp(sp)))), max(1, int(st.height * (2.2 - 1.2 * clamp(sp))))))
            im.alpha_composite(st, (int(W / 2 - st.width / 2 + 120), int(H / 2 - st.height / 2 + 60)))
        return camera(im, lerp(1.0, 1.08, p), 0.55, 0.55)
    if name == "bill":
        im = bg("hall").copy()
        hx, hy, R = character(im, 720, 990, 1.6, HERO, t, mood="shock" if p < 0.5 else "smile", look=(1, 1), cap=CAP, arms=("down", "point"))
        d = ImageDraw.Draw(im)
        bxp, byp = 1180, 975
        im.alpha_composite(glow_layer((W, H), lambda d: d.ellipse([bxp - 160, byp - 70, bxp + 160, byp + 70], fill=(150, 255, 150, 120)), 25))
        d = ImageDraw.Draw(im)
        d.polygon([(bxp - 120, byp - 30), (bxp + 110, byp - 50), (bxp + 125, byp + 30), (bxp - 105, byp + 50)], fill=(120, 190, 110), outline=(60, 120, 60))
        d.text((bxp, byp), "$100", font=font(44), fill=(30, 90, 40), anchor="mm")
        power_ring(im, hx, hy + 70, 290, t, alpha=0.6)
        return camera(im, lerp(1.05, 1.3, ease(p)), 0.6, 0.72)
    if name == "ticket":
        im = vgrad(W, H, (60, 30, 90), (20, 15, 40)).convert("RGBA")
        im.alpha_composite(glow_layer((W, H), lambda d: d.ellipse([400, 150, 1520, 950], fill=GOLD + (110,)), 120))
        tk = Image.new("RGBA", (1000, 480), (0, 0, 0, 0))
        td = ImageDraw.Draw(tk)
        td.rounded_rectangle([0, 0, 1000, 480], 30, fill=(255, 236, 170), outline=(220, 160, 40), width=12)
        td.text((500, 90), "LOTTO", font=font(70), fill=(180, 90, 30), anchor="mm")
        for k, n in enumerate([7, 14, 21, 33, 42, 49]):
            cx = 120 + k * 152
            td.ellipse([cx - 58, 160, cx + 58, 276], fill=(230, 70, 70) if p > 0.12 + k * 0.06 else (210, 200, 170))
            td.text((cx, 218), str(n), font=font(50), fill=(255, 255, 255), anchor="mm")
        if p > 0.55:
            td.text((500, 390), "JACKPOT  $1,000,000", font=font(72, True), fill=(30, 140, 60), anchor="mm")
        sc = lerp(0.85, 1.05, ease(p))
        tk = tk.rotate(math.sin(t * 2) * 2, expand=True, resample=Image.BICUBIC).resize((int(1000 * sc), int(480 * sc)))
        im.alpha_composite(tk, (int(W / 2 - tk.width / 2), int(H / 2 - tk.height / 2)))
        if p > 0.55:   # конфетти
            d = ImageDraw.Draw(im)
            rnd = random.Random(3)
            for k in range(120):
                x = rnd.uniform(0, W); sp = rnd.uniform(300, 700)
                y = (rnd.uniform(-H, 0) + (t - 0.55 * T) * sp)
                c = rnd.choice([GOLD, (255, 90, 120), (90, 200, 255), (120, 230, 140)])
                d.rectangle([x, y, x + 14, y + 26], fill=c)
        return im
    if name == "closeup":
        im = bg("hall_dark").copy()
        hx, hy, R = character(im, 960, 1290, 2.6, HERO, t, mood="worry", look=(0, -1), cap=CAP, bob=False)
        stat_plate(im, hx + 520, 330, 0, pop=1.4, danger=True)
        # тень падающего горшка растёт над героем
        k = ease(clamp((p - 0.35) * 1.6))
        if k > 0:
            im.alpha_composite(glow_layer((W, H), lambda d: d.ellipse([hx - 380 * k, hy - 300 * k - 120, hx + 380 * k, hy + 200 * k - 120], fill=(0, 0, 0, int(170 * k))), 40))
        im = camera(im, lerp(1.0, 1.25, ease(p)), 0.5, 0.4)
        if p > 0.93:
            im = Image.new("RGBA", (W, H), (0, 0, 0, 255))
        return im
    if name == "endcard":
        im = bg("endcard").copy()
        d = ImageDraw.Draw(im)
        a = back(p * 3)
        f = font(110 * a + 1, True)
        for dy, txt in ((-120, "WHAT IF YOU HAD"), (20, "999 LUCK?")):
            col = GOLD if "999" in txt else (255, 255, 255)
            lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            ImageDraw.Draw(lay).text((W / 2, H / 2 + dy * a - 80), txt, font=f, fill=col, anchor="mm", stroke_width=8, stroke_fill=(15, 10, 30))
            if "999" in txt: im.alpha_composite(lay.filter(ImageFilter.GaussianBlur(18)))
            im.alpha_composite(lay)
        sp = back((p - 0.3) * 3)
        if sp > 0:
            d = ImageDraw.Draw(im)
            bw, bh = 520 * sp, 110 * sp
            cy = 820
            clicked = p > 0.72
            d.rounded_rectangle([W / 2 - bw / 2, cy - bh / 2, W / 2 + bw / 2, cy + bh / 2], 55 * sp, fill=(90, 90, 100) if clicked else (230, 40, 50))
            d.text((W / 2, cy), "SUBSCRIBED ✓" if clicked else "SUBSCRIBE", font=font(52 * sp), fill=(255, 255, 255), anchor="mm")
            mx, my = lerp(W * 0.8, W / 2 + 120, ease((p - 0.4) * 3.5)), lerp(H, cy + 10, ease((p - 0.4) * 3.5))
            d.polygon([(mx, my), (mx, my + 60), (mx + 16, my + 46), (mx + 30, my + 74), (mx + 40, my + 68), (mx + 27, my + 42), (mx + 46, my + 42)], fill=(255, 255, 255), outline=(0, 0, 0))
        return im
    raise KeyError(name)

def draw_bus(im, x, gy, t, door=0.0):
    d = ImageDraw.Draw(im)
    w, h = 760, 330
    im.alpha_composite(shadow_sprite(760), (int(x - 760), int(gy - 60)))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([x - w / 2, gy - h, x + w / 2, gy], 40, fill=(250, 195, 40))
    d.rectangle([x - w / 2, gy - 120, x + w / 2, gy - 100], fill=(30, 30, 30))
    for k in range(5):
        wx = x - w / 2 + 40 + k * 135
        d.rounded_rectangle([wx, gy - h + 40, wx + 105, gy - h + 140], 10, fill=(170, 215, 240))
    d.rounded_rectangle([x - w / 2 + 40, gy - h + 40, x - w / 2 + 145, gy - h + 140], 10, fill=(170, 215, 240))
    im.alpha_composite(head_sprite(32), (int(x - w / 2 + 60), int(gy - h + 55)))
    d = ImageDraw.Draw(im)
    if door > 0:
        d.rectangle([x - w / 2 + 160, gy - h + 40, x - w / 2 + 160 + 90 * door, gy - 20], fill=(60, 50, 40))
    wob = math.sin(t * 25) * 2
    for wx in (x - w / 2 + 140, x + w / 2 - 150):
        d.ellipse([wx - 55, gy - 55 + wob, wx + 55, gy + 55 + wob], fill=(35, 35, 40))
        d.ellipse([wx - 22, gy - 22 + wob, wx + 22, gy + 22 + wob], fill=(180, 180, 190))

def desk(im, x, gy, s):
    d = ImageDraw.Draw(im)
    d.rectangle([x - 150 * s, gy - 175 * s, x + 150 * s, gy - 150 * s], fill=(190, 140, 90))
    d.rectangle([x - 140 * s, gy - 150 * s, x + 140 * s, gy - 60 * s], fill=(160, 115, 75))
    d.rectangle([x - 60 * s, gy - 190 * s, x + 50 * s, gy - 175 * s], fill=(250, 250, 245))

def caption(im, text, p):
    """Субтитры кусками по 3-4 слова, как в шортсах."""
    if not S.CAPTIONS or not text: return
    words = text.split()
    chunks = [words[i:i + 4] for i in range(0, len(words), 4)]
    k = min(len(chunks) - 1, int(clamp(p * 1.1) * len(chunks)))
    line = " ".join(chunks[k]).upper()
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(lay).text((W / 2, H - 150), line, font=font(78), fill=(255, 255, 255), anchor="mm",
                             stroke_width=10, stroke_fill=(10, 10, 15))
    im.alpha_composite(lay)

# ================================ ВИДЕО ================================
def render_video():
    vpath = f"{OUT}/video.mp4"
    proc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{OW}x{OH}",
                             "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                             "-pix_fmt", "yuv420p", vpath], stdin=subprocess.PIPE)
    vig = vignette()
    n = int(TOTAL * FPS)
    for f in range(n):
        t = f / FPS
        i = max(k for k in range(len(starts)) if starts[k] <= t + 1e-6)
        name, text = S.SHOTS[i]
        lt, T = t - starts[i], durs[i]
        im = scene(name, lt, T).convert("RGBA")
        if name != "endcard":
            caption(im, text, lt / T)
        arr = np.asarray(im.convert("RGB")).astype(np.float32) * vig
        arr += np.random.default_rng(f).normal(0, 2.2, (H, W, 1))  # лёгкое зерно
        out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).resize((OW, OH), Image.LANCZOS)
        proc.stdin.write(out.tobytes())
        if f % 60 == 0: print(f"frame {f}/{n}", flush=True)
    proc.stdin.close(); proc.wait()
    return vpath

# ================================ ЗВУК ================================
def tone(freq, dur, decay=4.0, harmonics=(1, .5, .25), vol=1.0):
    tt = np.arange(int(dur * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * freq * (k + 1) * tt) for k, a in enumerate(harmonics))
    return vol * y * np.exp(-decay * tt) * np.minimum(1, tt * 200)

def noise(dur, seed=0):
    return np.random.default_rng(seed).normal(0, 1, int(dur * SR))

def lowpass(x, a):  # простой однополюсный фильтр
    y = np.zeros_like(x); acc = 0.0
    for i in range(0, len(x), 1):
        acc += a * (x[i] - acc); y[i] = acc
    return y

def whoosh(dur=0.35, seed=0):
    n = noise(dur, seed)
    env = np.sin(np.linspace(0, np.pi, len(n))) ** 2
    sweep = np.cumsum(np.linspace(0.02, 0.25, len(n)))
    return 0.25 * lowpass(n, 0.15) * env

def ding():
    return sum(tone(f, 1.6, 2.5, (1, .2), v) for f, v in [(1318.5, .35), (1760, .25), (2637, .15), (3520, .08)])

def build_audio():
    N = int(TOTAL * SR)
    music = np.zeros(N); sfx = np.zeros(N); voice = np.zeros(N)
    def put(buf, x, at):
        a = int(at * SR); b = min(len(buf), a + len(x))
        if a < len(buf): buf[a:b] += x[:b - a]
    # --- музыка: лёгкий луп 112 bpm, мажор; на сцене «dark» — минорный гул
    bpm = 112; beat = 60 / bpm
    chords = [[261.6, 329.6, 392.0], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6], [196.0, 246.9, 293.7]]
    dark_at = starts[[n for n, _ in S.SHOTS].index("dark")]
    end_at = starts[-1]
    b = 0
    while b * beat < TOTAL:
        at = b * beat
        ch = chords[(b // 4) % 4]
        if at < dark_at - 0.05 or at >= end_at:
            put(music, tone(ch[b % 3] * 2, beat * 1.5, 6, (1, .3, .1), .22), at)          # арпеджио
            if b % 4 == 0:
                for f in ch: put(music, tone(f, beat * 4, 0.6, (1, .15), .09), at)     # пэд
            if b % 2 == 0: put(music, tone(55 * (2 if b % 4 else 1) , .25, 18, (1,), .5), at)  # бас-удар
            if b % 2 == 1: put(music, 0.06 * noise(.06, b) * np.exp(-np.arange(int(.06 * SR)) / SR * 60), at)  # хэт
        b += 1
    # минорный гул
    dd = end_at - dark_at
    tt = np.arange(int(dd * SR)) / SR
    drone = 0.12 * (np.sin(2 * np.pi * 55 * tt) + .6 * np.sin(2 * np.pi * 65.4 * tt) + .4 * np.sin(2 * np.pi * 82.4 * tt))
    drone *= np.minimum(1, tt * 2) * np.minimum(1, (dd - tt) * 8)
    put(music, drone, dark_at)
    # --- SFX
    for k, s0 in enumerate(starts[1:], 1):
        put(sfx, whoosh(0.32, k), s0 - 0.16)
    names = [n for n, _ in S.SHOTS]
    def at(nm, frac=0.0): i = names.index(nm); return starts[i] + durs[i] * frac
    for k in range(int(durs[0] * 4)):   # будильник
        put(sfx, tone(2000, .09, 10, (1, .3), .25), at("bedroom") + k * 0.25)
    put(sfx, 0.3 * lowpass(noise(1.5, 9), 0.05) * np.exp(-np.arange(int(1.5 * SR)) / SR * 1.5), at("bus_leave"))  # мотор
    put(sfx, ding(), at("glow", 0.05))
    for k in range(5): put(sfx, tone(900 + k * 120, .12, 20, (1, .4), .25), at("plates", 0.08 * k + 0.05))
    put(sfx, tone(330, .5, 3, (1, .5, .3), .3) + tone(415, .5, 3, (1, .5, .3), .3), at("bus_back", 0.5))  # клаксон
    for k in range(10): put(sfx, 0.08 * noise(.05, 30 + k) * np.exp(-np.arange(int(.05 * SR)) / SR * 50), at("class", 0.1 + k * 0.08))
    put(sfx, 0.6 * lowpass(noise(.25, 5), 0.3) * np.exp(-np.arange(int(.25 * SR)) / SR * 18), at("paper", 0.45))  # штамп
    put(sfx, ding() * .7, at("bill", 0.1))
    put(sfx, tone(1568, .4, 5, (1, .4), .3), at("ticket", 0.55)); put(sfx, tone(2093, .8, 3, (1, .4), .3), at("ticket", 0.6))
    i = names.index("dark")
    k = 0.0
    while k < durs[i]:
        put(sfx, tone(700 - 300 * k / durs[i], .05, 30, (1,), .2), starts[i] + k)
        k += lerp(0.12, 0.05, k / durs[i])
    i = names.index("closeup")   # свист падения + удар
    fd = durs[i] * 0.6
    tt = np.arange(int(fd * SR)) / SR
    put(sfx, 0.18 * np.sin(2 * np.pi * np.cumsum(np.linspace(1800, 500, len(tt))) / SR), starts[i] + durs[i] * 0.33)
    put(sfx, 0.9 * lowpass(noise(.6, 77), 0.08) * np.exp(-np.arange(int(.6 * SR)) / SR * 6) + tone(50, .6, 5, (1,), .8), starts[i] + durs[i] * 0.93)
    put(sfx, tone(1200, .15, 15, (1, .5), .3), at("endcard", 0.72))  # клик подписки
    # --- голос
    for v, s0 in zip(voices, starts):
        put(voice, v * 1.0, s0 + 0.12)
    # дакинг музыки под голос
    env = np.abs(voice); win = int(.15 * SR)
    env = np.convolve(env, np.ones(win) / win, "same")
    duck = 1 - 0.55 * np.clip(env / (env.max() + 1e-9) * 4, 0, 1)
    mixd = voice * 1.0 + music * 0.45 * duck + sfx * 0.7
    mixd /= np.abs(mixd).max() + 1e-9
    raw = f"{OUT}/mix_raw.wav"
    with wave.open(raw, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mixd * 0.9 * 32767).astype(np.int16).tobytes())
    return raw

if __name__ == "__main__":
    a = build_audio()
    v = render_video()
    final = f"{OUT}/what_if_999_luck.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", v, "-i", a, "-af", "loudnorm=I=-14:TP=-1.5:LRA=9",
                    "-ar", str(SR), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", final], check=True)
    print("done:", final)
