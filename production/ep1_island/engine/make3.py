"""Эпизод 1 — первая минута, v3: голос пользователя (ElevenLabs Mark), стиль ближе к IFNation:
салон в перспективе (как вагон поезда в референсе), «живые» персонажи (дыхание, перенос веса,
локти, взгляд), кольцо-свечение акцентов, мягкая цветокоррекция (в ffmpeg).
Время v3 → время сцен v2 через выравнивание слов двух озвучек."""
import json, math, os, re, sys
import make as M
import rig
import make2 as V2
from make import W, H, FPS, clamp, ease, lerp, rnd, shake, spring, bl

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 57.6

# ---------------- выравнивание: слова пользователя ↔ слова v2 ----------------
def _norm(w): return re.sub(r"[^a-z0-9]", "", w.lower())
def build_warp():
    uw = json.load(open(os.path.join(HERE, "../v3/audio/words.json")))          # [word, start, end]
    kw = json.load(open(os.path.join(HERE, "../v2/audio/words.json")))          # [start, end, word]
    u = [(_norm(w), s) for w, s, e in uw]
    k = [(_norm(w), s) for s, e, w in kw]
    # «212» у пользователя = «two hundred and twelve» в v2
    anchors = [(0.0, 0.0)]
    j = 0
    for w, s in u:
        if w == "212":
            for jj in range(j, min(j + 8, len(k))):
                if k[jj][0] == "two":
                    anchors.append((s, k[jj][1])); j = jj + 4; break
            continue
        if w == "21":
            for jj in range(j, min(j + 8, len(k))):
                if k[jj][0].startswith("twenty"):
                    anchors.append((s, k[jj][1])); j = jj + 1; break
            continue
        for jj in range(j, min(j + 6, len(k))):
            if k[jj][0] == w:
                if s > anchors[-1][0] + 0.05 and k[jj][1] > anchors[-1][1] + 0.05:
                    anchors.append((s, k[jj][1]))
                j = jj + 1; break
    thin = [anchors[0]]
    for a in anchors[1:]:
        if a[0] - thin[-1][0] >= 0.9: thin.append(a)
    thin.append((DUR, V2.DUR))
    return thin
ANCH = build_warp()
def warp(t):
    for (a0, b0), (a1, b1) in zip(ANCH, ANCH[1:]):
        if t <= a1:
            return b0 + (b1 - b0) * (t - a0) / max(1e-6, a1 - a0)
    return ANCH[-1][1]

# ---------------- «живые» персонажи ----------------
NOW = [0.0]
_fig = rig.figure
def alive_figure(c, x, ground, size, emo="happy", armL=0, armR=0, tilt=0, bob=0, lean=0, walk=None, talk=0,
                 blink=0, look=None, flip=False, propR="", propL="", overrides=None, shadow=True, head_extra="",
                 squash=1.0, elbowL=None, elbowR=None, **kw):
    t = NOW[0]
    ph = (sum(map(ord, c.get("top", ""))) % 97) * 0.37 + (sum(map(ord, str(c.get("hair", "")))) % 31) * 0.21 + round(x / 400) * 1.3
    breath = 0.014 * math.sin(2 * math.pi * t / 3.4 + ph)
    sway = 2.2 * math.sin(t * 0.75 + ph) + 0.8 * math.sin(t * 1.9 + ph * 2)
    tilt = tilt + 2.2 * math.sin(t * 0.9 + ph) + 0.9 * math.sin(t * 2.3 + ph)
    # взгляд: короткие «саккады» каждые ~1.3 с
    if look is not None:
        k = int((t + ph) / 1.3)
        r = rnd(k * 7 + int(ph * 10))
        look = (look[0] + r.uniform(-1.5, 1.5), look[1] + r.uniform(-1, 1))
    # руки никогда не висят палками: локоть чуть согнут + лёгкий маятник
    eL = 14 + 6 * math.sin(t * 1.1 + ph) if elbowL is None else elbowL
    eR = 14 + 6 * math.sin(t * 1.2 + ph + 1) if elbowR is None else elbowR
    armL = armL + 3 * math.sin(t * 0.8 + ph)
    armR = armR + 3 * math.sin(t * 0.85 + ph + 2)
    # жестикуляция во время речи
    if talk:
        g = 0.5 + 0.5 * math.sin(t * 3.1 + ph)
        if armR < 40: armR += 25 * g; eR += 55 * g
    return _fig(c, x, ground, size, emo=emo, armL=armL, armR=armR, tilt=tilt, bob=bob, lean=lean, walk=walk,
                talk=talk, blink=blink, look=look, flip=flip, propR=propR, propL=propL, overrides=overrides,
                shadow=shadow, head_extra=head_extra, squash=squash, elbowL=eL, elbowR=eR, breath=breath,
                sway=sway, **kw)
for mod in (rig, M, V2):
    mod.figure = alive_figure
_head = rig.head_only
def alive_head(c, x, y, size, emo="happy", tilt=0, talk=0, blink=0, look=None, overrides=None, collar=True):
    t = NOW[0]; ph = (x * 0.013 + y * 0.007)
    return _head(c, x, y + 2 * math.sin(t * 1.7 + ph) * size / 70, size, emo, tilt + 3 * math.sin(t * 1.3 + ph),
                 talk, blink, look, overrides, collar)
for mod in (rig, M, V2):
    mod.head_only = alive_head

# ---------------- салон в перспективе (как вагон в референсе) ----------------
VX, VY = 960, 470            # точка схода
FOC, EYE = 1.5, 630
def P(x, y, z):
    """Проекция: x — вбок от прохода, y — высота (пол −200, потолок 980), z — глубина."""
    return VX + FOC * x / z, VY + FOC * (EYE - y) / z

def quad(pts, fill, stroke="#3a3f4c", sw=2.0, extra=""):
    return f'<polygon points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in pts)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw:.1f}" stroke-linejoin="round" {extra}/>'

CAB_DEFS = ('<linearGradient id="ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e6e0"/><stop offset="1" stop-color="#f7f5f0"/></linearGradient>'
            '<linearGradient id="seatg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b6f95"/><stop offset="1" stop-color="#3c4a6a"/></linearGradient>'
            '<linearGradient id="winsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ec5ec"/><stop offset="1" stop-color="#e2f2fb"/></linearGradient>'
            '<linearGradient id="carp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55607a"/><stop offset="1" stop-color="#3b4458"/></linearGradient>'
            '<radialGradient id="lamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffbe9" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe9" stop-opacity="0"/></radialGradient>')

def cabin_persp(t, red=0.0, heads=True, masks_t=None, shake_seed=0, emo_set=("scared", "shocked", "worried", "crying")):
    o = [f'<rect x="-300" y="-300" width="{W+600}" height="{H+600}" fill="#dcd8cf"/>']
    zf = 10.0                                # дальняя стенка
    hw, ht = 680, 980                        # полуширина салона, высота потолка (в px на z=1)
    # потолок, стены, пол
    o.append(quad([P(-hw, ht, 0.6), P(hw, ht, 0.6), P(hw, ht, zf), P(-hw, ht, zf)], "url(#ceil)", "none"))
    for s in (-1, 1):
        o.append(quad([P(s*hw, ht, 0.6), P(s*hw, -200, 0.6), P(s*hw, -200, zf), P(s*hw, ht, zf)], "#ece9e2", "none"))
    o.append(quad([P(-hw, -200, 0.6), P(hw, -200, 0.6), P(hw, -200, zf), P(-hw, -200, zf)], "#8a8f9c", "none"))
    o.append(quad([P(-150, -199, 0.6), P(150, -199, 0.6), P(150, -199, zf), P(-150, -199, zf)], "url(#carp)", "none"))
    for z in [1.2, 1.8, 2.6, 3.6, 4.9, 6.6, 8.6]:
        a, b = P(-150, -199, z), P(150, -199, z)
        o.append(f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}" stroke="#6c7690" stroke-width="{3/z*2:.1f}"/>')
    # дальняя стена: галлей, шторка, табло EXIT
    fx0, fy0 = P(-hw, ht, zf); fx1, fy1 = P(hw, -200, zf)
    o.append(f'<rect x="{fx0:.0f}" y="{fy0:.0f}" width="{fx1-fx0:.0f}" height="{fy1-fy0:.0f}" fill="#d9d4ca" stroke="#3a3f4c" stroke-width="2"/>')
    cx0, cy0 = P(-90, 640, zf); cx1, cy1 = P(90, -200, zf)
    o.append(f'<rect x="{cx0:.0f}" y="{cy0:.0f}" width="{cx1-cx0:.0f}" height="{cy1-cy0:.0f}" fill="#4d5d82" stroke="#3a3f4c" stroke-width="2"/>')
    for k in range(5):
        xx = lerp(cx0, cx1, (k + 0.5) / 5)
        o.append(f'<line x1="{xx:.0f}" y1="{cy0:.0f}" x2="{xx+2*math.sin(t*1.5+k):.0f}" y2="{cy1:.0f}" stroke="#3e4b6b" stroke-width="2"/>')
    ex, ey = P(0, 760, zf)
    o.append(f'<rect x="{ex-30:.0f}" y="{ey-10:.0f}" width="60" height="22" rx="3" fill="#2a8a4a"/><text x="{ex:.0f}" y="{ey+7:.0f}" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="16" fill="#fff">EXIT</text>')
    # окна по стенам
    for s in (-1, 1):
        for z in [0.8, 1.15, 1.6, 2.15, 2.8, 3.6, 4.6, 5.8, 7.2, 8.8]:
            x0, y0 = P(s*hw, 600, z); x1, y1 = P(s*hw, 600, z + 0.28)
            _, yb = P(s*hw, 330, z)
            w_ = abs(x1 - x0); h_ = (yb - y0)
            cxw = (x0 + x1) / 2
            o.append(f'<ellipse cx="{cxw:.1f}" cy="{(y0+yb)/2:.1f}" rx="{w_/2:.1f}" ry="{h_/2:.1f}" fill="url(#winsky)" stroke="#bdb6a8" stroke-width="{6/z+1:.1f}"/>')
    # багажные полки
    for s in (-1, 1):
        o.append(quad([P(s*hw, ht, 0.6), P(s*(hw-330), ht-120, 0.6), P(s*(hw-330), ht-120, zf), P(s*hw, ht, zf)], "#f2efe9", "#3a3f4c", 2))
        o.append(quad([P(s*(hw-330), ht-120, 0.6), P(s*(hw-330), 690, 0.6), P(s*(hw-330), 690, zf), P(s*(hw-330), ht-120, zf)], "#e3dfd6", "#3a3f4c", 2))
        for z in [1.5, 2.2, 3.1, 4.3, 5.8, 7.6]:
            a, b = P(s*(hw-330), ht-120, z), P(s*(hw-330), 690, z)
            o.append(f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}" stroke="#9e998e" stroke-width="{4/z+0.6:.1f}"/>')
            m = P(s*(hw-330), 740, z + 0.35)
            o.append(f'<rect x="{m[0]-9/z:.0f}" y="{m[1]-4/z:.0f}" width="{18/z+2:.0f}" height="{8/z+2:.0f}" rx="2" fill="#7f7a70"/>')
    # лампы потолка
    for z in [1.0, 1.6, 2.4, 3.4, 4.7, 6.4, 8.5]:
        lx, ly = P(0, ht - 5, z)
        o.append(f'<ellipse cx="{lx:.0f}" cy="{ly:.0f}" rx="{140/z:.0f}" ry="{18/z+2:.0f}" fill="#fffdf2" stroke="#c9c3b6" stroke-width="1.5"/>')
        o.append(f'<ellipse cx="{lx:.0f}" cy="{ly+40/z:.0f}" rx="{260/z:.0f}" ry="{90/z:.0f}" fill="url(#lamp)" opacity=".5"/>')
    defs = []
    # ряды кресел (дальние → ближние), 2 кресла с каждой стороны прохода
    rows = [8.6, 7.2, 5.9, 4.8, 3.9, 3.1, 2.4]
    for ri, z in enumerate(rows):
        for s in (-1, 1):
            for seat in range(2):
                xc = s * (280 + seat * 250)
                sx, sy = shake(t, -10, 3, decay=0, freq=20 + ri * 3 + seat * 5, seed=ri + seat) if red > 0 or masks_t is not None else (0, 0)
                # голова пассажира над спинкой
                if heads:
                    r = rnd(ri * 10 + (s + 1) * 3 + seat + 100)
                    c = rig.CROWD[r.randrange(len(rig.CROWD))]
                    emo = emo_set[r.randrange(len(emo_set))]
                    hx, hy = P(xc, 520, z + 0.12)
                    d, g = alive_head(c, hx + sx / z * 3, hy + sy / z * 3, 80 * FOC / z, emo, tilt=r.uniform(-8, 8),
                                      blink=bl(t, ri * 7 + seat + s), look=(r.uniform(-5, 5), r.uniform(-3, 2)), collar=True)
                    defs.append(d); o.append(g)
                # спинка кресла (вид сзади)
                tl = P(xc - 112, 430, z); br = P(xc + 112, -200, z)
                wpx = br[0] - tl[0]; hpx = br[1] - tl[1]
                o.append(f'<rect x="{tl[0]:.1f}" y="{tl[1]:.1f}" width="{wpx:.1f}" height="{hpx:.1f}" rx="{wpx*0.18:.1f}" fill="url(#seatg)" stroke="#2b3142" stroke-width="{4.5/z+0.8:.1f}"/>')
                o.append(f'<rect x="{tl[0]+wpx*0.12:.1f}" y="{tl[1]+hpx*0.04:.1f}" width="{wpx*0.76:.1f}" height="{hpx*0.2:.1f}" rx="{wpx*0.08:.1f}" fill="#f3f0ea" opacity=".95"/>')
                o.append(f'<rect x="{tl[0]+wpx*0.2:.1f}" y="{tl[1]+hpx*0.45:.1f}" width="{wpx*0.6:.1f}" height="{hpx*0.28:.1f}" rx="{wpx*0.05:.1f}" fill="#33405c" opacity=".7"/>')
                if masks_t is not None and t >= masks_t + ri * 0.05:
                    p = spring(t, masks_t + ri * 0.05 + seat * 0.03, k=16, damp=4)
                    top = P(xc, 690, z + 0.3)
                    mx = top[0] + 4 * math.sin(t * 6 + ri + seat); my = lerp(top[1], top[1] + 330 / z, p)
                    o.append(f'<line x1="{top[0]:.0f}" y1="{top[1]:.0f}" x2="{mx:.0f}" y2="{my:.0f}" stroke="#d7d1c4" stroke-width="{2.5/z+0.8:.1f}"/>'
                             f'<path d="M{mx-40/z:.0f},{my:.0f} L{mx+40/z:.0f},{my:.0f} L{mx+30/z:.0f},{my+50/z:.0f} L{mx-30/z:.0f},{my+50/z:.0f} Z" fill="#ffd23f" stroke="#b78a10" stroke-width="{2/z+0.6:.1f}"/>')
    # мягкий свет из окон
    for s in (-1, 1):
        a = P(s*hw, 600, 1.5); b = P(s*hw, 330, 1.5); c_ = P(s*120, -199, 2.2); d_ = P(s*300, -199, 1.2)
        o.append(f'<polygon points="{a[0]:.0f},{a[1]:.0f} {b[0]:.0f},{b[1]:.0f} {d_[0]:.0f},{d_[1]:.0f} {c_[0]:.0f},{c_[1]:.0f}" fill="#fff6d8" opacity=".10"/>')
    if red > 0:
        o.append(f'<rect x="-300" y="-300" width="{W+600}" height="{H+600}" fill="#ff2a1a" opacity="{red:.2f}" style="mix-blend-mode:multiply"/>')
    return CAB_DEFS + "".join(defs), "".join(o)
M.cabin_front = cabin_persp
V2.cabin_front = cabin_persp

# ---------------- кольцо-акцент (как у конкурента) ----------------
def glow_ring(x, y, rr, t, t0, dur=1.6):
    if t < t0 or t > t0 + dur: return ""
    p = (t - t0) / dur
    s = 0.6 + 0.4 * (1 - (1 - min(1, p * 3)) ** 3)
    op = min(1, p * 6) * (1 - max(0, (p - 0.7) / 0.3))
    sp = "".join(f'<path transform="translate({x + math.cos(a)*rr*1.05:.0f},{y + math.sin(a)*rr*1.05:.0f}) scale({0.6+0.4*math.sin(t*8+a*3):.2f})" d="M0,-16 L4,-4 L16,0 L4,4 L0,16 L-4,4 L-16,0 L-4,-4 Z" fill="#fff6c8"/>'
                 for a in (-1.0, -0.55, 2.3))
    return (f'<g opacity="{op:.2f}"><circle cx="{x}" cy="{y}" r="{rr*s:.0f}" fill="none" stroke="#fff1c4" stroke-width="5"/>'
            f'<circle cx="{x}" cy="{y}" r="{rr*s:.0f}" fill="none" stroke="#ffd36b" stroke-width="18" opacity=".35" filter="url(#blur8)"/>'
            f'<circle cx="{x}" cy="{y}" r="{rr*0.9*s:.0f}" fill="#ffe9a8" opacity=".12"/>{sp}</g>')

# акценты по времени v3 (по словам пользователя): (t0, x, y, r)
RINGS = [(8.92, 960, 470, 330), (10.96, 960, 560, 420), (30.8, 1180, 520, 300)]

def frame(t):
    NOW[0] = t
    tv = warp(t)
    svg = V2.frame(tv)
    extra = "".join(glow_ring(x, y, r, t, t0) for t0, x, y, r in RINGS)
    return svg.replace('<rect width="1920" height="1080" fill="url(#vig)"/></svg>', extra + '<rect width="1920" height="1080" fill="url(#vig)"/></svg>')

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    n = int(DUR * FPS)
    a = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    b = int(sys.argv[4]) if len(sys.argv) > 4 else n - 1
    step = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    for i in range(a, b + 1, step):
        open(os.path.join(out, f"{i:05d}.svg"), "w").write(frame(i / FPS))
