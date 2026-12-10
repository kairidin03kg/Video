"""Эпизод 1 «Infinite IQ on a Deserted Island» — первая минута.
python3 make.py frames <dir> [start end]  -> SVG-кадры (30 fps)
Тайминг привязан к словам озвучки (audio/words.json)."""
import math, os, sys, random
import rig
from rig import figure, head_only, CHAR, CROWD

W, H = 1920, 1080
FPS = 30
DUR = 57.6

# ---------------- утилиты ----------------
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def eout(x): x = clamp(x); return 1 - (1 - x) ** 3
def back(x):
    x = clamp(x); c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def lerp(a, b, x): return a + (b - a) * x
def kf(t, keys, f=ease):
    if t <= keys[0][0]: return keys[0][1]
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t <= t1: return lerp(v0, v1, f((t - t0) / (t1 - t0)))
    return keys[-1][1]
def spring(t, t0, k=14, damp=5):
    """0 -> 1 с отскоком (для падающих/выпрыгивающих объектов)."""
    if t < t0: return 0.0
    d = t - t0
    return 1 - math.exp(-damp * d) * math.cos(k * d)
def shake(t, t0, amp, decay=6, freq=38, seed=1):
    if t < t0: return 0, 0
    a = amp * math.exp(-decay * (t - t0))
    return a * math.sin(freq * (t - t0) + seed), a * math.cos(freq * 1.3 * (t - t0) + seed * 2)
def rnd(seed): return random.Random(seed)

def cam(content, z=1.0, cx=W/2, cy=H/2, sx=0, sy=0, rotd=0):
    return (f'<g transform="translate({W/2+sx:.1f},{H/2+sy:.1f}) rotate({rotd:.2f}) scale({z:.4f}) translate({-cx:.1f},{-cy:.1f})">'
            f'{content}</g>')

def talk_state(t, rate=7.0, seed=0):
    """Открытие рта при речи: 1 (широко) / 2 (чуть) / 0."""
    v = math.sin(t * rate * 2 * math.pi + seed) + 0.6 * math.sin(t * rate * 3.7 + seed)
    return 1 if v > 0.5 else (2 if v > -0.4 else 0)

def bl(t, seed): return rig.blink_amount(t, seed)

# ---------------- графика текста ----------------
def plate_dark(text, x, y, t, t0, size=46):
    """Плашка DAY N / таймер: тёмная, моноширинный белый шрифт, выезжает с отскоком."""
    if t < t0: return ""
    s = back((t - t0) / 0.35)
    w = len(text) * size * 0.62 + 50
    return (f'<g transform="translate({x:.1f},{y:.1f}) scale({s:.3f})" filter="url(#tshadow)">'
            f'<rect x="{-w/2:.1f}" y="{-size*0.85:.1f}" width="{w:.1f}" height="{size*1.6:.1f}" rx="10" fill="#15161c" opacity=".92"/>'
            f'<text x="0" y="{size*0.33:.1f}" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="700" font-size="{size}" fill="#fff" letter-spacing="3">{text}</text></g>')

def pink_label(text, x, y, t, t0, size=40, arrow=None):
    """Подпись-указатель в розовой рамке (как FUSE 3: DEAD у конкурента)."""
    if t < t0: return ""
    s = back((t - t0) / 0.3)
    w = len(text) * size * 0.6 + 44
    a = ""
    if arrow:
        ax, ay = arrow
        a = f'<line x1="0" y1="{size*0.8:.1f}" x2="{ax:.1f}" y2="{ay:.1f}" stroke="#ff4f9a" stroke-width="6" stroke-linecap="round"/><circle cx="{ax:.1f}" cy="{ay:.1f}" r="9" fill="#ff4f9a"/>'
    return (f'<g transform="translate({x:.1f},{y:.1f}) scale({s:.3f})" filter="url(#tshadow)">{a}'
            f'<rect x="{-w/2:.1f}" y="{-size*0.8:.1f}" width="{w:.1f}" height="{size*1.55:.1f}" rx="8" fill="#fff" stroke="#ff4f9a" stroke-width="6"/>'
            f'<text x="0" y="{size*0.33:.1f}" text-anchor="middle" font-family="Luckiest Guy" font-size="{size}" fill="#25202a" letter-spacing="1">{text}</text></g>')

def hand_text(text, x, y, t, t0, size=88, color="#fff", anchor="start", rot=-3):
    """Рукописная подпись, как «NVIDIA» у конкурента."""
    if t < t0: return ""
    s = back((t - t0) / 0.3)
    return (f'<g transform="translate({x:.1f},{y:.1f}) rotate({rot}) scale({s:.3f})" filter="url(#tshadow)">'
            f'<text text-anchor="{anchor}" font-family="Caveat Brush" font-size="{size}" fill="{color}" stroke="#1a1a22" stroke-width="3" paint-order="stroke">{text}</text></g>')

def big_title(parts, x, y, t, t0, size=150):
    """Крупный заголовок: [(текст, цвет)], обводка + тень, выпрыгивает."""
    if t < t0: return ""
    s = back((t - t0) / 0.35)
    spans = "".join(f'<tspan fill="{c}">{txt}</tspan>' for txt, c in parts)
    return (f'<g transform="translate({x:.1f},{y:.1f}) scale({s:.3f}) rotate(-2)" filter="url(#tshadow)">'
            f'<text text-anchor="middle" font-family="Luckiest Guy" font-size="{size}" stroke="#16131c" stroke-width="16" stroke-linejoin="round" paint-order="stroke" letter-spacing="2">{spans}</text></g>')

def comic_burst(text, x, y, t, t0, dur=0.9, size=120, fill="#ffd23f"):
    if t < t0 or t > t0 + dur: return ""
    p = (t - t0) / dur
    s = back(p / 0.3) * (1 + 0.1 * p)
    op = 1 if p < 0.75 else (1 - p) / 0.25
    pts = " ".join(f"{math.cos(k*math.pi/9)*(230 if k%2==0 else 150):.0f},{math.sin(k*math.pi/9)*(150 if k%2==0 else 100):.0f}" for k in range(18))
    return (f'<g transform="translate({x},{y}) scale({s:.3f}) rotate(-6)" opacity="{op:.2f}"><polygon points="{pts}" fill="#fff" stroke="#16131c" stroke-width="8"/>'
            f'<text y="{size*0.35:.0f}" text-anchor="middle" font-family="Bangers" font-size="{size}" fill="{fill}" stroke="#16131c" stroke-width="7" paint-order="stroke" letter-spacing="4">{text}</text></g>')

def bubble(text, x, y, t, t0, size=46, tail=(-80, 90), w=None):
    if t < t0: return ""
    s = back((t - t0) / 0.3)
    w = w or len(text) * size * 0.58 + 70
    h = size * 1.9
    tx, ty = tail
    return (f'<g transform="translate({x},{y}) scale({s:.3f})" filter="url(#tshadow)">'
            f'<path d="M{-w*0.1:.0f},{h*0.4:.0f} L{tx},{ty} L{w*0.08:.0f},{h*0.4:.0f} Z" fill="#fff"/>'
            f'<rect x="{-w/2:.0f}" y="{-h/2:.0f}" width="{w:.0f}" height="{h:.0f}" rx="{h/2:.0f}" fill="#fff"/>'
            f'<text y="{size*0.36:.0f}" text-anchor="middle" font-family="Luckiest Guy" font-size="{size}" fill="#25202a">{text}</text></g>')

# ---------------- фоны и объекты ----------------
def sky(top="#3f9fe8", bot="#bfe6ff", gid="sk"):
    return (f'<defs><linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset="1" stop-color="{bot}"/></linearGradient></defs>'
            f'<rect x="-400" y="-400" width="{W+800}" height="{H+800}" fill="url(#{gid})"/>')

def cloud(x, y, s, op=1.0, col="#ffffff"):
    return (f'<g transform="translate({x:.1f},{y:.1f}) scale({s:.3f})" opacity="{op}">'
            f'<g fill="{col}"><circle cx="-70" cy="0" r="45"/><circle cx="-10" cy="-30" r="62"/><circle cx="60" cy="-8" r="48"/><circle cx="105" cy="12" r="32"/>'
            f'<rect x="-115" y="0" width="250" height="44" rx="22"/></g>'
            f'<rect x="-110" y="26" width="240" height="18" rx="9" fill="#d6e8f5" opacity=".7"/></g>')

def clouds(t, speed, seed, n, y0, y1, s0, s1, op=1.0, span=W + 900):
    r = rnd(seed); out = []
    for i in range(n):
        x0 = r.uniform(0, span); y = r.uniform(y0, y1); s = r.uniform(s0, s1)
        x = (x0 - speed * t) % span - 450
        out.append(cloud(x, y, s, op))
    return "".join(out)

def ocean(y, t, c1="#1f7fc4", c2="#0f4f8a", gid="oc", waves=True):
    out = [f'<defs><linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>',
           f'<rect x="-400" y="{y}" width="{W+800}" height="{H+600}" fill="url(#{gid})"/>']
    if waves:
        r = rnd(7)
        for i in range(26):
            wx = (r.uniform(-200, W + 200) + 25 * math.sin(t * 0.8 + i)) ; wy = r.uniform(y + 15, H + 100)
            ww = r.uniform(30, 90) * (0.5 + (wy - y) / 600)
            out.append(f'<path d="M{wx-ww:.0f},{wy:.0f} q{ww/2:.0f},{-8:.0f} {ww:.0f},0 q{ww/2:.0f},8 {ww:.0f},0" stroke="#ffffff" stroke-opacity=".35" stroke-width="3" fill="none"/>')
    return "".join(out)

def airplane(x, y, s, t, rotd=0, fire=0.0, door_open=False, smoke_dir=(-1, 0), sink=0.0, brand="#1f8a8f"):
    """Пассажирский самолёт сбоку, нос вправо. fire 0..1 — пламя у двигателя."""
    win = "".join(f'<circle cx="{wx}" cy="-14" r="10" fill="#2c4a6b"/><circle cx="{wx-3}" cy="-17" r="3" fill="#9fc6ea" opacity=".7"/>' for wx in range(-330, 300, 36))
    fl = ""
    if fire > 0:
        r = rnd(int(t * 20))
        flames = []
        for k in range(7):
            ln = (90 + 60 * r.random()) * fire; wd = 26 * r.uniform(0.6, 1.1)
            yy = 92 + r.uniform(-14, 14)
            flames.append(f'<path d="M-118,{yy-wd:.0f} Q{-118-ln*0.6:.0f},{yy-wd*1.4:.0f} {-118-ln:.0f},{yy:.0f} Q{-118-ln*0.6:.0f},{yy+wd*1.2:.0f} -118,{yy+wd:.0f} Z" '
                          f'fill="{["#ff3d1f","#ff7a1a","#ffb21a","#ffe27a"][k%4]}" opacity=".9"/>')
        smoke = []
        for k in range(10):
            ph = (t * 1.3 + k / 10) % 1
            sx = -150 - ph * 520; sy = 92 - ph * 60 + 18 * math.sin(k * 3.1 + t * 3)
            smoke.append(f'<circle cx="{sx:.0f}" cy="{sy:.0f}" r="{24 + ph*70:.0f}" fill="#3a3436" opacity="{0.55*(1-ph):.2f}"/>')
        fl = "".join(smoke) + "".join(flames) + f'<circle cx="-118" cy="92" r="{40*fire:.0f}" fill="#ffd36b" opacity=".35" filter="url(#blur8)"/>'
    door = ('<rect x="230" y="-58" width="62" height="100" rx="10" fill="#1d2330"/>' if door_open else
            '<rect x="230" y="-58" width="62" height="100" rx="10" fill="none" stroke="#b9c0ca" stroke-width="3"/>')
    body = (f'<path d="M-300,-55 L-430,-215 L-485,-215 L-440,-55 Z" fill="{brand}"/>'
            f'<text x="-440" y="-120" text-anchor="middle" font-family="Luckiest Guy" font-size="44" fill="#fff" transform="rotate(-12 -440 -120)">418</text>'
            f'<ellipse cx="-420" cy="-40" rx="95" ry="16" fill="#d8dee6"/>'
            f'<path d="M-460,-50 L360,-58 Q490,-52 500,4 Q490,58 360,62 L-440,48 Q-475,0 -460,-50 Z" fill="#f6f8fb" stroke="#b9c0ca" stroke-width="3"/>'
            f'<path d="M-455,18 L470,20 Q480,40 440,52 L-440,40 Z" fill="{brand}" opacity=".9"/>'
            f'<path d="M420,-36 Q470,-34 485,-10 L430,-12 Z" fill="#26364d"/>'
            + win + door +
            f'<path d="M-40,20 L130,20 L-110,190 L-185,190 Z" fill="#cfd6df" stroke="#a3acb8" stroke-width="3"/>'
            f'<rect x="-120" y="70" width="150" height="46" rx="23" fill="#9aa4b2" stroke="#6d7684" stroke-width="3"/>'
            f'<ellipse cx="30" cy="93" rx="10" ry="22" fill="#30353f"/>')
    sinkclip = ""
    return f'<g transform="translate({x:.1f},{y:.1f}) rotate({rotd:.2f}) scale({s:.3f})">{fl}{body}</g>'

def palm(x, y, s, t, flip=1, seed=0):
    sway = 3 * math.sin(t * 1.1 + seed)
    trunk = "".join(f'<ellipse cx="{flip*(k*k*1.2):.0f}" cy="{-k*38:.0f}" rx="{22-k}" ry="22" fill="{["#8a5a32","#7a4d29"][k%2]}"/>' for k in range(11))
    fronds = "".join(f'<path transform="rotate({a+sway:.1f})" d="M0,0 Q70,-50 170,10 Q90,-20 0,0 Z" fill="{["#2f8f4e","#3aa65c","#277a42"][i%3]}"/>' for i, a in enumerate(range(-200, 40, 34)))
    return (f'<g transform="translate({x},{y}) scale({s})">{trunk}<g transform="translate({flip*130:.0f},-410)">{fronds}'
            f'<circle cx="-8" cy="12" r="14" fill="#5a3a1e"/><circle cx="14" cy="16" r="13" fill="#6b4524"/></g></g>')

def beach_bg(t, horizon=430, sand_y=560, plane=True, plane_x=1380, plane_s=0.36, sun=True):
    out = [sky("#38a2ee", "#c9ecff", "skb")]
    if sun:
        out.append(f'<circle cx="1640" cy="150" r="120" fill="#fff3b0" opacity=".5" filter="url(#blur20)"/><circle cx="1640" cy="150" r="70" fill="#fff6c9"/>')
    out.append(clouds(t, 12, 3, 6, 60, 300, 0.5, 0.9, 0.95))
    out.append(ocean(horizon, t, "#3cc2d6", "#1e8fb8", "ocb"))
    if plane:
        out.append(airplane(plane_x, horizon + 55, plane_s, t, rotd=-4))
        out.append(f'<rect x="{plane_x-260}" y="{horizon+62}" width="520" height="40" fill="#2aa7c9" opacity=".85"/>')
    out.append(f'<path d="M-400,{sand_y+30} Q{W*0.3},{sand_y-25} {W*0.6},{sand_y} T{W+400},{sand_y-10} L{W+400},{H+400} L-400,{H+400} Z" fill="#e8cf96"/>')
    out.append(f'<path d="M-400,{sand_y+60} Q{W*0.3},{sand_y+5} {W*0.6},{sand_y+30} T{W+400},{sand_y+20} L{W+400},{H+400} L-400,{H+400} Z" fill="#f3dea8"/>')
    foam = 6 * math.sin(t * 1.6)
    out.append(f'<path d="M-400,{sand_y+28+foam:.0f} Q{W*0.3},{sand_y-27+foam:.0f} {W*0.6},{sand_y-2+foam:.0f} T{W+400},{sand_y-12+foam:.0f}" stroke="#ffffff" stroke-width="8" fill="none" opacity=".8"/>')
    return "".join(out)

def cabin_front(t, red=0.0, heads=True, masks_t=None, shake_seed=0, emo_set=("scared", "shocked", "worried", "crying")):
    """Салон, вид по проходу. red — красный аварийный свет 0..1."""
    vx, vy = 960, 420
    out = [f'<rect x="-200" y="-200" width="{W+400}" height="{H+400}" fill="#e9e5dc"/>',
           f'<path d="M-200,-200 L{W+200},-200 L{vx+170},{vy-150} L{vx-170},{vy-150} Z" fill="#f4f1ea"/>',
           f'<rect x="{vx-170}" y="{vy-150}" width="340" height="230" fill="#d9d3c6"/>',
           f'<rect x="{vx-60}" y="{vy-110}" width="120" height="190" rx="8" fill="#c7bfae"/>',
           f'<path d="M{vx-80},{H+200} L{vx+80},{H+200} L{vx+28},{vy+80} L{vx-28},{vy+80} Z" fill="#3c4f7a"/>']
    # багажные полки
    for side in (-1, 1):
        out.append(f'<path d="M{vx+side*170},{vy-150} L{vx+side*170},{vy-70} L{vx+side*(W)},{vy+120} L{vx+side*W},{-200} Z" fill="#dcd6ca" stroke="#c4bdb0" stroke-width="3"/>')
    defs = []
    rows = []
    for k in range(5, -1, -1):
        s = 1 / (1 + k * 0.55)
        yb = vy + 80 + (H + 60 - vy - 80) * s
        for side in (-1, 1):
            for seat in range(2):
                cx = vx + side * (150 + seat * 290) * s
                ww = 250 * s; hh = 300 * s
                if heads:
                    r = rnd(k * 10 + side * 3 + seat + 100)
                    c = CROWD[r.randrange(len(CROWD))]
                    emo = emo_set[r.randrange(len(emo_set))]
                    sx, sy = shake(t, -10, 4 * s, decay=0, freq=r.uniform(20, 40), seed=k + seat)
                    d, g = head_only(c, cx + sx, yb - hh * 1.02 + sy, 70 * s, emo, tilt=r.uniform(-8, 8),
                                     blink=bl(t, k * 7 + seat + side), look=(r.uniform(-6, 6), r.uniform(-4, 2)))
                    defs.append(d); rows.append(g)
                rows.append(f'<rect x="{cx-ww/2:.0f}" y="{yb-hh*0.82:.0f}" width="{ww:.0f}" height="{hh:.0f}" rx="{ww*0.22:.0f}" fill="#3b4a6b" stroke="#2a3550" stroke-width="{3*s+1:.1f}"/>'
                            f'<rect x="{cx-ww*0.4:.0f}" y="{yb-hh*0.82+8*s:.0f}" width="{ww*0.8:.0f}" height="{hh*0.18:.0f}" rx="{ww*0.1:.0f}" fill="#e9e5dc" opacity=".9"/>')
                if masks_t is not None and t >= masks_t + k * 0.04:
                    p = spring(t, masks_t + k * 0.04 + seat * 0.03, k=16, damp=4)
                    my = -200 + (yb - hh * 1.05 + 200) * p
                    mx = cx + side * 95 * s + 6 * math.sin(t * 6 + k + seat)
                    rows.append(f'<line x1="{cx:.0f}" y1="-200" x2="{mx:.0f}" y2="{my:.0f}" stroke="#c9c2b4" stroke-width="{3*s+1:.1f}"/>'
                                f'<path d="M{mx-30*s:.0f},{my:.0f} L{mx+30*s:.0f},{my:.0f} L{mx+22*s:.0f},{my+40*s:.0f} L{mx-22*s:.0f},{my+40*s:.0f} Z" fill="#ffd23f" stroke="#c99a12" stroke-width="{2*s+1:.1f}"/>')
    out.append("".join(rows))
    if red > 0:
        out.append(f'<rect x="-300" y="-300" width="{W+600}" height="{H+600}" fill="#ff1a1a" opacity="{red:.2f}" style="mix-blend-mode:multiply"/>')
    return "".join(defs), "".join(out)

def door_panel(t):
    out = ['<rect x="-200" y="-200" width="2320" height="1480" fill="#c9ccd2"/>',
           '<rect x="260" y="-100" width="1400" height="1300" rx="60" fill="#d8dbe0" stroke="#9aa0aa" stroke-width="10"/>',
           '<rect x="330" y="-40" width="1260" height="1180" rx="40" fill="none" stroke="#b3b8c1" stroke-width="5"/>',
           '<ellipse cx="960" cy="160" rx="150" ry="180" fill="#8fa3b8" stroke="#9aa0aa" stroke-width="14"/>',
           '<ellipse cx="960" cy="160" rx="120" ry="150" fill="#bfe3ff"/>',
           '<path d="M880,80 q40,-30 90,-10" stroke="#fff" stroke-width="10" opacity=".7" fill="none" stroke-linecap="round"/>']
    for x in range(360, 1600, 110):
        out.append(f'<circle cx="{x}" cy="1040" r="9" fill="#a4a9b2"/><circle cx="{x}" cy="420" r="9" fill="#a4a9b2"/>')
    out.append('<text x="960" y="1010" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="34" fill="#8a909a" letter-spacing="8">EMERGENCY EXIT</text>')
    return "".join(out)

def pull_handle(angle=0, glow=0):
    hz = "".join(f'<path d="M{-170+k*40},-120 l30,0 l-60,240 l-30,0 Z" fill="#16131c"/>' for k in range(10))
    return (f'<g transform="translate(960,700)">'
            f'<clipPath id="hzc"><rect x="-190" y="-130" width="380" height="260" rx="18"/></clipPath>'
            f'<rect x="-190" y="-130" width="380" height="260" rx="18" fill="#ffd23f"/><g clip-path="url(#hzc)">{hz}</g>'
            f'<rect x="-150" y="-95" width="300" height="190" rx="12" fill="#2a2d34"/>'
            + (f'<rect x="-150" y="-95" width="300" height="190" rx="12" fill="#ff3b3b" opacity="{glow:.2f}" filter="url(#blur8)"/>' if glow else "") +
            f'<g transform="rotate({angle:.1f} -120 0)"><rect x="-120" y="-38" width="240" height="76" rx="22" fill="#e3262b" stroke="#8f1418" stroke-width="6"/>'
            f'<text x="0" y="18" text-anchor="middle" font-family="Luckiest Guy" font-size="58" fill="#fff" letter-spacing="6">PULL</text></g></g>')

def sticker(rotd=-4, peel=0.0, x=960, y=700):
    """Рекламная наклейка духов поверх ручки. peel 0..1 — отклеивается за правый нижний угол."""
    fold = 1 - peel
    return (f'<g transform="translate({x},{y}) rotate({rotd:.1f})">'
            f'<g transform="translate(-230,-170) rotate({-peel*60:.1f}) scale(1,{fold*0.4+0.6:.3f}) translate(230,170)">'
            f'<rect x="-230" y="-170" width="460" height="340" rx="14" fill="#f9c6dc" stroke="#e98fb8" stroke-width="6"/>'
            f'<rect x="-210" y="-150" width="420" height="300" rx="10" fill="#fde3ee"/>'
            f'<g transform="translate(-110,20)"><rect x="-36" y="-40" width="72" height="110" rx="16" fill="#ffb0d0" stroke="#d4669a" stroke-width="5"/>'
            f'<rect x="-14" y="-74" width="28" height="36" rx="6" fill="#d9a54a"/><circle cx="0" cy="-86" r="18" fill="#f3d27a"/>'
            f'<path d="M-20,-10 q20,-16 40,0" stroke="#fff" stroke-width="6" fill="none" opacity=".7"/></g>'
            f'<text x="70" y="-40" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-weight="700" font-size="58" fill="#c2457f">Chérie</text>'
            f'<text x="70" y="10" text-anchor="middle" font-family="DejaVu Serif" font-style="italic" font-size="30" fill="#c2457f">eau de parfum</text>'
            f'<text x="70" y="70" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="24" fill="#c2457f" letter-spacing="4">DUTY FREE</text>'
            f'<text x="70" y="110" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="34" fill="#e0453a">-30%</text>'
            f'<path d="M150,170 L230,170 L230,90 Z" fill="#fff" opacity=".55"/></g></g>')

def splash(x, y, t, t0, scale=1.0, seed=3):
    if t < t0: return ""
    d = t - t0
    r = rnd(seed); out = []
    crown = min(1, d / 0.25) * math.exp(-max(0, d - 0.4) * 2)
    if crown > 0.01:
        pts = []
        for k in range(15):
            a = math.pi * k / 14
            rr = (220 + 120 * ((k % 2) * 2 - 1) * 0.5) * scale
            pts.append(f"{x - math.cos(a)*rr*1.4:.0f},{y - math.sin(a)*rr*crown*(1.3 if k%2 else 0.8):.0f}")
        out.append(f'<polygon points="{x-320*scale:.0f},{y} {" ".join(pts)} {x+320*scale:.0f},{y}" fill="#ffffff" opacity="{0.9*min(1,crown*1.5):.2f}"/>')
    for k in range(40):
        vx = r.uniform(-700, 700) * scale; vy = r.uniform(-1300, -500) * scale
        px = x + vx * d; py = y + vy * d + 1500 * d * d
        if py < y + 20:
            out.append(f'<circle cx="{px:.0f}" cy="{py:.0f}" r="{r.uniform(8,22)*scale:.0f}" fill="#ffffff" opacity=".95"/>')
    return "".join(out)

def math_float(t, t0, cx, cy):
    if t < t0: return ""
    syms = ["2 cm/hr", "÷", "√h", "Δy", "t = ?", "π", "+", "x²"]
    out = []
    for i, s in enumerate(syms):
        p = clamp((t - t0 - i * 0.08) / 0.4)
        if p <= 0: continue
        a = i / len(syms) * 2 * math.pi + t * 0.4
        rr = 420 + 40 * math.sin(t * 2 + i)
        out.append(f'<text x="{cx + math.cos(a)*rr:.0f}" y="{cy + math.sin(a)*rr*0.6:.0f}" text-anchor="middle" font-family="Caveat Brush" font-size="{44+10*(i%3)}" '
                   f'fill="#ffffff" opacity="{p*0.95:.2f}" stroke="#1a1a22" stroke-width="2" paint-order="stroke">{s}</text>')
    return "".join(out)

def timer_text(t, t0):
    rem = 9 * 3600 - max(0, int(t - t0))
    h, m, s = rem // 3600, rem % 3600 // 60, rem % 60
    return f"{h}:{m:02d}:{s:02d}"

def timer_box(t, t0, x, y, size=70):
    if t < t0: return ""
    s = back((t - t0) / 0.35)
    txt = timer_text(t, t0)
    pulse = 0.5 + 0.5 * math.cos((t - t0) * 2 * math.pi)
    return (f'<g transform="translate({x},{y}) scale({s:.3f})" filter="url(#tshadow)">'
            f'<rect x="-210" y="-70" width="420" height="125" rx="16" fill="#120d10" stroke="#ff2b2b" stroke-width="5"/>'
            f'<text x="0" y="{size*0.32:.0f}" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="700" font-size="{size}" fill="#ff3b3b" letter-spacing="4">{txt}</text>'
            f'<text x="0" y="{size*0.32:.0f}" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="700" font-size="{size}" fill="#ff6b6b" opacity="{pulse*0.5:.2f}" filter="url(#blur8)">{txt}</text></g>')

# ---------------- СЦЕНЫ ----------------
def s01_sky(t):                       # 0.00–3.55
    lt = t
    pl = airplane(960 + 20 * math.sin(lt * 1.4), 520 + 12 * math.sin(lt * 2.1), 0.95, lt, rotd=-2 + math.sin(lt) * 1.2)
    world = (sky("#2d8de0", "#cfeeff") + clouds(lt, 80, 1, 5, 650, 1000, 0.8, 1.4, 0.9)
             + clouds(lt, 380, 2, 4, 150, 900, 1.2, 2.0, 0.85) + pl
             + clouds(lt, 900, 5, 2, 300, 900, 2.5, 3.2, 0.9))
    z = kf(lt, [(0, 1.0), (3.55, 1.12)])
    o = cam(world, z, 960, 520)
    o += hand_text("35,000 FT", 110, 180, t, 0.25, size=110)
    o += plate_dark("FLIGHT 418", 1580, 120, t, 1.2, size=44)
    return "", o

def s02_window(t):                    # 3.55–5.60
    lt = t - 3.55
    fire = clamp((t - 3.62) / 0.25)
    inside = (sky("#2d8de0", "#cfeeff", "skw") + clouds(lt, 700, 9, 4, 200, 900, 1.0, 1.8, 0.9)
              + airplane(1020, 420, 1.7, t, rotd=3, fire=fire))
    world = (f'<rect x="-200" y="-200" width="2320" height="1480" fill="#e7e1d4"/>'
             f'<clipPath id="win"><ellipse cx="900" cy="520" rx="420" ry="470"/></clipPath>'
             f'<g clip-path="url(#win)">{inside}</g>'
             f'<ellipse cx="900" cy="520" rx="420" ry="470" fill="none" stroke="#cfc6b4" stroke-width="60"/>'
             f'<ellipse cx="900" cy="520" rx="455" ry="505" fill="none" stroke="#bdb3a0" stroke-width="10"/>'
             f'<path d="M640,200 q120,-90 260,-80" stroke="#fff" stroke-width="18" opacity=".45" fill="none" stroke-linecap="round"/>')
    defs = ""
    if t > 4.55:                                  # ZERO влетает в кадр в шоке
        p = back((t - 4.55) / 0.3)
        d, g = figure(CHAR["zero"], lerp(2300, 1560, p), 1650, 230, emo="shocked", armL=30, armR=35,
                      blink=0, look=(-8, -2), tilt=-6)
        defs += d; world += g
    sx, sy = shake(t, 3.62, 26, decay=2.2)
    z = kf(t, [(3.55, 1.05), (5.6, 1.18)])
    flash = clamp(1 - (t - 3.62) / 0.25) if t > 3.62 else 0
    o = cam(world, z, 960, 540, sx, sy, rotd=sx * 0.08)
    o += f'<rect width="1920" height="1080" fill="#ff5a1a" opacity="{0.45*flash + 0.12*fire*(0.5+0.5*math.sin(t*20)):.2f}" style="mix-blend-mode:screen"/>'
    o += hand_text("ENGINE: ON FIRE", 120, 960, t, 4.3, size=96, color="#ffd23f")
    return defs, o

def s03_masks(t):                     # 5.60–7.30
    red = 0.10 + 0.08 * math.sin(t * 9)
    d, w = cabin_front(t, red=red, masks_t=5.68)
    sx, sy = shake(t, 5.6, 10, decay=0, freq=25)
    z = kf(t, [(5.6, 1.0), (7.3, 1.1)])
    o = cam(w, z, 960, 520, sx * 0.5, sy * 0.5)
    o += pink_label("OXYGEN MASKS", 1450, 130, t, 6.1, size=44)
    return d, o

def s04_vance(t):                     # 7.30–11.35
    lt = t - 7.3
    bg = (f'<rect x="-300" y="-300" width="2520" height="1680" fill="#e4ddcf"/>'
          + "".join(f'<rect x="{x}" y="250" width="110" height="150" rx="50" fill="#8fc4ec" stroke="#cfc6b4" stroke-width="16"/>' for x in range(-100, 2100, 300))
          + f'<rect x="-300" y="560" width="2520" height="40" fill="#d0c8b8"/>'
          + "".join(f'<rect x="{x}" y="620" width="220" height="420" rx="40" fill="#3b4a6b" opacity=".55"/>' for x in range(-200, 2200, 420))
          + f'<rect x="-300" y="1000" width="2520" height="400" fill="#3c4f7a"/>')
    red = 0.08 + 0.06 * math.sin(t * 9)
    shout = talk_state(t, 6.5)
    vx = 700 + shake(t, -10, 6, decay=0, freq=45)[0]
    d1, v = figure(CHAR["vance"], vx, 1080, 120, emo="furious", armR=150, propR=rig.PHONE, armL=35,
                   talk={1: 3, 2: 1, 0: 2}[shout], blink=bl(t, 3), tilt=4 * math.sin(t * 7), bob=10 * abs(math.sin(t * 7)))
    after = t > 9.95
    zemo = "annoyed" if not after else "annoyed"
    d2, z_ = figure(CHAR["zero"], 1380, 1080, 112, emo=zemo, look=((-9, 2) if not after else (0, 3)),
                    blink=bl(t, 11), tilt=(0 if not after else -5), armL=-10, armR=-10)
    world = bg + v + z_
    world += f'<rect x="-300" y="-300" width="2520" height="1680" fill="#ff1a1a" opacity="{red:.2f}" style="mix-blend-mode:multiply"/>'
    if not after:
        z = kf(t, [(7.3, 1.0), (9.9, 1.08)]); cx, cy = 960, 560
    else:
        z = kf(t, [(9.95, 1.5), (11.35, 1.62)]); cx, cy = 1380, 520
    o = cam(world, z, cx, cy)
    if not after:
        o += bubble("SEND A HELICOPTER! NOW!!", 760, 150, t, 7.85, size=48, tail=(-60, 120))
        o += hand_text("Mr. Vance", 280, 1000, t, 7.5, size=80, color="#ffd23f")
    else:
        o += hand_text("...sure, that'll help", 1300, 980, t, 10.05, size=76, color="#ffffff", anchor="middle", rot=2)
    return d1 + d2, o

def s05_descent(t):                   # 11.35–14.75
    p = clamp((t - 11.35) / (14.1 - 11.35))
    pe = p ** 1.6
    px = lerp(250, 1100, pe); py = lerp(160, 600, pe)
    world = sky("#2d8de0", "#cfeeff", "sk5") + clouds(t, 60, 4, 4, 80, 360, 0.6, 1.0, 0.9)
    world += f'<g transform="translate(1600,600)"><ellipse rx="140" ry="22" fill="#2f8f4e"/><ellipse rx="160" ry="10" cy="12" fill="#e8cf96"/></g>'
    world += ocean(600, t, "#1f8fd0", "#0d4f8c", "oc5")
    trail = ""
    for k in range(18):
        q = clamp(p - k * 0.035)
        if q <= 0: continue
        qe = q ** 1.6
        trail += f'<circle cx="{lerp(250,1100,qe)-120:.0f}" cy="{lerp(160,600,qe)+10:.0f}" r="{20+k*5}" fill="#4a4446" opacity="{0.5*(1-k/18):.2f}"/>'
    world += trail
    if t < 14.1:
        world += airplane(px, py - 10, 0.42, t, rotd=lerp(14, 4, p), fire=0.7)
    else:
        world += airplane(1100 + (t - 14.1) * 60, 600 + 8, 0.42, t, rotd=2, fire=0.2)
        world += f'<rect x="700" y="616" width="900" height="60" fill="#1f8fd0"/>'
    world += splash(1100, 615, t, 14.1, scale=0.9)
    sx, sy = shake(t, 14.1, 30, decay=3)
    z = kf(t, [(11.35, 1.0), (14.1, 1.15), (14.75, 1.2)])
    o = cam(world, z, lerp(700, 1100, p), lerp(420, 560, p), sx, sy)
    o += plate_dark("40 MINUTES LATER", 960, 110, t, 11.45, size=46)
    if t > 14.1:
        f = clamp(1 - (t - 14.1) / 0.2)
        o += f'<rect width="1920" height="1080" fill="#fff" opacity="{f*0.8:.2f}"/>'
    return "", o

def s06_island(t):                    # 14.75–17.30
    world = (f'<rect x="-300" y="-300" width="2520" height="1680" fill="#1d8fc0"/>'
             f'<circle cx="960" cy="540" r="560" fill="#2fb4d4" opacity=".7"/>'
             f'<circle cx="960" cy="540" r="420" fill="#53d0dc" opacity=".8"/>'
             + "".join(f'<path d="M{x},{y} q20,-8 40,0" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none"/>' for x, y in
                       [(rnd(i).uniform(0, 1900) + 20 * math.sin(t + i), rnd(i + 50).uniform(0, 1080)) for i in range(40)])
             + f'<path d="M760,480 Q820,330 980,350 Q1150,360 1170,500 Q1180,650 1010,690 Q820,710 770,600 Z" fill="#ead39c"/>'
             + f'<path d="M800,490 Q850,370 980,385 Q1120,395 1135,500 Q1140,620 1005,650 Q850,665 810,590 Z" fill="#3aa65c"/>'
             + "".join(f'<g transform="translate({x},{y}) rotate({a + 5*math.sin(t*1.3+i):.0f})">' +
                       "".join(f'<path transform="rotate({k*60})" d="M0,0 Q20,-12 48,0 Q20,8 0,0 Z" fill="#277a42"/>' for k in range(6)) + '</g>'
                       for i, (x, y, a) in enumerate([(880, 450, 0), (960, 420, 30), (1050, 470, 10), (930, 560, 50), (1060, 580, 20), (990, 510, 70)]))
             + f'<g transform="translate(1250,700) rotate(-30) scale(.55)"><rect x="-200" y="-24" width="400" height="48" rx="24" fill="#f6f8fb"/>'
               f'<path d="M-40,-20 L40,-20 L10,-170 L-20,-170 Z" fill="#cfd6df"/><path d="M-40,20 L40,20 L10,170 L-20,170 Z" fill="#cfd6df"/>'
               f'<path d="M-190,-6 L-150,-6 L-160,-70 L-180,-70 Z" fill="#1f8a8f"/><path d="M-190,6 L-150,6 L-160,70 L-180,70 Z" fill="#1f8a8f"/></g>'
             + f'<ellipse cx="1250" cy="700" rx="150" ry="70" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4"/>')
    z = kf(t, [(14.75, 1.25), (17.3, 1.0)])
    o = cam(world, z, 1000, 560)
    # карта выезжает справа
    if t > 15.55:
        p = back((t - 15.55) / 0.4)
        mx = lerp(2400, 1420, p)
        mp = (f'<g transform="translate({mx:.0f},560) rotate(4)" filter="url(#tshadow)"><rect x="-380" y="-300" width="760" height="600" rx="12" fill="#f1e3c2" stroke="#c9b48a" stroke-width="8"/>'
              f'<text x="0" y="-230" text-anchor="middle" font-family="Caveat Brush" font-size="56" fill="#6b4a2a">PACIFIC OCEAN</text>'
              f'<path d="M-360,-120 q60,-40 100,10 q30,60 -40,100 q-60,20 -60,-110 Z" fill="#cdb98a"/>'
              f'<path d="M200,-180 q120,-20 160,80 q-30,90 -140,60 q-60,-80 -20,-140 Z" fill="#cdb98a"/>'
              f'<path d="M260,160 q60,-30 100,20 q-10,80 -100,60 Z" fill="#cdb98a"/>'
              f'<path d="M-260,-40 Q-60,-160 40,40" stroke="#b0412e" stroke-width="6" stroke-dasharray="14 12" fill="none"/>'
              f'<text x="70" y="90" text-anchor="middle" font-family="Luckiest Guy" font-size="120" fill="#b0412e">?</text></g>')
        o += mp
    if t > 16.45:
        s = 1 + 0.6 * clamp(1 - (t - 16.45) / 0.12)
        o += (f'<g transform="translate(1420,640) rotate(-12) scale({s:.2f})" opacity=".92"><rect x="-330" y="-62" width="660" height="124" rx="12" fill="none" stroke="#d7262b" stroke-width="12"/>'
              f'<text y="26" text-anchor="middle" font-family="Luckiest Guy" font-size="70" fill="#d7262b" letter-spacing="3">NOT ON ANY MAP</text></g>')
    return "", o

def s07_aisle(t):                     # 17.30–20.85
    lt = t - 17.3
    water = kf(t, [(17.3, 1150), (18.3, 930), (20.85, 880)])
    world = (f'<rect x="-300" y="-300" width="2520" height="1680" fill="#e4ddcf"/>'
             + "".join(f'<rect x="{x}" y="260" width="110" height="150" rx="50" fill="#2a7fb8" stroke="#cfc6b4" stroke-width="16"/>' for x in range(-100, 1300, 300)))
    # дверь справа
    dop = clamp((t - 19.55) / 0.35)
    world += (f'<rect x="1380" y="120" width="420" height="900" rx="40" fill="#cfeeff"/>'
              f'<rect x="1380" y="120" width="420" height="900" rx="40" fill="url(#skd7)"/>'
              f'<defs><linearGradient id="skd7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc6ff"/><stop offset=".55" stop-color="#d8f2ff"/><stop offset=".56" stop-color="#2aa7c9"/><stop offset="1" stop-color="#1e7fb0"/></linearGradient></defs>')
    world += (f'<g transform="translate({1380 + dop*380:.0f},0) scale({1 - dop*0.85:.3f},1)"><rect x="0" y="120" width="420" height="900" rx="40" fill="#d8dbe0" stroke="#9aa0aa" stroke-width="10"/>'
              f'<ellipse cx="210" cy="330" rx="80" ry="100" fill="#8fc4ec" stroke="#9aa0aa" stroke-width="10"/>'
              f'<rect x="300" y="560" width="70" height="140" rx="20" fill="#e3262b"/></g>')
    defs = ""
    # пассажиры в креслах на переднем плане
    for i, x in enumerate([180, 520, 860]):
        r = rnd(i + 70)
        d, g = head_only(CROWD[(i * 5 + 2) % len(CROWD)], x, 690 + 6 * math.sin(t * 9 + i), 70,
                         ["worried", "scared", "shocked"][i], blink=bl(t, i + 40), look=(8, 0), tilt=r.uniform(-6, 6))
        defs += d
        world += g + f'<rect x="{x-140}" y="720" width="280" height="380" rx="60" fill="#3b4a6b" stroke="#2a3550" stroke-width="5"/>'
    arm = kf(t, [(17.3, 10), (19.2, 10), (19.45, 110), (19.75, 60)])
    d, g = figure(CHAR["attendant"], 1260, 1020, 92, emo=("worried" if t < 19.55 else "determined"), armR=arm, blink=bl(t, 5),
                  look=(8, 0), tilt=2 * math.sin(t * 3))
    defs += d; world += g
    wv = "".join(f"{x},{water + 10*math.sin(x/90 + t*4):.0f} " for x in range(-300, 2300, 40))
    world += f'<polygon points="-300,1500 {wv} 2300,1500" fill="#2a8fc9" opacity=".72"/>'
    world += f'<polyline points="{wv}" fill="none" stroke="#bfeaff" stroke-width="6" opacity=".8"/>'
    z = kf(t, [(17.3, 1.0), (20.85, 1.08)])
    sx, sy = shake(t, 19.55, 12, decay=5)
    o = cam(world, z, 960, 560, sx, sy)
    o += pink_label("WATER: RISING", 420, 150, t, 17.6, size=44)
    return defs, o

def s08_slide_fail(t):                # 20.85–23.20
    world = sky("#2d8de0", "#cfeeff", "sk8") + clouds(t, 20, 8, 3, 60, 260, 0.6, 1.0)
    world += f'<rect x="-300" y="120" width="2520" height="760" fill="#f6f8fb" stroke="#b9c0ca" stroke-width="6"/>'
    world += "".join(f'<circle cx="{x}" cy="380" r="34" fill="#2c4a6b"/>' for x in range(-100, 2100, 190) if not 700 < x < 1250)
    world += f'<rect x="-300" y="640" width="2520" height="70" fill="#1f8a8f"/>'
    world += f'<rect x="800" y="220" width="320" height="520" rx="30" fill="#1d2330"/>'
    emo = "shocked" if t < 21.5 else "crying"
    d, g = figure(CHAR["attendant"], 960, 740, 70, emo=emo, armL=40, armR=40, blink=bl(t, 6))
    world += g
    # вялый трап висит тряпкой
    sw = 18 * math.sin(t * 3)
    world += (f'<path d="M820,735 L1100,735 Q{1120+sw:.0f},860 {1060+sw*1.5:.0f},990 Q{990+sw:.0f},1060 {930+sw:.0f},1000 Q{850+sw*0.5:.0f},880 820,735 Z" '
              f'fill="#ffd23f" stroke="#c99a12" stroke-width="6"/>'
              f'<path d="M880,760 Q{900+sw:.0f},880 {950+sw:.0f},980" stroke="#e0b21f" stroke-width="10" fill="none"/>')
    world += ocean(960, t, "#1f8fd0", "#0d4f8c", "oc8")
    z = kf(t, [(20.85, 1.0), (23.2, 1.12)])
    o = cam(world, z, 960, 620)
    o += pink_label("SLIDE: FAILED", 1460, 260, t, 21.45, size=48, arrow=(-330, 520))
    o += comic_burst("FLOP!", 420, 300, t, 21.4, dur=1.2, size=110, fill="#ff6b6b")
    return d, o

def s09_card(t):                      # 23.20–27.55
    d0, bgw = cabin_front(t, red=0.08, emo_set=("scared", "crying", "shocked", "worried"))
    world = f'<g filter="url(#blur8)">{bgw}</g><rect x="-300" y="-300" width="2520" height="1680" fill="#14101a" opacity=".25"/>'
    twice = t > 26.9
    look_cam = t > 25.4
    emo = "focused" if not look_cam else "smug"
    card_raise = kf(t, [(23.2, -38), (26.9, -38), (27.1, 60)])
    d, g = figure(CHAR["zero"], 1200, 1300, 175, emo=emo, armR=card_raise, armL=-12, propR=rig.SAFETY_CARD,
                  look=((-2, 8) if not look_cam else (-6, 2)), blink=bl(t, 21), tilt=(3 if not look_cam else -4))
    world += g
    z = kf(t, [(23.2, 1.0), (27.55, 1.12)])
    o = cam(world, z, 1050, 540)
    o += hand_text("nobody reads it...", 90, 170, t, 23.3, size=84)
    o += pink_label("READ IT TWICE", 560, 820, t, 26.95, size=60)
    if twice:
        o += hand_text("x2", 1560, 330, t, 27.0, size=150, color="#ffd23f", rot=-8)
    return d0 + d, o

def s10_handle(t):                    # 27.55–32.75
    world = door_panel(t) + pull_handle()
    if 29.5 < t < 30.5:                # «рентген»: сквозь наклейку видна надпись PULL
        world += sticker()
        a = math.sin((t - 29.5) * math.pi)
        world += (f'<g opacity="{0.55*a:.2f}"><rect x="840" y="662" width="240" height="76" rx="22" fill="none" stroke="#ff3b3b" stroke-width="5" stroke-dasharray="14 8"/>'
                  f'<text x="960" y="718" text-anchor="middle" font-family="Luckiest Guy" font-size="58" fill="#ff3b3b" letter-spacing="6">PULL</text></g>')
    else:
        world += sticker()
    z = kf(t, [(27.55, 1.0), (32.75, 1.22)])
    o = cam(world, z, 960, 640)
    o += hand_text("there's a red handle...", 100, 150, t, 27.7, size=78)
    o += pink_label("HANDLE: COVERED", 1420, 300, t, 30.7, size=50, arrow=(-260, 260))
    return "", o

def s11_peel(t):                      # 32.75–34.90
    peel = clamp((t - 32.95) / 0.5)
    fly = clamp((t - 33.45) / 0.45)
    pull = clamp((t - 34.15) / 0.12)
    world = door_panel(t) + pull_handle(angle=pull * 28, glow=0.4 * pull)
    if fly < 1:
        world += (f'<g transform="translate({fly*900:.0f},{-fly*900:.0f}) rotate({fly*200:.0f} 1190 870)">'
                  f'{sticker(peel=peel)}</g>')
    # рука ZERO
    hx = kf(t, [(32.75, 2300), (32.95, 1190), (33.45, 1300), (33.9, 1200), (34.1, 1060), (34.9, 1060)])
    hy = kf(t, [(32.75, 1200), (32.95, 870), (33.45, 600), (33.9, 700), (34.1, 700), (34.15, 700), (34.3, 820), (34.9, 820)])
    world += (f'<g transform="translate({hx:.0f},{hy:.0f}) rotate(-38)"><rect x="-55" y="0" width="110" height="900" rx="55" fill="#6b2fd6" stroke="#42207f" stroke-width="5"/>'
              f'<line x1="-50" y1="70" x2="50" y2="70" stroke="#42207f" stroke-width="7"/></g>'
              f'<circle cx="{hx:.0f}" cy="{hy:.0f}" r="70" fill="url(#ball)"/><ellipse cx="{hx-24:.0f}" cy="{hy-28:.0f}" rx="22" ry="12" fill="#fff" opacity=".45"/>')
    sx, sy = shake(t, 34.18, 22, decay=5)
    z = kf(t, [(32.75, 1.22), (34.9, 1.3)])
    o = cam(world, z, 960, 700, sx, sy)
    if pull > 0:
        o += f'<rect width="1920" height="1080" fill="#fff" opacity="{0.6*clamp(1-(t-34.18)/0.2):.2f}"/>'
    return "", o

def s12_bouncy(t):                    # 34.90–37.60
    world = sky("#2d8de0", "#cfeeff", "sk12") + clouds(t, 15, 12, 4, 50, 300, 0.6, 1.0)
    world += airplane(960, 470, 1.25, t, rotd=-3, door_open=True)
    world += ocean(640, t, "#2aa7c9", "#1e7fb0", "oc12")
    infl = spring(t, 35.25, k=13, damp=4.5)
    defs = ""
    if infl > 0:
        sq = 1 + 0.08 * math.sin((t - 35.25) * 14) * math.exp(-(t - 35.25) * 3)
        world += (f'<g transform="translate(1290,430) scale({infl*sq:.3f},{infl/sq:.3f})">'
                  f'<path d="M-40,0 L80,0 L700,520 L700,620 L560,620 L-40,110 Z" fill="#ffd23f" stroke="#c99a12" stroke-width="8"/>'
                  f'<path d="M-20,30 L640,580" stroke="#fff3b0" stroke-width="16" opacity=".8"/>'
                  f'<path d="M30,0 L690,560" stroke="#e0b21f" stroke-width="10"/></g>')
        # пассажиры съезжают вниз и смеются
        for i in range(6):
            t0 = 35.75 + i * 0.28
            if t < t0: continue
            q = clamp((t - t0) / 0.9)
            x = lerp(1290, 1950, q); y = lerp(420, 980, q)
            c = [CHAR["pip"], CROWD[1], CHAR["rosa"], CROWD[5], CROWD[13], CHAR["vance"]][i]
            emo = ["laughing", "happy", "laughing", "shocked", "laughing", "scared"][i]
            d, g = figure(c, x, y, 46, emo=emo, armL=120, armR=120, lean=-50, blink=0, shadow=False,
                          talk=(4 if emo == "laughing" and int(t * 10) % 2 else 0))
            defs += d; world += g
    sx, sy = shake(t, 35.25, 28, decay=4)
    z = kf(t, [(34.9, 1.15), (35.25, 1.0), (37.6, 0.95)])
    o = cam(world, z, 1250, 560, sx, sy)
    o += comic_burst("FWOOMP!", 640, 260, t, 35.3, dur=1.2, size=120)
    if t > 35.25:
        o += f'<rect width="1920" height="1080" fill="#fff" opacity="{0.7*clamp(1-(t-35.25)/0.18):.2f}"/>'
    return defs, o

def crowd_on_beach(t, n=26, y0=600, y1=780, seed=5, emos=("worried", "shocked", "scared", "tired", "suspicious"), line_p=0.0, line_spec=None, sizes=(30, 44)):
    r = rnd(seed); items = []
    for i in range(n):
        x = r.uniform(80, 1840); y = r.uniform(y0, y1)
        c = CROWD[r.randrange(len(CROWD))]; emo = emos[r.randrange(len(emos))]
        s = lerp(sizes[0], sizes[1], (y - y0) / max(1, (y1 - y0)))
        if line_spec and line_p > 0:
            lx, ly, ls = line_spec(i)
            q = ease(clamp(line_p * 1.4 - i * 0.012))
            x, y, s = lerp(x, lx, q), lerp(y, ly, q), lerp(s, ls, q)
        items.append((y, i, x, c, emo, s, r.uniform(0, 6)))
    items.sort()
    defs, out = "", ""
    for y, i, x, c, emo, s, ph in items:
        bob = 3 * math.sin(t * 2 + ph)
        d, g = figure(c, x, y, s, emo=emo, blink=bl(t, i + 300), bob=bob, tilt=4 * math.sin(t * 1.3 + ph),
                      look=(4 * math.sin(ph), 2))
        defs += d; out += g
    return defs, out

def s13_title(t):                     # 37.60–43.90
    world = beach_bg(t)
    world += palm(-40, 1100, 1.0, t, flip=1) + palm(1960, 1080, 0.9, t, flip=-1, seed=2)
    d1, cr = crowd_on_beach(t, n=26, y0=600, y1=760, emos=("worried", "shocked", "scared", "tired", "suspicious", "happy"))
    world += cr
    point = kf(t, [(41.3, 0), (41.7, 100)])
    d2, z_ = figure(CHAR["zero"], 960, 1075, 96, emo=("smug" if t < 41.3 else "determined"), armR=point, armL=-8,
                    blink=bl(t, 31), tilt=-3 * math.sin(t * 1.2), bob=4 * math.sin(t * 2.2), look=(4, 2))
    world += z_
    z = kf(t, [(37.6, 1.0), (43.9, 1.22)])
    o = cam(world, z, 960, 640)
    o += big_title([("INFINITE ", "#ffffff"), ("IQ", "#ffd23f")], 960, 170, t, 38.0, size=160)
    if t > 41.85:
        n = int(lerp(0, 212, clamp((t - 41.85) / 0.55)))
        o += big_title([(f"{n} ", "#ffd23f"), ("STRANGERS", "#ffffff")], 960, 300, t, 41.85, size=96)
    return d1 + d2, o

def s14_vacation(t):                  # 43.90–46.25
    world = beach_bg(t, horizon=380, sand_y=520, plane_x=1500, plane_s=0.3)
    world += palm(1880, 1080, 1.1, t, flip=-1, seed=4)
    defs = ""
    d, g = figure(CHAR["rosa"], 430, 1040, 95, emo="kind", blink=bl(t, 41), tilt=3 * math.sin(t * 2), bob=4 * math.sin(t * 2))
    defs += d; world += g
    lb = abs(math.sin(t * 9))
    d, g = figure(CHAR["zero"], 900, 1060, 120, emo="happy", head_extra=rig.SUNGLASSES, armR=70, propR=rig.COCONUT,
                  armL=-5, tilt=6 * math.sin(t * 2.5), bob=6 * math.sin(t * 2.5), overrides=dict(mouth="bigsmile"))
    defs += d; world += g
    d, g = figure(CHAR["pip"], 1350, 1050, 100, emo="laughing", talk=(4 if lb > 0.5 else 0), bob=26 * lb, tilt=-8 + 8 * math.sin(t * 9),
                  armL=130 + 15 * math.sin(t * 9), armR=130 + 15 * math.sin(t * 9 + 1))
    defs += d; world += g
    z = kf(t, [(43.9, 1.05), (46.25, 1.12)])
    o = cam(world, z, 930, 600)
    o += plate_dark("DAY 1", 230, 110, t, 44.0, size=56)
    o += hand_text("basically a vacation", 1060, 250, t, 44.6, size=84, color="#ffffff", anchor="middle", rot=-4)
    return defs, o

def s15_lagoon(t):                    # 46.25–49.95
    world = sky("#38a2ee", "#c9ecff", "sk15") + clouds(t, 10, 15, 4, 40, 260, 0.6, 1.0)
    world += ocean(420, t, "#3cc2d6", "#1e8fb8", "oc15")
    world += airplane(1180, 500, 1.0, t, rotd=-3)
    wl = 512 + 3 * math.sin(t * 2)
    world += f'<rect x="500" y="{wl:.0f}" width="1400" height="420" fill="#2aa7c9" opacity=".88"/>'
    world += f'<path d="M500,{wl:.0f} ' + " ".join(f"L{x},{wl + 6*math.sin(x/50+t*3):.0f}" for x in range(500, 1910, 30)) + '" stroke="#e8fbff" stroke-width="6" fill="none"/>'
    p = clamp((t - 48.85) / 0.6)
    if p > 0:
        world += f'<line x1="760" y1="{wl-6:.0f}" x2="{760 + 900*p:.0f}" y2="{wl-6:.0f}" stroke="#ff4f9a" stroke-width="7" stroke-dasharray="22 14"/>'
    world += f'<path d="M-300,880 Q400,820 760,900 L760,1400 L-300,1400 Z" fill="#e8cf96"/>'
    d, g = figure(CHAR["zero"], 330, 1000, 105, emo="focused", look=(9, -2), blink=bl(t, 51), armL=-10, armR=-25,
                  tilt=2 * math.sin(t * 1.5))
    world += g
    z = kf(t, [(46.25, 1.0), (48.4, 1.0), (49.0, 1.9), (49.95, 2.0)])
    cx = kf(t, [(46.25, 960), (48.4, 960), (49.0, 1130)])
    cy = kf(t, [(46.25, 560), (48.4, 560), (49.0, 470)])
    o = cam(world, z, cx, cy)
    o += pink_label("WATERLINE", 1240, 820, t, 49.0, size=54, arrow=(0, -180))
    return d, o

def s16_math(t):                      # 49.95–52.30
    world = (f'<rect x="-300" y="-300" width="2520" height="1680" fill="#241a3a"/>'
             f'<circle cx="960" cy="560" r="700" fill="#4a2f86" opacity=".6" filter="url(#blur20)"/>'
             + "".join(f'<line x1="{x}" y1="-300" x2="{x}" y2="1400" stroke="#ffffff" stroke-opacity=".05" stroke-width="2"/>' for x in range(-300, 2300, 80))
             + "".join(f'<line x1="-300" y1="{y}" x2="2300" y2="{y}" stroke="#ffffff" stroke-opacity=".05" stroke-width="2"/>' for y in range(-300, 1400, 80)))
    d, g = figure(CHAR["zero"], 960, 1500, 230, emo="focused", look=(6, -6), blink=bl(t, 61), tilt=-4 + 2 * math.sin(t * 2),
                  armL=-20, armR=-20)
    world += g
    z = kf(t, [(49.95, 1.0), (52.3, 1.08)])
    sx, sy = shake(t, 51.38, 14, decay=6)
    o = cam(world, z, 960, 560, sx, sy)
    o += math_float(t, 50.05, 960, 520)
    o += timer_box(t, 51.38, 960, 900, size=86)
    o += hand_text("it'll sink in...", 140, 170, t, 50.4, size=84)
    return d, o

def s17_line(t):                      # 52.30–57.60
    world = beach_bg(t, horizon=360, sand_y=470, plane_x=1550, plane_s=0.28)
    lp = clamp((t - 55.0) / 0.9)
    def spec(i):
        k = i
        return 1100 + k * 30, 640 + k * 14, lerp(36, 46, k / 25)
    emos = ("crying", "sobbing", "crying", "worried", "sobbing") if t < 55.2 else ("determined", "shocked", "determined", "happy", "focused")
    d1, cr = crowd_on_beach(t, n=24, y0=560, y1=860, seed=17, emos=emos, line_p=lp, line_spec=spec, sizes=(36, 52))
    world += cr
    mega = 80 if t < 55.0 else kf(t, [(55.0, 80), (55.25, 100)])
    d2, z_ = figure(CHAR["zero"], 560, 1065, 100, emo="determined", armR=mega, propR=rig.MEGAPHONE, armL=(-8 if t < 55 else 95),
                    blink=bl(t, 71), talk=(talk_state(t, 6) if t > 54.95 and t < 56.2 else 0), tilt=2 * math.sin(t * 2))
    world += z_
    z = kf(t, [(52.3, 1.1), (55.0, 1.0), (57.6, 1.06)])
    o = cam(world, z, 960, 620)
    o += timer_box(t, 51.38, 1640, 120, size=60)
    o += pink_label("NO CRYING.", 300, 160, t, 53.6, size=50)
    if t > 55.0:
        o += big_title([("GET IN ", "#ffffff"), ("LINE", "#ffd23f")], 1180, 330, t, 55.05, size=120)
    return d1 + d2, o

SHOTS = [(0.0, s01_sky), (3.55, s02_window), (5.6, s03_masks), (7.3, s04_vance), (11.35, s05_descent),
         (14.75, s06_island), (17.3, s07_aisle), (20.85, s08_slide_fail), (23.2, s09_card), (27.55, s10_handle),
         (32.75, s11_peel), (34.9, s12_bouncy), (37.6, s13_title), (43.9, s14_vacation), (46.25, s15_lagoon),
         (49.95, s16_math), (52.3, s17_line)]

def frame(t):
    rig._uid[0] = 0
    fn = SHOTS[0][1]
    for t0, f in SHOTS:
        if t >= t0: fn = f
    defs, body = fn(t)
    vig = ('<radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset=".62" stop-color="#000" stop-opacity="0"/>'
           '<stop offset="1" stop-color="#1a1008" stop-opacity=".38"/></radialGradient>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<defs>{rig.DEFS}{vig}{defs}</defs><rect width="{W}" height="{H}" fill="#000"/>{body}'
            f'<rect width="{W}" height="{H}" fill="url(#vig)"/></svg>')

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    n = int(DUR * FPS)
    a = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    b = int(sys.argv[4]) if len(sys.argv) > 4 else n - 1
    step = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    for i in range(a, b + 1, step):
        open(os.path.join(out, f"{i:05d}.svg"), "w").write(frame(i / FPS))
