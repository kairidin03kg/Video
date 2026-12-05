"""Small 2D render engine: easing, camera, stickman rig, text, particles, glow."""
import math, random
import cairo
import numpy as np

W, H, FPS = 1080, 1920, 30


# ---------------------------------------------------------------- math utils
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def lerp(a, b, t):
    return a + (b - a) * t


def seg(t, a, b):
    """0..1 progress of t inside [a,b]"""
    if b == a:
        return 1.0 if t >= b else 0.0
    return clamp((t - a) / (b - a))


def smooth(x):
    x = clamp(x)
    return x * x * (3 - 2 * x)


def ease_out(x, p=3):
    x = clamp(x)
    return 1 - (1 - x) ** p


def ease_in(x, p=2):
    x = clamp(x)
    return x ** p


def ease_io(x):
    x = clamp(x)
    return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def back_out(x, s=1.7):
    x = clamp(x) - 1
    return x * x * ((s + 1) * x + s) + 1


def lerpc(c1, c2, t):
    return tuple(lerp(a, b, t) for a, b in zip(c1, c2))


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


# ---------------------------------------------------------------- camera
class Cam:
    def __init__(self, cx, cy, zoom=1.0, rot=0.0):
        self.cx, self.cy, self.zoom, self.rot = cx, cy, zoom, rot

    def apply(self, ctx, shake=(0, 0)):
        ctx.translate(W / 2 + shake[0], H / 2 + shake[1])
        if self.rot:
            ctx.rotate(self.rot)
        ctx.scale(self.zoom, self.zoom)
        ctx.translate(-self.cx, -self.cy)


def shake_at(t, events, amp=14, dur=0.45, freq=31.0):
    """camera shake offset from a list of (time, strength) events"""
    sx = sy = 0.0
    for te, s in events:
        d = t - te
        if 0 <= d < dur:
            k = (1 - d / dur) ** 2 * amp * s
            sx += math.sin(d * freq * 6.28 + te) * k
            sy += math.cos(d * freq * 5.1 + te * 3) * k
    return sx, sy


# ---------------------------------------------------------------- stickman rig
BASE = dict(lean=2, head=0, sa_b=-10, ea_b=12, sa_f=10, ea_f=12,
            ha_b=-4, ka_b=5, ha_f=4, ka_f=5)


def P(**kw):
    p = dict(BASE)
    p.update(kw)
    return p


def mix(p, q, t):
    return {k: lerp(p[k], q[k], t) for k in p}


def _d(a, f):
    r = math.radians(a)
    return (f * math.sin(r), math.cos(r))


def joints(p, U, f):
    lean = math.radians(p['lean'])
    up = (f * math.sin(lean), -math.cos(lean))
    T = 0.80 * U
    neck = (up[0] * T, up[1] * T)
    sh = (up[0] * T * 0.86, up[1] * T * 0.86)
    hl = math.radians(p['lean'] + p['head'])
    hd = (f * math.sin(hl), -math.cos(hl))
    head = (neck[0] + hd[0] * 0.33 * U, neck[1] + hd[1] * 0.33 * U)
    J = dict(hip=(0, 0), neck=neck, sh=sh, head=head)
    for s in 'bf':
        da = _d(p['sa_' + s], f)
        e = (sh[0] + da[0] * 0.42 * U, sh[1] + da[1] * 0.42 * U)
        db = _d(p['sa_' + s] + p['ea_' + s], f)
        h = (e[0] + db[0] * 0.40 * U, e[1] + db[1] * 0.40 * U)
        dk = _d(p['ha_' + s], f)
        k = (dk[0] * 0.50 * U, dk[1] * 0.50 * U)
        dl = _d(p['ha_' + s] - p['ka_' + s], f)
        ft = (k[0] + dl[0] * 0.50 * U, k[1] + dl[1] * 0.50 * U)
        J['el_' + s], J['ha_' + s], J['kn_' + s], J['ft_' + s] = e, h, k, ft
    return J


def foot_drop(p, U, f=1):
    J = joints(p, U, f)
    return max(J['ft_b'][1], J['ft_f'][1])


def _poly(ctx, pts, w, col, a=1.0):
    ctx.set_line_width(w)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    ctx.set_line_join(cairo.LINE_JOIN_ROUND)
    ctx.set_source_rgba(*col, a)
    ctx.move_to(*pts[0])
    for q in pts[1:]:
        ctx.line_to(*q)
    ctx.stroke()


class Stick:
    """draws a stickman: white limbs, dark outline, darker far-side limbs"""

    def __init__(self, U, body=(0.97, 0.97, 0.97), line=(0.06, 0.06, 0.08)):
        self.U, self.body, self.line = U, body, line

    def place(self, p, x, ground, f=1, mode='feet'):
        if mode == 'feet':
            return x, ground - foot_drop(p, self.U, f)
        return x, ground - 0.10 * self.U  # sitting on hip

    def shadow(self, ctx, x, ground, k=1.0, a=0.38):
        U = self.U
        ctx.save()
        ctx.translate(x, ground)
        ctx.scale(1, 0.16)
        g = cairo.RadialGradient(0, 0, 0, 0, 0, 0.75 * U * k)
        g.add_color_stop_rgba(0, 0, 0, 0, a)
        g.add_color_stop_rgba(1, 0, 0, 0, 0)
        ctx.set_source(g)
        ctx.arc(0, 0, 0.75 * U * k, 0, 6.29)
        ctx.fill()
        ctx.restore()

    def draw(self, ctx, p, x, y, f=1, alpha=1.0, prop=None, glow=0.0):
        U = self.U
        J = joints(p, U, f)
        ctx.save()
        ctx.translate(x, y)
        if glow > 0:
            g = cairo.RadialGradient(0, -0.6 * U, 0, 0, -0.6 * U, 2.6 * U)
            g.add_color_stop_rgba(0, 1, 0.85, 0.5, 0.45 * glow)
            g.add_color_stop_rgba(1, 1, 0.85, 0.5, 0)
            ctx.set_source(g)
            ctx.paint()
        lw, ow = 0.17 * U, 0.245 * U
        far = tuple(c * 0.72 for c in self.body)

        def limb(pts, col):
            # 3D 'cylinder' look: dark outline, shaded body, bright core, specular line
            _poly(ctx, pts, ow, self.line, alpha)
            _poly(ctx, pts, lw, tuple(c * 0.74 for c in col), alpha)
            ctx.save()
            ctx.translate(-0.022 * U, -0.022 * U)
            _poly(ctx, pts, lw * 0.62, col, alpha)
            ctx.translate(-0.012 * U, -0.012 * U)
            _poly(ctx, pts, lw * 0.18, (1, 1, 1), alpha * 0.55)
            ctx.restore()

        if prop and prop.get('behind'):
            prop['fn'](ctx, J, f, U, alpha)
        limb([J['sh'], J['el_b'], J['ha_b']], far)
        limb([J['hip'], J['kn_b'], J['ft_b']], far)
        limb([J['hip'], J['neck']], self.body)
        limb([J['hip'], J['kn_f'], J['ft_f']], self.body)
        if prop and not prop.get('behind'):
            prop['fn'](ctx, J, f, U, alpha)
        limb([J['sh'], J['el_f'], J['ha_f']], self.body)
        # head (soft 3D sphere)
        hx, hy = J['head']
        R = 0.28 * U
        ctx.set_source_rgba(*self.line, alpha)
        ctx.arc(hx, hy, R + 0.04 * U, 0, 6.29)
        ctx.fill()
        g = cairo.RadialGradient(hx - 0.35 * R, hy - 0.4 * R, 0.05 * R, hx, hy, R * 1.05)
        g.add_color_stop_rgba(0, 1, 1, 1, alpha)
        g.add_color_stop_rgba(0.55, *[c * 0.93 for c in self.body], alpha)
        g.add_color_stop_rgba(1, *[c * 0.66 for c in self.body], alpha)
        ctx.set_source(g)
        ctx.arc(hx, hy, R, 0, 6.29)
        ctx.fill()
        ctx.restore()
        return J


# ---------------------------------------------------------------- poses
def walk(ph, A=26, lean=3, arm=22, tired=0.0):
    s, c = math.sin(ph * 6.2832), math.cos(ph * 6.2832)
    return P(lean=lean + tired * 22, head=tired * 18,
             ha_f=A * s, ha_b=-A * s,
             ka_f=6 + 48 * max(0, c) ** 1.4, ka_b=6 + 48 * max(0, -c) ** 1.4,
             sa_f=-arm * s * (1 - tired * 0.7) + tired * 12, ea_f=18 - tired * 10,
             sa_b=arm * s * (1 - tired * 0.7) + tired * 12, ea_b=18 - tired * 10)


def run(ph):
    s, c = math.sin(ph * 6.2832), math.cos(ph * 6.2832)
    return P(lean=16, head=-6, ha_f=48 * s + 8, ha_b=-48 * s + 8,
             ka_f=12 + 80 * max(0, c), ka_b=12 + 80 * max(0, -c),
             sa_f=-55 * s, ea_f=85, sa_b=55 * s, ea_b=85)


def breathe(t, base=None, k=1.0):
    p = dict(base or BASE)
    b = math.sin(t * 2.4) * k
    p['lean'] += b * 1.2
    p['sa_f'] += b * 2
    p['sa_b'] -= b * 2
    p['head'] += b * 1.5
    return p


SLUMP = P(lean=24, head=30, sa_f=6, ea_f=4, sa_b=2, ea_b=4, ha_f=14, ka_f=24, ha_b=6, ka_b=18)
STAND = P()
ARMS_UP = P(lean=-6, head=-22, sa_f=158, ea_f=8, sa_b=-158, ea_b=-8, ha_f=8, ka_f=4, ha_b=-8, ka_b=4)
LOOK_UP = P(lean=-9, head=-30, sa_f=4, ea_f=6, sa_b=-6, ea_b=6, ha_f=6, ha_b=-8)
HANDS_HEAD = P(lean=6, head=12, sa_f=150, ea_f=128, sa_b=-150, ea_b=-128, ha_f=6, ka_f=6, ha_b=-6, ka_b=6)
SIT = P(lean=-14, head=8, sa_f=30, ea_f=10, sa_b=-35, ea_b=10, ha_f=82, ka_f=50, ha_b=78, ka_b=70)
CROUCH = P(lean=28, head=-5, sa_f=-20, ea_f=30, sa_b=-35, ea_b=30, ha_f=60, ka_f=110, ha_b=40, ka_b=100)
TUCK = P(lean=12, head=-14, sa_f=150, ea_f=10, sa_b=130, ea_b=10, ha_f=70, ka_f=90, ha_b=50, ka_b=95)
BEND_PICK = P(lean=72, head=10, sa_f=8, ea_f=8, sa_b=-2, ea_b=8, ha_f=18, ka_f=40, ha_b=-6, ka_b=26)

DIG_REST = P(lean=12, head=6, sa_f=48, ea_f=-18, sa_b=44, ea_b=-14, ha_f=22, ka_f=16, ha_b=-18, ka_b=6)
DIG_UP = P(lean=-6, head=-8, sa_f=196, ea_f=-26, sa_b=192, ea_b=-24, ha_f=20, ka_f=12, ha_b=-20, ka_b=4)
DIG_HIT = P(lean=24, head=14, sa_f=70, ea_f=8, sa_b=66, ea_b=10, ha_f=28, ka_f=26, ha_b=-16, ka_b=4)


def dig(t, strikes):
    """pose for swinging a pickaxe; strikes are impact times"""
    for s in strikes:
        if s - 0.85 <= t < s - 0.18:
            return mix(DIG_REST, DIG_UP, ease_io(seg(t, s - 0.85, s - 0.18)))
        if s - 0.18 <= t < s:
            return mix(DIG_UP, DIG_HIT, ease_in(seg(t, s - 0.18, s), 2.2))
        if s <= t < s + 0.4:
            return mix(DIG_HIT, DIG_REST, ease_out(seg(t, s, s + 0.4)))
    return breathe(t, DIG_REST)


# ---------------------------------------------------------------- props
def pickaxe_fn(alpha_extra=1.0):
    def fn(ctx, J, f, U, alpha):
        hx, hy = J['ha_f']
        ex, ey = J['el_f']
        dx, dy = hx - ex, hy - ey
        L = math.hypot(dx, dy) or 1
        dx, dy = dx / L, dy / L
        a = (hx - dx * 0.2 * U, hy - dy * 0.2 * U)
        b = (hx + dx * 0.95 * U, hy + dy * 0.95 * U)
        draw_pickaxe(ctx, a, b, U, f, alpha * alpha_extra)
    return dict(fn=fn)


def draw_pickaxe(ctx, a, b, U, f, alpha=1.0):
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy) or 1
    dx, dy = dx / L, dy / L
    px, py = -dy, dx  # perpendicular
    _poly(ctx, [a, b], 0.15 * U, (0.06, 0.05, 0.05), alpha)
    _poly(ctx, [a, b], 0.08 * U, (0.55, 0.36, 0.2), alpha)
    hl = 0.48 * U
    p1 = (b[0] + px * hl - dx * 0.12 * U, b[1] + py * hl - dy * 0.12 * U)
    p2 = (b[0] - px * hl - dx * 0.12 * U, b[1] - py * hl - dy * 0.12 * U)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    for w, c in ((0.2 * U, (0.06, 0.06, 0.07)), (0.1 * U, (0.72, 0.74, 0.78))):
        ctx.set_line_width(w)
        ctx.set_source_rgba(*c, alpha)
        ctx.move_to(*p1)
        ctx.curve_to(b[0] + dx * 0.12 * U, b[1] + dy * 0.12 * U,
                     b[0] + dx * 0.12 * U, b[1] + dy * 0.12 * U, *p2)
        ctx.stroke()


def can_fn(tilt):
    def fn(ctx, J, f, U, alpha):
        hx, hy = J['ha_f']
        ctx.save()
        ctx.translate(hx, hy + 0.05 * U)
        ctx.rotate(math.radians(tilt) * f)
        ctx.scale(f, 1)
        ctx.set_line_width(0.06 * U)
        ctx.set_source_rgba(0.06, 0.06, 0.08, alpha)
        ctx.rectangle(-0.22 * U, 0.02 * U, 0.42 * U, 0.34 * U)
        ctx.fill()
        ctx.set_source_rgba(0.35, 0.62, 0.55, alpha)
        ctx.rectangle(-0.19 * U, 0.05 * U, 0.36 * U, 0.28 * U)
        ctx.fill()
        ctx.set_source_rgba(0.06, 0.06, 0.08, alpha)
        ctx.set_line_width(0.1 * U)
        ctx.move_to(0.18 * U, 0.25 * U)
        ctx.line_to(0.5 * U, 0.02 * U)
        ctx.stroke()
        ctx.set_source_rgba(0.35, 0.62, 0.55, alpha)
        ctx.set_line_width(0.05 * U)
        ctx.move_to(0.18 * U, 0.25 * U)
        ctx.line_to(0.5 * U, 0.02 * U)
        ctx.stroke()
        ctx.restore()
    return dict(fn=fn)


# ---------------------------------------------------------------- text
FONT = 'Inter'


def text_w(ctx, s, size, sp):
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    w = 0
    for ch in s:
        w += ctx.text_extents(ch).x_advance + sp
    return w - sp


def text_c(ctx, s, cx, y, size=44, sp=5, col=(1, 1, 1), a=1.0, shadow=True):
    ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    ctx.set_font_size(size)
    w = text_w(ctx, s, size, sp)
    for pas in ((0.0, 0.0, 0.0, 0.55 * a, 3), (*col, a, 0)) if shadow else ((*col, a, 0),):
        x = cx - w / 2
        ctx.set_source_rgba(*pas[:4])
        for ch in s:
            ctx.move_to(x + pas[4] * 0.0, y + pas[4])
            ctx.show_text(ch)
            x += ctx.text_extents(ch).x_advance + sp


def caption(ctx, lines, now, t_in, t_out=1e9, y=318, size=44, sp=5, lh=1.32, col=(1, 1, 1)):
    if now < t_in or now > t_out:
        return
    a = ease_out(seg(now, t_in, t_in + 0.22)) * (1 - seg(now, t_out - 0.16, t_out))
    dy = (1 - ease_out(seg(now, t_in, t_in + 0.3))) * 18
    for i, s in enumerate(lines):
        text_c(ctx, s, W / 2, y + dy + i * size * lh, size, sp, col, a)


# ---------------------------------------------------------------- fx helpers
def glow(ctx, x, y, r, col, a, op=cairo.OPERATOR_SCREEN):
    if a <= 0:
        return
    ctx.save()
    ctx.set_operator(op)
    g = cairo.RadialGradient(x, y, 0, x, y, r)
    g.add_color_stop_rgba(0, *col, a)
    g.add_color_stop_rgba(0.35, *col, a * 0.45)
    g.add_color_stop_rgba(1, *col, 0)
    ctx.set_source(g)
    ctx.arc(x, y, r, 0, 6.2832)
    ctx.fill()
    ctx.restore()


def sparkle(ctx, x, y, r, a, col=(1, 1, 1)):
    if a <= 0:
        return
    ctx.save()
    ctx.set_source_rgba(*col, a)
    ctx.move_to(x, y - r)
    ctx.curve_to(x, y, x, y, x + r, y)
    ctx.curve_to(x, y, x, y, x, y + r)
    ctx.curve_to(x, y, x, y, x - r, y)
    ctx.curve_to(x, y, x, y, x, y - r)
    ctx.fill()
    ctx.restore()
    glow(ctx, x, y, r * 2.2, col, a * 0.5)


def debris(ctx, now, t0, origin, n, seed, col=(0.35, 0.3, 0.27), floor=None,
           vx=(-380, 120), vy=(-420, -80), size=(4, 11), g=1500, life=1.6, spin=True):
    """ballistic rock chips"""
    d = now - t0
    if d < 0 or d > life:
        return
    rnd = random.Random(seed)
    a = 1 - seg(d, life * 0.65, life)
    for i in range(n):
        ux, uy = rnd.uniform(*vx), rnd.uniform(*vy)
        s = rnd.uniform(*size)
        x = origin[0] + ux * d
        y = origin[1] + uy * d + 0.5 * g * d * d
        if floor is not None and y > floor - s * 0.5:
            # land & slide a little
            # time of landing
            A, B, C = 0.5 * g, uy, origin[1] - (floor - s * 0.5)
            disc = B * B - 4 * A * C
            tl = (-B + math.sqrt(max(disc, 0))) / (2 * A) if disc > 0 else d
            x = origin[0] + ux * tl + ux * 0.15 * min(d - tl, 0.2)
            y = floor - s * 0.5
        ctx.save()
        ctx.translate(x, y)
        if spin:
            ctx.rotate(d * rnd.uniform(-9, 9))
        ctx.set_source_rgba(0.05, 0.04, 0.04, a)
        ctx.rectangle(-s / 2 - 1.5, -s / 2 - 1.5, s + 3, s * 0.8 + 3)
        ctx.fill()
        sh = rnd.uniform(0.85, 1.25)
        ctx.set_source_rgba(min(col[0] * sh, 1), min(col[1] * sh, 1), min(col[2] * sh, 1), a)
        ctx.rectangle(-s / 2, -s / 2, s, s * 0.8)
        ctx.fill()
        ctx.restore()


def dust(ctx, now, t0, x, y, seed, n=10, spread=60, col=(0.8, 0.8, 0.85), life=0.9, a0=0.35):
    d = now - t0
    if d < 0 or d > life:
        return
    rnd = random.Random(seed)
    k = d / life
    for i in range(n):
        ang = rnd.uniform(math.pi * 1.05, math.pi * 1.95)
        sp = rnd.uniform(0.4, 1.0) * spread
        px = x + math.cos(ang) * sp * ease_out(k) * (2 if abs(math.cos(ang)) > 0.6 else 1)
        py = y + math.sin(ang) * sp * 0.35 * ease_out(k)
        r = rnd.uniform(8, 18) * (0.6 + k)
        ctx.set_source_rgba(*col, a0 * (1 - k))
        ctx.arc(px, py, r, 0, 6.29)
        ctx.fill()


_KEEP = []


def surf_from_np(arr_rgb):
    """numpy HxWx3 uint8 -> cairo ImageSurface"""
    h, w, _ = arr_rgb.shape
    buf = np.zeros((h, w, 4), np.uint8)
    buf[..., 0] = arr_rgb[..., 2]
    buf[..., 1] = arr_rgb[..., 1]
    buf[..., 2] = arr_rgb[..., 0]
    buf[..., 3] = 255
    s = cairo.ImageSurface.create_for_data(memoryview(buf).cast('B'), cairo.FORMAT_ARGB32, w, h, w * 4)
    _KEEP.append(buf)
    return s


def value_noise(h, w, scales=((8, 1.0), (24, 0.5), (70, 0.25), (200, 0.12)), seed=0):
    from scipy.ndimage import zoom
    rng = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    tot = 0
    for cells, amp in scales:
        gh, gw = max(2, int(h / w * cells)), cells
        g = rng.random((gh + 1, gw + 1)).astype(np.float32)
        z = zoom(g, ((h + 1) / (gh + 1) * 1.0001, (w + 1) / (gw + 1) * 1.0001), order=3)[:h, :w]
        out += z * amp
        tot += amp
    out /= tot
    out -= out.min()
    out /= out.max() + 1e-6
    return out
