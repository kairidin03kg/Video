#!/usr/bin/env python3
"""Render a What-If style animatic from a .story file.

  python3 render.py episodes/<slug>/episode.story out.mp4 --voice en_US-ryan-high.onnx [--limit N]

.story format (one narration sentence per line = one shot):
  # comment
  @bg classroom                 set background (see BACKGROUNDS)
  @cast you:smug:glow owen:shock    who is on screen: name[:expr][:glow][:pose]
  You walk into first period.   narration line (spoken + shown)
  You have five hundred. || 500 CHARISMA     text after || is shown big on screen
  @stat you CHARISMA 500        small stat pill above a character (until next @cast)
  @pause 1.0                    silent beat
Expressions: neutral smile smug shock sad happy worried
Poses: idle wave cheer shrug point
"""
import argparse, math, os, random, re, subprocess, sys, tempfile, wave
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1280, 720
CW, CH = 1472, 828           # canvas larger than frame -> room for camera moves
FPS = 24
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

CAST = {  # hoodie, pants, hat, hat_color
    "you":       ("#f2c230", "#1d2a44", "cap", "#2f63b0"),
    "owen":      ("#4f9a5a", "#2a2a35", "hair", "#5a3a22"),
    "ruby":      ("#8a62c9", "#2a2a35", "bun", "#3b2616"),
    "mom":       ("#d98aa6", "#33334a", "long", "#3b2616"),
    "dad":       ("#4a6fa5", "#2b2b2b", "none", None),
    "grandma":   ("#b9a4d9", "#4a4a5a", "bun", "#e8e8e8"),
    "dex":       ("#cc3b3b", "#22222a", "beanie", "#333333"),
    "priya":     ("#2fa3a0", "#22222a", "long", "#2a1a10"),
    "teacher":   ("#9b6b43", "#2b2b2b", "hair", "#6b4a2b"),
    "principal": ("#3a3f4f", "#2b2b33", "beanie", "#dcdcdc"),
    "coach":     ("#e07b2a", "#22222a", "cap", "#c0392b"),
    "kid":       ("#e76f51", "#22222a", "hair", "#2b1b10"),
    "kid2":      ("#3d8bd9", "#22222a", "cap", "#e9c46a"),
    "stranger":  ("#7d8597", "#2b2b33", "none", None),
    "president": ("#1f2a44", "#1f2a44", "hair", "#cfcfcf"),
}

BACKGROUNDS = ["classroom", "hallway", "kitchen", "bedroom", "street", "office",
               "cafeteria", "stage", "gym", "night", "bus", "livingroom"]


# ---------------------------------------------------------------- drawing utils
def rr(d, box, r, fill):
    d.rounded_rectangle(box, r, fill=fill)


def shade(hexc, f):
    hexc = hexc.lstrip("#")
    c = [int(hexc[i:i + 2], 16) for i in (0, 2, 4)]
    return tuple(max(0, min(255, int(v * f))) for v in c)


def window(d, x, y, w, h, night=False):
    rr(d, (x - 8, y - 8, x + w + 8, y + h + 8), 6, "#e9e4d8")
    sky = "#1c2340" if night else "#a9d6f2"
    d.rectangle((x, y, x + w, y + h), fill=sky)
    if night:
        d.ellipse((x + w * .65, y + h * .2, x + w * .8, y + h * .45), fill="#f4f1d0")
    else:
        d.ellipse((x + w * .1, y + h * .62, x + w * .7, y + h * 1.25), fill="#8cc68a")
        d.ellipse((x + w * .15, y + h * .15, x + w * .4, y + h * .3), fill="white")
    d.line((x + w / 2, y, x + w / 2, y + h), fill="#e9e4d8", width=8)
    d.line((x, y + h / 2, x + w, y + h / 2), fill="#e9e4d8", width=8)


def background(kind, seed):
    rnd = random.Random(seed)
    im = Image.new("RGB", (CW, CH), "#efe6d2")
    d = ImageDraw.Draw(im)
    floor_y = int(CH * .72)
    if kind in ("classroom", "cafeteria", "office", "bedroom", "kitchen", "livingroom", "night"):
        wall = {"classroom": "#f1e7cf", "cafeteria": "#eef0e8", "office": "#ece2cf",
                "bedroom": "#b8c7e6", "kitchen": "#efe9dc", "livingroom": "#f0dcc6",
                "night": "#5b6185"}[kind]
        d.rectangle((0, 0, CW, floor_y), fill=wall)
        d.rectangle((0, floor_y - 18, CW, floor_y), fill=shade(wall, .85))
        floor = {"classroom": "#d9c7a3", "cafeteria": "#e2ded3", "office": "#6b5a8c",
                 "bedroom": "#a67c52", "kitchen": "#e6e1d6", "livingroom": "#b07a52",
                 "night": "#3c3f5a"}[kind]
        d.rectangle((0, floor_y, CW, CH), fill=floor)
        if kind == "classroom":
            rr(d, (CW * .3, CH * .14, CW * .7, CH * .42), 6, "#2f5d4a")
            for i in range(3):
                d.line((CW * .35, CH * (.2 + i * .07), CW * (.5 + rnd.random() * .15), CH * (.2 + i * .07)),
                       fill="#e8e8d8", width=6)
            window(d, CW * .78, CH * .14, 230, 200)
            rr(d, (CW * .06, CH * .16, CW * .22, CH * .4), 4, "#c9b8e0")
        elif kind == "cafeteria":
            window(d, CW * .08, CH * .12, 260, 210)
            window(d, CW * .7, CH * .12, 260, 210)
            rr(d, (CW * .38, CH * .2, CW * .6, CH * .34), 6, "#2f5d4a")
        elif kind == "office":
            window(d, CW * .4, CH * .1, 300, 230)
            rr(d, (CW * .08, CH * .18, CW * .2, CH * .6), 4, "#7a4e2d")
            for i in range(4):
                d.rectangle((CW * .09, CH * (.2 + i * .1), CW * .19, CH * (.27 + i * .1)),
                            fill=rnd.choice(["#c0392b", "#2980b9", "#27ae60", "#f1c40f"]))
            d.rectangle((CW * .8, CH * .1, CW * .86, CH * .3), fill="#c0392b")
        elif kind in ("bedroom", "night"):
            window(d, CW * .42, CH * .12, 240, 200, night=(kind == "night"))
            rr(d, (CW * .74, CH * .14, CW * .84, CH * .34), 4, "#2a3a6b")
            d.ellipse((CW * .765, CH * .19, CW * .815, CH * .28), fill="#e67e22")
        elif kind == "kitchen":
            for i in range(7):
                rr(d, (CW * (.05 + i * .12), CH * .1, CW * (.15 + i * .12), CH * .3), 6, "#9fb8a8")
            d.rectangle((0, CH * .5, CW, floor_y - 18), fill="#9fb8a8")
            d.rectangle((0, CH * .48, CW, CH * .5), fill="#dedad0")
        elif kind == "livingroom":
            window(d, CW * .35, CH * .12, 330, 210)
            rr(d, (CW * .25, CH * .5, CW * .75, floor_y + 10), 30, "#4a78b8")
    elif kind == "hallway":
        d.rectangle((0, 0, CW, CH), fill="#f1ead8")
        d.rectangle((0, CH * .08, CW, CH * .1), fill="#f2c230")
        for i in range(12):
            x = i * 125
            rr(d, (x + 8, CH * .16, x + 118, CH * .7), 4, "#3a6fc2")
            for k in range(4):
                d.line((x + 30, CH * (.2 + k * .025), x + 96, CH * (.2 + k * .025)), fill="#2c5aa0", width=4)
            d.rectangle((x + 90, CH * .42, x + 102, CH * .47), fill="#d8d8d8")
        d.rectangle((0, floor_y, CW, CH), fill="#e3dccb")
    elif kind == "gym":
        d.rectangle((0, 0, CW, CH), fill="#d7c39a")
        for i in range(0, CW, 60):
            d.line((i, 0, i, floor_y), fill="#cdb78c", width=2)
        d.rectangle((0, floor_y, CW, CH), fill="#c9965a")
        d.line((CW / 2, floor_y, CW / 2, CH), fill="white", width=6)
        rr(d, (CW * .43, CH * .12, CW * .57, CH * .3), 4, "white")
    elif kind == "street" or kind == "bus":
        d.rectangle((0, 0, CW, CH), fill="#a9d6f2")
        for i in range(6):
            x = rnd.randint(0, CW)
            d.ellipse((x, CH * .08, x + 160, CH * .16), fill="white")
        for i in range(7):
            x = i * 220 + rnd.randint(-20, 20)
            hh = rnd.randint(150, 260)
            col = rnd.choice(["#e9c9a1", "#cfd8dc", "#f4a6a6", "#b5d3a7"])
            d.rectangle((x, floor_y - hh, x + 180, floor_y), fill=col)
            d.polygon([(x - 15, floor_y - hh), (x + 90, floor_y - hh - 70), (x + 195, floor_y - hh)],
                      fill="#7a5a4a")
            d.rectangle((x + 60, floor_y - hh + 40, x + 120, floor_y - hh + 100), fill="#cfe8f7")
        for i in range(8):
            x = i * 190 + 60
            d.ellipse((x, floor_y - 140, x + 110, floor_y - 40), fill="#5aa55a")
        d.rectangle((0, floor_y, CW, CH), fill="#8a8f99")
        d.rectangle((0, floor_y, CW, floor_y + 30), fill="#cfcfcf")
        if kind == "bus":
            rr(d, (CW * .05, CH * .38, CW * .95, floor_y + 30), 30, "#f2b51d")
            for i in range(7):
                rr(d, (CW * (.08 + i * .12), CH * .44, CW * (.17 + i * .12), CH * .58), 8, "#bfe3f5")
    elif kind == "stage":
        d.rectangle((0, 0, CW, CH), fill="#d8e9f5")
        d.rectangle((CW * .25, CH * .05, CW * .75, CH * .5), fill="#f6f6f2")
        for i in range(6):
            x = CW * (.29 + i * .08)
            d.rectangle((x, CH * .14, x + 30, CH * .5), fill="#e6e6e0")
        d.polygon([(CW * .22, CH * .07), (CW * .5, CH * -0.05), (CW * .78, CH * .07)], fill="#ececea")
        d.rectangle((0, floor_y, CW, CH), fill="#6fae5f")
        rr(d, (CW * .2, floor_y - 30, CW * .8, floor_y + 20), 4, "#b03a3a")
    # vignette
    v = Image.new("L", (CW, CH), 0)
    vd = ImageDraw.Draw(v)
    vd.ellipse((-CW * .25, -CH * .3, CW * 1.25, CH * 1.3), fill=255)
    v = v.filter(ImageFilter.GaussianBlur(120))
    dark = Image.new("RGB", (CW, CH), "#1a1a24")
    return Image.composite(im, dark, v.point(lambda p: 150 + p * 105 // 255))


def crowd(im, y0, rows=5, seed=1):
    rnd = random.Random(seed)
    d = ImageDraw.Draw(im)
    for r in range(rows):
        s = 18 + r * 9
        y = y0 + r * s * 1.2
        x = -s
        while x < CW + s:
            col = rnd.choice(list(CAST.values()))[0]
            d.rounded_rectangle((x - s * .7, y + s * .7, x + s * .7, y + s * 2.6), int(s * .4), fill=col)
            d.ellipse((x - s, y - s, x + s, y + s), fill="#151515")
            d.ellipse((x - s * .45, y - s * .3, x - s * .05, y + s * .2), fill="white")
            d.ellipse((x + s * .05, y - s * .3, x + s * .45, y + s * .2), fill="white")
            x += s * 2.1 + rnd.random() * 6


def glow(im, cx, cy, r, alpha=170):
    g = Image.new("L", im.size, 0)
    ImageDraw.Draw(g).ellipse((cx - r, cy - r, cx + r, cy + r), fill=alpha)
    g = g.filter(ImageFilter.GaussianBlur(r * .35))
    im.paste(Image.new("RGB", im.size, "#ffd46a"), (0, 0), g)


def character(im, name, cx, base_y, scale=1.0, expr="neutral", pose="idle",
              glowing=False, blink=False, look=0.0, stat=None):
    hoodie, pants, hat, hat_c = CAST.get(name, CAST["stranger"])
    d = ImageDraw.Draw(im)
    s = scale
    head_r = 72 * s
    torso_w, torso_h = 104 * s, 120 * s
    leg_h = 110 * s
    hip_y = base_y - leg_h
    sh_y = hip_y - torso_h
    head_cy = sh_y - head_r * .78
    if glowing:
        glow(im, cx, head_cy, head_r * 1.9)
        d = ImageDraw.Draw(im)
    # legs + shoes
    for dx in (-torso_w * .22, torso_w * .22):
        rr(d, (cx + dx - 13 * s, hip_y - 8, cx + dx + 13 * s, base_y), int(10 * s), pants)
        d.ellipse((cx + dx - 26 * s, base_y - 14 * s, cx + dx + 22 * s, base_y + 8 * s), fill="#fafafa")
    # arms
    arm_w = int(22 * s)
    sx_l, sx_r = cx - torso_w / 2 + 10 * s, cx + torso_w / 2 - 10 * s
    sy = sh_y + 18 * s
    ends = {
        "idle":  ((sx_l - 18 * s, hip_y + 10 * s), (sx_r + 18 * s, hip_y + 10 * s)),
        "wave":  ((sx_l - 18 * s, hip_y + 10 * s), (sx_r + 55 * s, sh_y - 70 * s)),
        "cheer": ((sx_l - 55 * s, sh_y - 75 * s), (sx_r + 55 * s, sh_y - 75 * s)),
        "shrug": ((sx_l - 60 * s, sh_y - 5 * s), (sx_r + 60 * s, sh_y - 5 * s)),
        "point": ((sx_l - 18 * s, hip_y + 10 * s), (sx_r + 95 * s, sh_y + 5 * s)),
    }.get(pose, None) or ((sx_l - 18 * s, hip_y), (sx_r + 18 * s, hip_y))
    for (sx, (ex, ey)) in ((sx_l, ends[0]), (sx_r, ends[1])):
        d.line((sx, sy, ex, ey), fill=hoodie, width=arm_w)
        d.ellipse((sx - arm_w / 2, sy - arm_w / 2, sx + arm_w / 2, sy + arm_w / 2), fill=hoodie)
        d.ellipse((ex - 15 * s, ey - 15 * s, ex + 15 * s, ey + 15 * s), fill="#151515")
    # torso
    rr(d, (cx - torso_w / 2, sh_y, cx + torso_w / 2, hip_y + 6), int(26 * s), hoodie)
    rr(d, (cx - torso_w * .3, hip_y - torso_h * .38, cx + torso_w * .3, hip_y - 6 * s), int(10 * s),
       shade(hoodie, .88))
    for dx in (-10 * s, 10 * s):
        d.line((cx + dx, sh_y + 4, cx + dx, sh_y + 38 * s), fill="#fafafa", width=max(2, int(4 * s)))
    # hair behind head
    if hat == "long":
        rr(d, (cx - head_r * 1.08, head_cy - head_r * .9, cx + head_r * 1.08, head_cy + head_r * 1.35),
           int(head_r * .7), hat_c)
    # head (black ball with sheen)
    d.ellipse((cx - head_r, head_cy - head_r, cx + head_r, head_cy + head_r), fill="#141414")
    d.ellipse((cx - head_r * .62, head_cy - head_r * .82, cx - head_r * .05, head_cy - head_r * .42),
              fill="#2c2c2c")
    # face
    ex_off, ew, eh = head_r * .33, head_r * .3, head_r * .4
    ey = head_cy - head_r * .05
    lx = look * ew * .35
    for sgn in (-1, 1):
        ex_ = cx + sgn * ex_off + head_r * .08
        big = 1.25 if expr == "shock" else 1.0
        if blink:
            d.line((ex_ - ew, ey, ex_ + ew, ey), fill="white", width=max(3, int(5 * s)))
            continue
        d.ellipse((ex_ - ew * big, ey - eh * big, ex_ + ew * big, ey + eh * big), fill="white")
        pr = ew * (.38 if expr == "shock" else .55)
        px, py = ex_ + lx, ey + (eh * .1 if expr != "sad" else eh * .25)
        d.ellipse((px - pr, py - pr, px + pr, py + pr), fill="#111")
        d.ellipse((px - pr * .2, py - pr * .7, px + pr * .3, py - pr * .2), fill="white")
        if expr in ("smug",):     # heavy lids
            d.rectangle((ex_ - ew - 2, ey - eh - 2, ex_ + ew + 2, ey - eh * .15), fill="#141414")
        if expr in ("worried", "sad"):
            d.line((ex_ - ew * .9, ey - eh * (1.2 if sgn < 0 else 1.5), ex_ + ew * .9,
                    ey - eh * (1.5 if sgn < 0 else 1.2)), fill="white", width=max(2, int(4 * s)))
    my = head_cy + head_r * .52
    mw = head_r * .32
    if expr in ("smile", "happy"):
        d.arc((cx - mw, my - mw * .9, cx + mw, my + mw * .5), 20, 160, fill="white", width=max(3, int(6 * s)))
    elif expr == "smug":
        d.arc((cx - mw * .2, my - mw * .9, cx + mw * 1.1, my + mw * .3), 20, 130, fill="white",
              width=max(3, int(6 * s)))
    elif expr == "shock":
        d.ellipse((cx - mw * .4, my - mw * .35, cx + mw * .4, my + mw * .55), fill="#d94b5b")
    elif expr in ("sad", "worried"):
        d.arc((cx - mw * .7, my, cx + mw * .7, my + mw * .9), 200, 340, fill="white", width=max(3, int(5 * s)))
        if expr == "sad":
            d.ellipse((cx + ex_off + ew * .3, ey + eh * 1.1, cx + ex_off + ew * .8, ey + eh * 1.8), fill="#6ec6ff")
    else:
        d.line((cx - mw * .5, my + 4, cx + mw * .5, my + 4), fill="white", width=max(3, int(5 * s)))
    if expr in ("happy", "smile"):
        for sgn in (-1, 1):
            bx = cx + sgn * head_r * .62
            d.ellipse((bx - 14 * s, my - 14 * s, bx + 14 * s, my + 2 * s), fill="#c8506e")
    # hats / hair
    if hat == "cap":
        d.chord((cx - head_r * 1.02, head_cy - head_r * 1.08, cx + head_r * 1.02, head_cy + head_r * .55),
                180, 360, fill=hat_c)
        rr(d, (cx - head_r * 1.05, head_cy - head_r * .3, cx + head_r * 1.25, head_cy - head_r * .14),
           int(6 * s), shade(hat_c, .8))
        d.ellipse((cx - 7 * s, head_cy - head_r * .8, cx + 7 * s, head_cy - head_r * .65), fill="white")
    elif hat == "beanie":
        d.chord((cx - head_r * 1.02, head_cy - head_r * 1.1, cx + head_r * 1.02, head_cy + head_r * .5),
                180, 360, fill=hat_c)
        rr(d, (cx - head_r * 1.04, head_cy - head_r * .42, cx + head_r * 1.04, head_cy - head_r * .2),
           int(8 * s), shade(hat_c, 1.15))
    elif hat in ("hair", "long"):
        d.chord((cx - head_r * 1.0, head_cy - head_r * 1.06, cx + head_r * 1.0, head_cy + head_r * .3),
                190, 350, fill=hat_c)
    elif hat == "bun":
        d.ellipse((cx - head_r * .4, head_cy - head_r * 1.45, cx + head_r * .4, head_cy - head_r * .75), fill=hat_c)
        d.chord((cx - head_r, head_cy - head_r * 1.04, cx + head_r, head_cy + head_r * .3), 190, 350, fill=hat_c)
    if stat:
        label, val = stat
        f1, f2 = ImageFont.truetype(FONT_B, int(15 * max(s, .7))), ImageFont.truetype(FONT_B, int(26 * max(s, .7)))
        bw, bh = 200 * max(s, .7), 46 * max(s, .7)
        bx, by = cx - bw / 2, head_cy - head_r - bh - 40 * s
        rr(d, (bx, by, bx + bw, by + bh), 10, "#1e2233")
        d.text((bx + 12, by + bh / 2), label, font=f1, fill="#c9d1ff", anchor="lm")
        d.text((bx + bw - 12, by + bh / 2), str(val), font=f2, fill="#ffd46a", anchor="rm")
    return head_cy


# ---------------------------------------------------------------- story parsing
def parse(path):
    shots, bg, cast, stats = [], "classroom", [], {}
    for raw in open(path, encoding="utf-8"):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("@bg"):
            bg = line.split()[1]
        elif line.startswith("@cast"):
            cast, stats = [], {}
            for tok in line.split()[1:]:
                p = tok.split(":")
                cast.append({"name": p[0],
                             "expr": next((x for x in p[1:] if x in ("neutral", "smile", "smug", "shock", "sad",
                                                                       "happy", "worried")), "neutral"),
                             "pose": next((x for x in p[1:] if x in ("idle", "wave", "cheer", "shrug", "point")),
                                          "idle"),
                             "glow": "glow" in p[1:]})
        elif line.startswith("@stat"):
            _, who, label, val = line.split(maxsplit=3)
            stats[who] = (label, val)
        elif line.startswith("@pause"):
            shots.append({"bg": bg, "cast": list(cast), "stats": dict(stats), "text": "", "big": "",
                          "pause": float(line.split()[1])})
        else:
            text, _, big = line.partition("||")
            shots.append({"bg": bg, "cast": list(cast), "stats": dict(stats), "text": text.strip(),
                          "big": big.strip(), "pause": 0})
    return shots


# ---------------------------------------------------------------- audio
def tts(text, voice, out):
    subprocess.run([sys.executable, "-m", "piper", "-m", voice, "-f", out, "--sentence-silence", "0.1"],
                   input=text.encode(), capture_output=True, check=True)


def wav_dur(p):
    with wave.open(p) as w:
        return w.getnframes() / w.getframerate()


# ---------------------------------------------------------------- render
def layout(cast):
    n = len(cast)
    if n == 0:
        return []
    xs = [CW * (0.5 + (i - (n - 1) / 2) * min(.22, .7 / max(n - 1, 1))) for i in range(n)]
    return xs


def build_scene(shot, idx):
    """Return (static_image_eyes_open, static_image_blink, focus_point)."""
    imgs = []
    for blink in (False, True):
        im = background(shot["bg"], hash(shot["bg"]) % 1000)
        cast = [c for c in shot["cast"] if c["name"] != "crowd"]
        if any(c["name"] == "crowd" for c in shot["cast"]):
            crowd(im, int(CH * .5), rows=4, seed=idx)
        xs = layout(cast)
        heads = []
        base_y = CH * .93
        for i, (c, x) in enumerate(zip(cast, xs)):
            look = 0.0 if len(cast) == 1 else (1.0 if x < CW / 2 else -1.0)
            hy = character(im, c["name"], x, base_y, scale=1.3 if len(cast) <= 3 else 1.1, expr=c["expr"], pose=c["pose"],
                           glowing=c["glow"], blink=blink, look=look, stat=shot["stats"].get(c["name"]))
            heads.append((x, hy))
        imgs.append(im)
    return imgs[0], imgs[1], heads


def camera_box(kind, heads, t):
    """Crop box on the canvas. kind: wide | close:i | push."""
    if kind.startswith("close") and heads:
        i = int(kind.split(":")[1]) % len(heads)
        hx, hy = heads[i]
        z = 0.55 - 0.03 * t
        w, h = CW * z, CH * z
        x = min(max(hx - w / 2, 0), CW - w)
        y = min(max(hy - h * .42, 0), CH - h)
        return (x, y, x + w, y + h)
    z = 0.92 - 0.06 * t        # slow push in
    w, h = CW * z, CH * z
    x, y = (CW - w) / 2, (CH - h) * .55
    return (x, y, x + w, y + h)


def big_text(frame, text):
    d = ImageDraw.Draw(frame)
    size = 92 if len(text) < 14 else 64
    f = ImageFont.truetype(FONT_B, size)
    d.text((W / 2, H * .17), text, font=f, fill="#ffffff", anchor="mm", stroke_width=10, stroke_fill="#1a1030")


def subtitle(frame, text):
    d = ImageDraw.Draw(frame)
    f = ImageFont.truetype(FONT_B, 30)
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        if d.textlength(cur + " " + w_, font=f) > W * .8:
            lines.append(cur)
            cur = w_
        else:
            cur = (cur + " " + w_).strip()
    lines.append(cur)
    y = H - 40 - 40 * len(lines)
    for ln in lines:
        d.text((W / 2, y), ln, font=f, fill="white", anchor="mm", stroke_width=5, stroke_fill="black")
        y += 40


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("story")
    ap.add_argument("out")
    ap.add_argument("--voice", required=True)
    ap.add_argument("--limit", type=int, default=0, help="render only first N shots")
    ap.add_argument("--subs", action="store_true", help="burn subtitles")
    ap.add_argument("--music", help="optional background music file (mixed at -22 dB)")
    a = ap.parse_args()

    shots = parse(a.story)
    if a.limit:
        shots = shots[:a.limit]
    tmp = tempfile.mkdtemp(prefix="whatif_")
    print(f"{len(shots)} shots -> {tmp}")

    # 1. voice
    durs = []
    for i, s in enumerate(shots):
        p = os.path.join(tmp, f"v{i:04d}.wav")
        if s["text"]:
            tts(s["text"], a.voice, p)
            durs.append(wav_dur(p) + 0.25)
        else:
            durs.append(s["pause"])
    # 2. audio track
    lst = os.path.join(tmp, "a.txt")
    with open(lst, "w") as f:
        for i, s in enumerate(shots):
            seg = os.path.join(tmp, f"s{i:04d}.wav")
            src = ["-i", os.path.join(tmp, f"v{i:04d}.wav")] if s["text"] else \
                ["-f", "lavfi", "-i", "anullsrc=r=22050:cl=mono"]
            subprocess.run(["ffmpeg", "-v", "error", "-y", *src, "-af", "apad", "-t", f"{durs[i]:.3f}",
                            "-ar", "22050", "-ac", "1", seg], check=True)
            f.write(f"file '{seg}'\n")
    voice = os.path.join(tmp, "voice.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, voice], check=True)

    # 3. video frames -> ffmpeg pipe
    silent = os.path.join(tmp, "video.mp4")
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                            "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset",
                            "medium", "-crf", "20", "-pix_fmt", "yuv420p", silent], stdin=subprocess.PIPE)
    cache_key, cache = None, None
    run_idx = 0
    for i, s in enumerate(shots):
        key = (s["bg"], tuple((c["name"], c["expr"], c["pose"], c["glow"]) for c in s["cast"]),
               tuple(sorted(s["stats"].items())))
        if key != cache_key:
            cache, cache_key, run_idx = build_scene(s, i), key, 0
        else:
            run_idx += 1
        open_im, blink_im, heads = cache
        # alternate framing every sentence (= a cut every ~2.5 s, like the original)
        if run_idx == 0 or not heads:
            cam = "wide"
        else:
            cam = f"close:{(run_idx - 1)}" if run_idx % 2 else "wide"
        n = max(1, int(round(durs[i] * FPS)))
        for k in range(n):
            t = k / n
            src = blink_im if (k % 70) in (60, 61, 62) else open_im
            box = camera_box(cam, heads, t)
            fr = src.resize((W, H), Image.BILINEAR, box=box)
            if s["big"]:
                big_text(fr, s["big"])
            if a.subs and s["text"]:
                subtitle(fr, s["text"])
            enc.stdin.write(fr.tobytes())
        print(f"  shot {i + 1}/{len(shots)} {durs[i]:.1f}s {cam}", flush=True)
    enc.stdin.close()
    enc.wait()

    # 4. mux + loudness normalise to YouTube's -14 LUFS
    inputs = ["-i", silent, "-i", voice]
    af = "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    if a.music:
        inputs += ["-stream_loop", "-1", "-i", a.music]
        af = "[2:a]volume=-22dB[m];[1:a][m]amix=inputs=2:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", af, "-map", "0:v", "-map", "[a]",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", a.out], check=True)
    print("done:", a.out, f"{sum(durs):.1f}s")


if __name__ == "__main__":
    main()
