"""10-second hook: "WHEN YOU ARE ABOUT TO GIVE UP" -> "THINK ABOUT HOW FAR YOU HAVE COME".

Night blizzard on a high snowy slope, an exhausted stickman; the camera pulls back from 6 m to
almost a kilometre, revealing the whole mountain. The path he walked lights up from the valley
to where he stands, with a red flag waiting on the summit. Terrain is a real heightfield (terrain.py).

    python3 story_hook.py [--preview] [--music path]
"""
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import numpy as np
from PIL import Image, ImageFilter

import audio
from engine import POSES, W, H, Canvas, Scene, Stick, build, clamp, ease, lerp, mix, pose, seg, walk_pose
from terrain import SUMMIT_XY, Terrain

P = POSES
DUR = 10.3
T_PULL = (4.8, 9.6)
T_TRAIL = (6.6, 9.3)

_T = None
_BD = None


def terrain():
    global _T, _BD
    if _T is None:
        _T = Terrain()
        # distant range for the close-up sky: the same massif mirrored, seen from far away
        tb = Terrain.__new__(Terrain)
        tb.H = _T.H[:, ::-1].copy(); tb.C = _T.C[:, ::-1].copy(); tb.D = _T.D
        img, dep = tb.render((600.0, -950.0, 230.0), math.pi / 2 + 0.08, 980.0, 900.0, fog_dist=1300.0,
                             exposure=0.9, detail=0.0, valley=1.0)
        m = np.where(np.isfinite(dep), np.clip((tb.last_h - 70) / 160.0, 0, 1), 0.0).astype(np.float32)
        _BD = (img.astype(np.float32), m)
    return _T


HERO_XY = (494.0, 556.0)
_SUM = None


def summit():
    global _SUM
    if _SUM is None:
        T = terrain()
        sx, sy = SUMMIT_XY
        win = T.H[int(sy) - 50:int(sy) + 50, int(sx) - 50:int(sx) + 50]
        j, i = np.unravel_index(np.argmax(win), win.shape)
        _SUM = (sx - 50 + i, sy - 50 + j, float(win[j, i]))
    return _SUM


def _trail(T):
    rnd = random.Random(8)
    start = np.array([452.0, 205.0])
    end = np.array(HERO_XY)
    pts = []
    n = 340
    for i in range(n + 1):
        f = i / n
        p = start + (end - start) * f
        sw = math.sin(f * math.pi * 7.0 + 0.6) * 26 * (1 - f) ** 0.7 + math.sin(f * 41) * 3
        p = p + np.array([sw, 0.0])
        pts.append(p)
    pts = np.array(pts)
    hz = T.height(pts[:, 0], pts[:, 1]) + 0.4
    return np.column_stack([pts, hz])


_TRAIL = None


def trail_pts():
    global _TRAIL
    if _TRAIL is None:
        _TRAIL = _trail(terrain())
    return _TRAIL


def camera(t):
    T = terrain()
    hx, hy = HERO_XY
    hz = float(T.height(hx, hy))
    sx, sy = SUMMIT_XY
    yaw_c = math.atan2(sy - hy, sx - hx) + 0.12
    # close-up: 6 m behind/below the hero, slow push-in while he struggles
    back = lerp(3.9, 3.4, ease(t / T_PULL[0]))
    cc = np.array([hx - math.cos(yaw_c) * back, hy - math.sin(yaw_c) * back, 0.0])
    cc[2] = float(T.height(cc[0], cc[1])) + 1.6
    cf = np.array([512.0, -170.0, 360.0])
    u = seg(t, *T_PULL)
    g = (math.exp(5.2 * u) - 1) / (math.exp(5.2) - 1)
    g = lerp(g, u, 0.12)
    cam = cc + (cf - cc) * g
    gmin = float(T.height(cam[0], cam[1])) + 1.2
    cam[2] = max(cam[2], gmin)
    yaw = lerp(yaw_c, math.pi / 2, ease(u))
    f = lerp(560.0, 900.0, ease(u))
    # horizon: keep the hero's feet low in frame at first, then frame the summit
    fx, fy = math.cos(yaw), math.sin(yaw)
    dh = max(0.5, (hx - cam[0]) * fx + (hy - cam[1]) * fy)
    hor1 = 1400 - (cam[2] - hz) / dh * f
    ds = max(1.0, (sx - cam[0]) * fx + (sy - cam[1]) * fy)
    hor2 = 660 - (cam[2] - summit()[2]) / ds * f
    hor = lerp(hor1, hor2, ease(clamp((u - 0.05) / 0.8)))
    return tuple(cam), yaw, hor, f, u


def hero_pose(t):
    if 1.9 < t < 3.6:
        tired = pose(t=50, h=24, ua1=44, la1=12, ua2=34, la2=6, th1=20, sh1=-16, th2=-12, sh2=-24)
        k = seg(t, 1.9, 2.3) * (1 - seg(t, 3.2, 3.6))
        p = mix(walk_pose(t * 3.0, 0.5), tired, k)
        p = dict(p)
        p["t"] += math.sin(t * 6) * 3 * k
        return p
    p = dict(walk_pose(t * 3.0, 0.55))
    p.update(t=24, h=20)
    p["ua1"] *= 0.35; p["ua2"] *= 0.35
    p["la1"] = p["ua1"] + 6; p["la2"] = p["ua2"] + 6
    return p


def draw_hook(c, t):
    T = terrain()
    s = c.s
    cam, yaw, hor, f, u = camera(t)
    exposure = lerp(1.18, 0.8, ease(u))
    img, dep = T.render(cam, yaw, hor, f, exposure=exposure, backdrop=_BD, backdrop_a=1 - seg(u, 0.0, 0.3),
                        fog_dist=lerp(900, 1500, u), detail=1.0)
    frame = Image.fromarray(img).resize((W * s, H * s), Image.BILINEAR)
    c.img.paste(frame)

    # --- footprints + glowing trail
    tp = trail_pts()
    proj = T.project(cam, yaw, hor, f, tp)

    def visible(sx_, sy_, d_):
        xi, yi = int(sx_), int(sy_)
        if d_ <= 0 or xi < 0 or yi < 0 or xi >= W or yi >= H:
            return False
        return dep[yi, xi] >= d_ * 0.985 - 0.5

    hx, hy = HERO_XY
    # footprints just below the hero (close-up)
    if u < 0.4:
        a = int(200 * (1 - u / 0.4))
        for i in range(len(tp) - 2, max(0, len(tp) - 60), -2):
            sx_, sy_, d_ = proj[i]
            if d_ > 2.4 and visible(sx_, sy_, d_):
                r = 0.16 / d_ * f
                c.ellipse(sx_ + (6 if i % 4 else -6) / d_ * f * 0.05, sy_, r, r * 0.35, (110, 120, 150, a))
    # trail lights up from the valley to the hero
    prog = seg(t, *T_TRAIL)
    if prog > 0:
        n_on = int(len(tp) * prog)
        glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gc = Canvas(glow, 1)
        core = []
        for i in range(1, n_on):
            a_, b_ = proj[i - 1], proj[i]
            if a_[2] > 1 and b_[2] > 1 and visible(*b_):
                core.append(((a_[0], a_[1]), (b_[0], b_[1])))
        for (p0, p1) in core:
            gc.line([p0, p1], (255, 170, 80, 255), 7, False)
        glow = glow.filter(ImageFilter.GaussianBlur(6))
        gl2 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        g2 = Canvas(gl2, 1)
        for (p0, p1) in core:
            g2.line([p0, p1], (255, 226, 160, 255), 2.4, False)
        if n_on < len(tp) and core:  # bright spark at the tip
            g2.circle(core[-1][1][0], core[-1][1][1], 6, (255, 245, 220, 255))
        lay = Image.alpha_composite(glow, gl2).resize((W * s, H * s), Image.BILINEAR)
        c.img.paste(lay, (0, 0), lay)

    # --- summit flag
    sx, sy, sz = summit()
    fp = T.project(cam, yaw, hor, f, [(sx, sy, sz), (sx, sy, sz + 7.0)])
    if fp[0][2] > 0 and visible(fp[0][0], fp[0][1] + 2, fp[0][2]):
        (x0, y0, d0), (x1, y1, _) = fp
        pl = max(10.0, y0 - y1)
        x1, y1 = x0, y0 - pl
        c.line([(x0, y0), (x1, y1)], (220, 220, 230), max(1.5, 0.08 / d0 * f))
        fw = pl * 0.6
        a = 0.4 + 0.6 * ease(u)
        for r_, al in ((28, 40), (16, 70)):
            c.circle(x1 + fw * 0.4, y1 + fw * 0.25, r_ * max(0.5, pl / 30), (255, 60, 50, int(al * a)))
        wv = math.sin(t * 7) * fw * 0.12
        c.poly([(x1, y1), (x1 + fw, y1 + fw * 0.22 + wv), (x1, y1 + fw * 0.45)], (230, 50, 46))

    # --- hero
    hz = float(T.height(hx, hy))
    (hsx, hsy, hd), = T.project(cam, yaw, hor, f, [(hx, hy, hz)])
    if hd > 0:
        px_h = 1.8 / hd * f
        sc = px_h / 410.0
        if sc > 0.05:
            st = Stick(hsx, hsy, 1, sc, gloves=None)
            st.draw(c, hero_pose(t), shadow=True)
        k = seg(u, 0.35, 0.65)
        if k > 0:
            for r_, al in ((22, 50), (10, 110)):
                c.circle(hsx, hsy - 4, r_, (255, 230, 180, int(al * k)))
            c.circle(hsx, hsy - 4, 3, (255, 255, 255, int(255 * k)))

    # --- blizzard: more snow and wind at the start, calmer as we pull away
    storm = lerp(1.0, 0.35, ease(u))
    rnd = random.Random(12)
    wind = 160 + 60 * math.sin(t * 0.9)
    for i in range(int(420 * storm)):
        depth = rnd.random() ** 1.6
        sp = 120 + depth * 420
        x = (rnd.random() * (W + 300) + t * wind * (0.4 + depth)) % (W + 300) - 150
        y = (rnd.random() * H + t * sp) % H
        r = 0.9 + depth ** 2 * 3.6
        a = int((90 + depth * 150) * storm)
        x += math.sin(t * 2 + i) * 8
        c.line([(x, y), (x - wind * 0.012 * (1 + depth * 2), y - sp * 0.012 * (1 + depth * 2))], (236, 240, 255, a), r * 2, True)
    # big out-of-focus flakes close to the lens
    for i in range(int(9 * storm)):
        x = (rnd.random() * W + t * 420) % (W + 200) - 100
        y = (rnd.random() * H + t * 520) % H
        c.circle(x, y, 8 + rnd.random() * 8, (240, 244, 255, int(40 * storm)))


def title(c, txt, y, t, a, b, size=28, fade=0.35):
    k = clamp((t - a) / fade) * (1 - clamp((t - b + fade) / fade))
    if k <= 0:
        return
    for i, ln in enumerate(txt.split("\n")):
        c.text(W / 2 + 1.5, y + i * size * 1.6 + 2, " ".join(ln), size, (0, 0, 0, int(120 * k)))
        c.text(W / 2, y + i * size * 1.6, " ".join(ln), size, (245, 245, 250, int(255 * k)))


def overlay(c, t):
    title(c, "WHEN YOU ARE\nABOUT TO GIVE UP", 330, t, 0.2, 4.9, 30)
    title(c, "THINK ABOUT HOW FAR\nYOU HAVE COME", 330, t, 5.2, 99, 30)


def bg_black(base, s):
    pass


def chunk(i, n):
    a, b = DUR * i / n, DUR * (i + 1) / n
    a = round(a * 30) / 30
    b = round(b * 30) / 30

    def d(c, t, a=a):
        draw_hook(c, t + a)

    def o(c, t, a=a):
        overlay(c, t + a)

    return Scene(f"hook{i}", b - a, bg_black, d, zoom=(1.0, 1.0), overlay=o, vig=False,
                 fade_in=0.0, fade_out=0.25 if i == n - 1 else 0.0)


SCENES = [chunk(i, 4) for i in range(4)]
MUSIC = None


def make_audio(path, total):
    ev = [("rain", 0.0, {"dur": 10.3, "vel": 0.55}), ("crowd", 0.0, {"dur": 6.0, "vel": 0.25}),
          ("whoosh", 4.7, {"dur": 2.2, "vel": 0.7}), ("boom", 5.0, {"vel": 0.3}),
          ("bell", T_TRAIL[0], {"vel": 0.18}), ("boom", 9.3, {"vel": 0.25})]
    if MUSIC:
        import story_startup
        story_startup.MUSIC = MUSIC
        return story_startup.music_mix(path, total, ev)
    return audio.make(path, total, [(0, 5.0, "sad"), (5.0, total, "resolve")], ev)


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    os.chdir(here)
    if "--music" in sys.argv:
        MUSIC = os.path.abspath(sys.argv[sys.argv.index("--music") + 1])
    build("story_hook", SCENES, make_audio, out_dir=os.path.join(here, "out_hook"), preview="--preview" in sys.argv)
