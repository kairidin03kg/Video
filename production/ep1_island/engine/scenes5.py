"""Эпизод 2 «Infinite IQ in a Zombie Apocalypse» — локации, зомби, действия.
Стиль как у эпизода 1 (IFNation-подобный): мягкий свет, перспектива, размытый фон на крупных планах."""
import math
import rig
from rig import CHAR, CROWD, H as HG
import scenes4 as S4
from scenes4 import draw_chars, act_kw, TOD, sky_sea, kite
from make import W, H, clamp, ease, lerp, rnd, palm
import assets2 as A

NOW = S4.NOW

# ---------------- зомби ----------------
HG.MOUTH["groan"] = ('<path d="M-14,34 Q-4,30 6,33 Q16,30 20,36 Q14,52 2,50 Q-10,52 -14,34 Z" fill="#3a0f1a"/>'
                     '<path d="M-6,34 l3,5 l3,-5 M8,34 l3,5 l3,-5" fill="#e8e2d4"/>')
HG.EMO["zombie"] = dict(pupil=0.1, look=(0, 0), lid=.32, lidtilt=4, brow=-6, browy=2, browcurve=2, mouth="groan")
HG.EMO["zombie2"] = dict(pupil=0.1, look=(0, 0), lid=.1, brow=10, browy=6, mouth="groan")
ZC = ["#6f7f6a", "#7d7466", "#5f6e78", "#80786a", "#6a6f5c", "#8a6f6a", "#5c6a60", "#77806f"]
ZCROWD = [dict(top=ZC[i % 8], pants=["#3a3a40", "#423a33", "#33383f"][i % 3], hair=h,
               **({"outfit": "dress"} if i % 5 == 2 else {}), **({"build": "wide"} if i % 4 == 3 else {}))
          for i, h in enumerate(["short", "bald", "long", "spiky", "bowl", "ponytail", "beard", "buns", "afro", "bob_red", "janitor", "chef"])]
CHAR.update({
    "mia":     dict(top="#f06aa0", pants="#3a3550", hair="pigtails", kid=True),
    "mom2":    dict(top="#4f8fc9", pants="#4f8fc9", outfit="dress", hair="ponytail"),
    "brody":   dict(top="#c0392b", pants="#2a2f3a", hair="cap_back", build="wide"),
    "jess":    dict(top="#2f9e8f", pants="#33303f", hair="beanie_red", build="slim"),
    "fenwick": dict(top="#3a3f56", pants="#2a2d3c", outfit="suit", tie="#9b2c3c", hair="suit"),
    "pizza":   dict(top="#e0453a", pants="#2a2a33", hair="cap_navy"),
    "dale":    dict(top="#7f8f78", pants="#3a3a40", hair="short", build="wide"),
})

_act = S4.act_kw
def act_kw2(act, lt, i=0):
    if act == "zombie":
        ph = lt * 2.2 + i * 1.7
        return dict(emo="zombie", walk=ph, bob=3 * abs(math.sin(ph)), armL=78 + 6 * math.sin(ph), armR=82 - 6 * math.sin(ph),
                    elbowL=-8, elbowR=-8, tilt=8 * math.sin(lt * 0.9 + i), look=(0, 0))
    if act == "zstand":
        return dict(emo="zombie", armL=70 + 3 * math.sin(lt + i), armR=74, elbowL=-5, elbowR=-5, tilt=10 * math.sin(lt * 0.6 + i))
    if act == "zfrozen":
        return dict(emo="zombie2", armL=80, armR=84, elbowL=-5, elbowR=-5, tilt=6)
    if act == "speaker":
        return dict(armL=150, armR=150, elbowL=15, elbowR=15, bob=4 * abs(math.sin(lt * 5)))
    if act == "skate":
        return dict(lean=10, armL=60, armR=40, elbowL=20, elbowR=40, bob=2 * math.sin(lt * 3))
    if act == "hug":
        return dict(armL=110, armR=110, elbowL=110, elbowR=110, bob=2 * math.sin(lt * 3))
    if act == "push":
        return dict(armL=95, armR=95, elbowL=10, elbowR=10, lean=12, bob=3 * math.sin(lt * 9))
    return _act(act, lt, i)
S4.act_kw = act_kw2

def zcrowd(lt, n, y0, y1, seed, xs=(40, 1880), s0=34, s1=52, act="zombie", dx=0.0):
    r = rnd(seed); items = []
    for i in range(n):
        x = r.uniform(*xs) + dx * lt * r.uniform(0.6, 1.2); y = r.uniform(y0, y1)
        items.append(dict(c=ZCROWD[r.randrange(len(ZCROWD))], x=x, y=y, s=lerp(s0, s1, (y - y0) / max(1, y1 - y0)), act=act, emo="zombie"))
    return draw_chars(items, lt + seed, 10)

def people(lt, n, y0, y1, seed, emos=("scared", "shocked"), xs=(60, 1860), s0=34, s1=48, act=None, dx=0.0):
    r = rnd(seed); items = []
    for i in range(n):
        x = r.uniform(*xs) + dx * lt; y = r.uniform(y0, y1)
        items.append(dict(c=CROWD[r.randrange(len(CROWD))], x=x, y=y, s=lerp(s0, s1, (y - y0) / max(1, y1 - y0)),
                          emo=emos[r.randrange(len(emos))], act=(act(i) if callable(act) else (act or "idle")), look=(r.uniform(-6, 6), 2)))
    return draw_chars(items, lt + seed, 10)

def groups(lt, p, defs, out):
    """Общие слои людей/зомби по параметрам шота."""
    for z in p.get("zombies", []):
        d, g = zcrowd(lt, **z); defs += d; out.append(g)
    for pp in p.get("people", []):
        d, g = people(lt, **pp); defs += d; out.append(g)
    d, g = draw_chars(p.get("chars", []), lt, p.get("_dur", 3)); defs += d; out.append(g)
    return defs

# ---------------- перспектива ----------------
VX, VY = 960, 470
def pz(x, y, z, foc=1.4, eye=560):
    return (VX + foc * x / z, VY + foc * (eye - y) / z)
def quad(pts, fill, stroke="none", sw=0, op=1.0):
    d = "M" + " L".join(f"{x:.0f},{y:.0f}" for x, y in pts) + " Z"
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" opacity="{op}"/>'

def alarm_light(t, k=1.0):
    a = (0.08 + 0.16 * max(0, math.sin(t * 6))) * k
    return f'<rect x="-600" y="-600" width="3120" height="2280" fill="#ff2020" opacity="{a:.2f}" style="mix-blend-mode:multiply"/>'

# ---------------- локации ----------------
def hallway(lt, dur, p):
    """Школьный коридор в перспективе: шкафчики, двери, лампы, тревога."""
    t = NOW[0]; o = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#d9d4c6"/>']
    hw, fl, cl = 620, -180, 900
    zs = [9, 1.0]
    o.append(quad([pz(-hw, fl, 9), pz(hw, fl, 9), pz(hw, fl, 0.7), pz(-hw, fl, 0.7)], "#b9a98c"))
    for k in range(14):                                   # плитка пола
        z = 0.8 + k * 0.6
        a, b = pz(-hw, fl, z), pz(hw, fl, z)
        o.append(f'<line x1="{a[0]:.0f}" y1="{a[1]:.0f}" x2="{b[0]:.0f}" y2="{b[1]:.0f}" stroke="#a8977a" stroke-width="2"/>')
    o.append(quad([pz(-hw, cl, 9), pz(hw, cl, 9), pz(hw, cl, 0.7), pz(-hw, cl, 0.7)], "#ece9e1"))
    o.append(quad([pz(-hw, fl, 9), pz(hw, fl, 9), pz(hw, cl, 9), pz(-hw, cl, 9)], "#cfd8dc"))
    o.append(quad([pz(-120, fl, 8.99), pz(120, fl, 8.99), pz(120, 420, 8.99), pz(-120, 420, 8.99)], "#8a6a4a"))
    for side in (-1, 1):
        o.append(quad([pz(side * hw, fl, 9), pz(side * hw, cl, 9), pz(side * hw, cl, 0.7), pz(side * hw, fl, 0.7)], "#e3dccb"))
        for k in range(16):                               # шкафчики
            z0 = 0.9 + k * 0.5; z1 = z0 + 0.46
            col = ["#2f6fa8", "#3a7ab2"][k % 2] if (k // 4) % 2 == 0 else "#d9534f"
            if k % 6 == 5:                                # дверь класса
                o.append(quad([pz(side * hw, fl, z0), pz(side * hw, 640, z0), pz(side * hw, 640, z1), pz(side * hw, fl, z1)], "#9c7650", "#5a4028", 2))
                continue
            o.append(quad([pz(side * hw, 0, z0), pz(side * hw, 560, z0), pz(side * hw, 560, z1), pz(side * hw, 0, z1)], col, "#1f3a55", 2))
            vx, vy = pz(side * hw, 470, z0 + 0.23)
            o.append(f'<circle cx="{vx:.0f}" cy="{vy:.0f}" r="{6/z0:.1f}" fill="#cfd8dc"/>')
    for k in range(7):                                    # лампы
        z = 1.2 + k * 1.1
        a, b = pz(-120, cl, z), pz(120, cl, z + 0.25)
        o.append(f'<rect x="{a[0]:.0f}" y="{a[1]:.0f}" width="{b[0]-a[0]:.0f}" height="{max(4,(b[1]-a[1])*-1+8):.0f}" fill="#fffbe8"/>')
    ex, ey = pz(0, 600, 8.9)
    o.append(f'<rect x="{ex-40:.0f}" y="{ey-16:.0f}" width="80" height="30" rx="4" fill="#1f9d55"/><text x="{ex:.0f}" y="{ey+6:.0f}" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="20" fill="#fff">EXIT</text>')
    defs = groups(lt, p, "", o)
    if p.get("alarm", True): o.append(alarm_light(t))
    return defs, "".join(o)

def pool(lt, dur, p):
    t = NOW[0]
    o = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#dfe9ee"/>']
    for x in range(-600, 2600, 60):
        o.append(f'<line x1="{x}" y1="-600" x2="{x}" y2="560" stroke="#c7d6de" stroke-width="2"/>')
    for k in range(5):
        o.append(f'<rect x="{80+k*380}" y="60" width="300" height="220" rx="10" fill="#bfe3f5" stroke="#9fb4c0" stroke-width="6"/>'
                 f'<polygon points="{120+k*380},60 {200+k*380},60 {150+k*380},280 {90+k*380},280" fill="#fff" opacity=".35"/>')
    o.append('<rect x="-600" y="560" width="3120" height="80" fill="#e9eef0"/><rect x="-600" y="636" width="3120" height="10" fill="#9fb4c0"/>')
    o.append('<rect x="-600" y="646" width="3120" height="1100" fill="#2fa7d0"/>')
    for k in range(4):
        y = 700 + k * 110
        o.append(f'<path d="M-600,{y} ' + " ".join(f"L{x},{y + 6*math.sin(x*0.02 + t*2 + k)}" for x in range(-600, 2600, 80)) + '" stroke="#e14b3b" stroke-width="6" stroke-dasharray="20 14" fill="none"/>')
    for k in range(18):
        x = (k * 157 + t * 30) % 2400 - 200; y = 680 + (k * 53) % 380
        o.append(f'<path d="M{x},{y} q30,-8 60,0" stroke="#fff" stroke-width="4" opacity=".5" fill="none"/>')
    o.append('<g stroke="#c9d3d8" stroke-width="12" fill="none"><path d="M1640,560 v-120 q0,-40 40,-40"/><path d="M1720,560 v-120 q0,-40 40,-40"/></g>')
    defs = ""
    # зомби заходят в воду: чем ниже по кадру, тем глубже (обрезаем ноги водой)
    if p.get("zombies"):
        d, g = zcrowd(lt, **p["zombies"][0]); defs += d
        o.append(f'<g>{g}</g>')
        o.append(f'<rect x="-600" y="{p.get("water_cut", 900)}" width="3120" height="900" fill="#2fa7d0" opacity=".85"/>')
    d, g = draw_chars(p.get("chars", []), lt, dur); defs += d; o.append(g)
    if p.get("alarm"): o.append(alarm_light(t, 0.7))
    return defs, "".join(o)

SHOPS = [("TOYS", "#e14b3b"), ("CANDY", "#f06aa0"), ("SPORTS", "#2f6fa8"), ("PIZZA", "#e8892e"), ("BOOKS", "#3f9b5a"),
         ("SHOES", "#8e6cf0"), ("CINEMA", "#d4a72c"), ("TECH", "#1f9f9c"), ("MUSIC", "#c9547a"), ("CAFE", "#8a5a3c")]
def mall(lt, dur, p):
    """Атриум торгового центра: 3 этажа балконов с магазинами, эскалаторы, световые лучи из купола."""
    t = NOW[0]; dark = p.get("dark", 0.0); night = p.get("night", False)
    o = [f'<rect x="-600" y="-600" width="3120" height="2280" fill="{"#2a2f45" if night else "#e9e4da"}"/>']
    o.append(f'<path d="M-600,-600 L2520,-600 L2520,-40 Q960,-200 -600,-40 Z" fill="{"#1a2240" if night else "#bfe0f0"}"/>')
    for k in range(9):
        o.append(f'<line x1="{-200+k*290}" y1="-200" x2="{-200+k*290}" y2="-60" stroke="#9fb4c0" stroke-width="8"/>')
    for fl in range(3):
        y = 40 + fl * 250; sc = 1.0
        o.append(f'<rect x="-600" y="{y+180}" width="3120" height="26" fill="#cfc8bb"/><rect x="-600" y="{y+170}" width="3120" height="10" fill="#9fb4c0"/>')
        for k in range(10):
            x = -380 + k * 300 + (fl % 2) * 120
            nm, col = SHOPS[(k + fl * 3) % len(SHOPS)]
            lit = 0.95 if not night else 0.55
            o.append(f'<rect x="{x}" y="{y}" width="260" height="170" fill="#f4efe6" stroke="#b9b1a3" stroke-width="3"/>'
                     f'<rect x="{x+14}" y="{y+46}" width="232" height="124" fill="{col}" opacity=".25"/>'
                     f'<rect x="{x+10}" y="{y+8}" width="240" height="34" rx="6" fill="{col}" opacity="{lit}"/>'
                     f'<text x="{x+130}" y="{y+34}" text-anchor="middle" font-family="Luckiest Guy" font-size="26" fill="#fff">{nm}</text>')
        o.append(f'<g opacity=".9">' + "".join(f'<rect x="{x}" y="{y+150}" width="8" height="30" fill="#9fb4c0"/>' for x in range(-600, 2600, 40)) + '</g>')
    o.append('<rect x="-600" y="790" width="3120" height="900" fill="#d8d0c2"/>')
    for k in range(-6, 8):
        o.append(f'<line x1="{960+k*120}" y1="790" x2="{960+k*420}" y2="1680" stroke="#c4bba9" stroke-width="3"/>')
    # эскалаторы
    mv = p.get("escal", "down")
    for ex, flip in ((720, -1), (1200, 1)):
        o.append(f'<g transform="translate({ex},0) scale({flip},1)"><path d="M0,790 L260,540 L320,540 L60,790 Z" fill="#9aa4ad"/>'
                 f'<path d="M0,790 L260,540" stroke="#1d1f26" stroke-width="16"/><path d="M60,790 L320,540" stroke="#1d1f26" stroke-width="16"/>')
        sh = (t * 40 * (1 if mv == "down" else -1 if mv == "up" else 0)) % 30
        for k in range(12):
            q = (k * 30 + sh) % 360 / 360
            o.append(f'<line x1="{lerp(0,260,q)+6:.0f}" y1="{lerp(790,540,q):.0f}" x2="{lerp(60,320,q)-6:.0f}" y2="{lerp(790,540,q):.0f}" stroke="#6b737c" stroke-width="5"/>')
        o.append('</g>')
    if not night:
        for k in range(5):
            x = 200 + k * 380
            o.append(f'<polygon points="{x},-120 {x+120},-120 {x+340},800 {x+160},800" fill="#fff8d8" opacity=".10"/>')
    defs = groups(lt, p, "", o)
    if dark:
        o.append(f'<rect x="-600" y="-600" width="3120" height="2280" fill="#060812" opacity="{0.75*dark:.2f}"/>')
        if p.get("flash"):
            fx = 960 + 500 * math.sin(t * 0.8)
            o.append(f'<circle cx="{fx:.0f}" cy="640" r="260" fill="#fff6d0" opacity=".14" filter="url(#blur20)"/>')
    return defs, "".join(o)

def shop(lt, dur, p):
    """Магазин-интерьер: полки с товарами. kind: toys / candy / control / dock."""
    t = NOW[0]; kind = p.get("kind", "toys")
    base = {"toys": "#f3e6d4", "candy": "#fbe3ec", "control": "#2a3140", "dock": "#7f7a72"}[kind]
    o = [f'<rect x="-600" y="-600" width="3120" height="2280" fill="{base}"/>']
    r = rnd(hash(kind) % 997)
    if kind in ("toys", "candy"):
        for row in range(4):
            y = 120 + row * 170
            o.append(f'<rect x="-600" y="{y+130}" width="3120" height="18" fill="#a07a52"/>')
            for k in range(26):
                x = -500 + k * 112
                if kind == "toys":
                    col = r.choice(["#e14b3b", "#2f6fa8", "#f2c94c", "#3f9b5a", "#8e6cf0", "#e8892e"])
                    h = r.uniform(60, 125)
                    o.append(f'<rect x="{x}" y="{y+130-h:.0f}" width="96" height="{h:.0f}" rx="6" fill="{col}" stroke="#00000033" stroke-width="3"/>'
                             f'<circle cx="{x+48}" cy="{y+130-h/2:.0f}" r="16" fill="#fff" opacity=".6"/>')
                else:
                    o.append(f'<rect x="{x+18}" y="{y+40}" width="62" height="90" rx="14" fill="#f2b632" stroke="#b07a12" stroke-width="4"/>'
                             f'<rect x="{x+14}" y="{y+30}" width="70" height="18" rx="6" fill="#c0392b"/>'
                             f'<rect x="{x+28}" y="{y+70}" width="42" height="26" rx="4" fill="#fff6d0"/>')
        o.append('<rect x="-600" y="820" width="3120" height="900" fill="#cdb894"/>')
        if kind == "toys" and p.get("bench", True):
            o.append('<rect x="460" y="760" width="1000" height="40" rx="8" fill="#8a5a32"/><rect x="500" y="800" width="30" height="200" fill="#6b4524"/><rect x="1390" y="800" width="30" height="200" fill="#6b4524"/>')
            for k in range(4):
                o.append(f'<g transform="translate({560+k*230},740)"><rect x="-60" y="-26" width="120" height="44" rx="12" fill="{["#e14b3b","#2f6fa8","#3f9b5a","#f2c94c"][k]}"/>'
                         f'<circle cx="-36" cy="22" r="14" fill="#1d1f26"/><circle cx="36" cy="22" r="14" fill="#1d1f26"/></g>')
    elif kind == "control":
        for k in range(3):
            for j in range(4):
                x = 200 + j * 400; y = 80 + k * 210
                o.append(f'<rect x="{x}" y="{y}" width="360" height="180" rx="8" fill="#0f1a24" stroke="#4a5566" stroke-width="6"/>'
                         f'<rect x="{x+10}" y="{y+10}" width="340" height="160" fill="#2b4a5a" opacity="{0.6+0.3*math.sin(t*3+k+j):.2f}"/>'
                         f'<text x="{x+20}" y="{y+40}" font-family="DejaVu Sans Mono" font-size="22" fill="#7df9ff">CAM {k*4+j+1:02d}</text>')
        o.append('<rect x="-600" y="760" width="3120" height="900" fill="#1f2530"/><rect x="100" y="720" width="1720" height="70" rx="10" fill="#3a4250"/>')
        for k in range(30):
            o.append(f'<circle cx="{160+k*55}" cy="755" r="9" fill="{["#e14b3b","#3f9b5a","#f2c94c"][k%3]}" opacity="{0.5+0.5*math.sin(t*4+k):.2f}"/>')
    else:   # dock — погрузочный док с воротами
        o.append('<rect x="260" y="80" width="1400" height="700" fill="#9a958c" stroke="#55514b" stroke-width="10"/>')
        op = p.get("door_open", 0.0)
        o.append(f'<rect x="280" y="100" width="1360" height="{660*(1-op):.0f}" fill="#b8b2a6"/>')
        for k in range(14):
            yy = 100 + k * 48 * (1 - op)
            o.append(f'<line x1="280" y1="{yy:.0f}" x2="1640" y2="{yy:.0f}" stroke="#8a857c" stroke-width="4"/>')
        o.append('<rect x="-600" y="780" width="3120" height="900" fill="#5a5650"/><rect x="-600" y="780" width="3120" height="20" fill="#f2c94c"/>')
        if op > 0:
            o.append(f'<rect x="280" y="{100+660*(1-op):.0f}" width="1360" height="{660*op:.0f}" fill="#1a1f2c"/>')
    defs = groups(lt, p, "", o)
    return defs, "".join(o)

def city(lt, dur, p):
    """Улица/парковка: силуэт города, дорога, машины, фонари. tod: day/sunset/night/cold."""
    t = NOW[0]; tod = p.get("tod", "day")
    sky = {"day": ("#7fb6e0", "#dbeef8"), "sunset": ("#e98a5f", "#f8d29a"), "night": ("#0b1430", "#2a3466"), "cold": ("#2a3a5c", "#7f9bbb"),
           "dawn": ("#9fb8e0", "#f6d8c2")}[tod]
    o = [f'<defs><linearGradient id="cs_{tod}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky[0]}"/><stop offset="1" stop-color="{sky[1]}"/></linearGradient></defs>',
         f'<rect x="-600" y="-600" width="3120" height="2280" fill="url(#cs_{tod})"/>']
    if tod in ("night", "cold"):
        r = rnd(9)
        o.append("".join(f'<circle cx="{r.uniform(-300,2200):.0f}" cy="{r.uniform(-200,350):.0f}" r="{r.uniform(1,2.4):.1f}" fill="#fff" opacity=".7"/>' for _ in range(90)))
        o.append('<circle cx="1550" cy="150" r="56" fill="#fdf6d8"/>')
    r = rnd(4)
    for layer, (col, h0, h1, y) in enumerate([("#8b9bb3" if tod in ("day", "dawn") else "#2b3352", 180, 420, 620), ("#6b7a92" if tod in ("day", "dawn") else "#1c2340", 120, 320, 640)]):
        x = -600
        while x < 2600:
            w = r.uniform(90, 200); h = r.uniform(h0, h1)
            o.append(f'<rect x="{x:.0f}" y="{y-h:.0f}" width="{w:.0f}" height="{h+20:.0f}" fill="{col}"/>')
            for wy in range(int(y - h) + 20, y - 20, 40):
                for wx in range(int(x) + 14, int(x + w) - 20, 34):
                    if r.random() < 0.35:
                        o.append(f'<rect x="{wx}" y="{wy}" width="16" height="20" fill="{"#ffe8a8" if tod in ("night", "cold") else "#cfe3f0"}" opacity=".7"/>')
            x += w + r.uniform(4, 20)
    if p.get("river"):
        o.append('<rect x="-600" y="640" width="3120" height="120" fill="#3d7fa8"/>' + "".join(
            f'<path d="M{(k*170+t*40)%2600-400:.0f},{690+(k%3)*20} q30,-6 60,0" stroke="#fff" opacity=".5" stroke-width="3" fill="none"/>' for k in range(16)))
        o.append('<rect x="-600" y="760" width="3120" height="900" fill="#6a6a6a"/>')
    else:
        o.append('<rect x="-600" y="640" width="3120" height="1100" fill="#5d5f66"/>')
        for k in range(-5, 7):
            o.append(f'<line x1="{960+k*160}" y1="700" x2="{960+k*480}" y2="1680" stroke="#f2f2f2" stroke-width="6" stroke-dasharray="30 30" opacity=".5"/>')
    for k, (cx, col) in enumerate([(200, "#c0392b"), (1500, "#2f6fa8"), (900, "#e8e2d4")]):
        if p.get("cars", True):
            o.append(f'<g transform="translate({cx},740) rotate({[-4,6,-2][k]})"><rect x="-130" y="-60" width="260" height="70" rx="20" fill="{col}"/>'
                     f'<path d="M-80,-60 L-50,-100 L60,-100 L90,-60 Z" fill="{col}"/><path d="M-70,-62 L-46,-92 L54,-92 L78,-62 Z" fill="#bfe3f5" opacity=".8"/>'
                     f'<circle cx="-80" cy="12" r="24" fill="#1d1f26"/><circle cx="80" cy="12" r="24" fill="#1d1f26"/></g>')
    for x in (100, 700, 1300, 1900):
        o.append(f'<rect x="{x}" y="380" width="10" height="300" fill="#3a3f4c"/><rect x="{x-30}" y="370" width="60" height="16" rx="6" fill="#3a3f4c"/>')
        if tod in ("night", "cold"):
            o.append(f'<polygon points="{x-25},386 {x+35},386 {x+120},690 {x-110},690" fill="#ffe8a8" opacity=".10"/>')
    if p.get("drone"):
        dx = lerp(p["drone"][0], p["drone"][1], clamp(lt / dur)); dy = 300 + 20 * math.sin(t * 3)
        o.append(f'<g transform="translate({dx:.0f},{dy:.0f})"><rect x="-70" y="-14" width="140" height="28" rx="10" fill="#e14b3b"/>'
                 f'<rect x="-30" y="12" width="60" height="40" rx="8" fill="#1d1f26"/><circle cx="0" cy="32" r="12" fill="#555"/>'
                 + "".join(f'<ellipse cx="{sx}" cy="-24" rx="{40*abs(math.sin(t*40+sx))+6:.0f}" ry="5" fill="#ccc" opacity=".8"/><rect x="{sx-4}" y="-24" width="8" height="12" fill="#333"/>' for sx in (-70, 70))
                 + "".join(f'<path transform="translate({60+k*36},{-20-k*10})" d="M0,0 q6,-12 0,-24 M6,-8 l10,-4" stroke="#fff" stroke-width="4" fill="none" opacity="{0.4+0.5*math.sin(t*6+k):.2f}"/>' for k in range(3))
                 + '</g>')
    defs = groups(lt, p, "", o)
    if tod == "cold":
        r = rnd(int(t * 8))
        o.append("".join(f'<circle cx="{(r.uniform(-200,2200)+t*30)%2400-200:.0f}" cy="{(r.uniform(-100,1200)+t*60)%1300-100:.0f}" r="{r.uniform(2,5):.1f}" fill="#fff" opacity=".8"/>' for _ in range(80)))
        o.append('<rect x="-600" y="-600" width="3120" height="2280" fill="#9fc8ff" opacity=".14"/>')
    if p.get("bridge"):
        o.append('<rect x="-600" y="820" width="3120" height="24" fill="#3a3f4c"/>' + "".join(f'<rect x="{x}" y="760" width="12" height="70" fill="#3a3f4c"/>' for x in range(-600, 2600, 90)))
    return defs, "".join(o)

def roof(lt, dur, p):
    t = NOW[0]; tod = p.get("tod", "night")
    d0, sky = city(lt, dur, dict(tod=tod, cars=False))
    o = [f'<g transform="translate(0,260)">{sky}</g>',
         '<rect x="-600" y="700" width="3120" height="1000" fill="#4a4f5c"/><rect x="-600" y="690" width="3120" height="24" fill="#6b7180"/>',
         '<rect x="1500" y="520" width="260" height="180" fill="#8a909c" stroke="#5a606c" stroke-width="6"/><rect x="200" y="560" width="200" height="140" fill="#8a909c"/>',
         '<rect x="1540" y="420" width="140" height="280" fill="#6b7180"/><rect x="1580" y="500" width="60" height="200" fill="#2a2f3a"/>']
    if p.get("speaker"):
        o.append('<g transform="translate(320,560)"><rect x="-70" y="-90" width="140" height="180" rx="14" fill="#1d1f26"/><circle cy="-30" r="40" fill="#3a3f4c"/><circle cy="50" r="22" fill="#3a3f4c"/></g>')
    defs = groups(lt, p, d0, o)
    return defs, "".join(o)

def stadium(lt, dur, p):
    t = NOW[0]; tod = p.get("tod", "dawn")
    d0, sky = city(lt, dur, dict(tod=tod, cars=False))
    o = [sky, '<path d="M-600,640 L-600,180 Q960,-40 2520,180 L2520,640 Z" fill="#8a96a8"/>',
         '<path d="M-500,640 L-500,230 Q960,40 2420,230 L2420,640 Z" fill="#6b7890"/>']
    for k in range(40):
        o.append(f'<rect x="{-480+k*75}" y="{260-abs(k-20)*4}" width="60" height="18" fill="#c0392b" opacity=".6"/>')
    for x in (-300, 2220):
        o.append(f'<rect x="{x}" y="-100" width="30" height="400" fill="#3a3f4c"/><rect x="{x-60}" y="-140" width="150" height="70" fill="#e8e2d4"/>')
    o.append('<rect x="600" y="360" width="720" height="300" fill="#3a3f4c"/><rect x="640" y="400" width="640" height="260" fill="#1d2230"/>')
    if p.get("gate_open", True):
        o.append('<rect x="640" y="400" width="640" height="260" fill="#9fd08a" opacity=".5"/>')
    o.append('<rect x="-600" y="660" width="3120" height="1000" fill="#7e8a6a"/>')
    for k in range(5):
        x = 80 + k * 400
        o.append(f'<path d="M{x},700 L{x+120},610 L{x+240},700 Z" fill="#e8e2d4" stroke="#b9b1a3" stroke-width="3"/><path d="M{x+110},620 L{x+120},610 L{x+130},620 L{x+130},700 L{x+110},700 Z" fill="#c0392b"/>')
    defs = groups(lt, p, d0, o)
    return defs, "".join(o)

def theater(lt, dur, p):
    t = NOW[0]
    o = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#16121c"/>']
    gl = 0.8 + 0.2 * math.sin(t * 2.5)
    o.append(f'<rect x="300" y="40" width="1320" height="520" fill="#cfe6ff" opacity="{0.85*gl:.2f}"/>')
    o.append(f'<polygon points="300,560 1620,560 2300,1200 -400,1200" fill="#cfe6ff" opacity=".08"/>')
    o.append(f'<g opacity=".7"><circle cx="960" cy="300" r="120" fill="#e8892e"/><rect x="600" y="380" width="720" height="60" fill="#3a5a8a"/></g>')
    defs = ""
    if p.get("crowd", True):
        d, g = people(lt, p.get("n", 30), 760, 1000, 12, p.get("emos", ("happy", "laughing", "kind")), s0=36, s1=50, act=p.get("act")); defs += d; o.append(g)
    for row in range(5):
        y = 700 + row * 80
        o.append(f'<rect x="-600" y="{y}" width="3120" height="70" rx="20" fill="#5a1f2a" opacity=".95"/>' + "".join(
            f'<rect x="{-560+k*130}" y="{y-40}" width="110" height="60" rx="20" fill="#7a2a3a"/>' for k in range(26)))
    d, g = draw_chars(p.get("chars", []), lt, dur); defs += d; o.append(g)
    return defs, "".join(o)

def rink(lt, dur, p):
    t = NOW[0]
    o = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#c9d8e6"/>',
         '<rect x="-600" y="-600" width="3120" height="900" fill="#3a4a66"/>']
    for k in range(8):
        o.append(f'<rect x="{-400+k*340}" y="120" width="200" height="40" rx="8" fill="#fff8d8" opacity=".9"/>')
    o.append('<rect x="-600" y="420" width="3120" height="160" fill="#2f6fa8"/><rect x="-600" y="420" width="3120" height="10" fill="#e14b3b"/>')
    o.append('<rect x="-600" y="580" width="3120" height="1100" fill="#eef6fb"/>')
    for k in range(10):
        o.append(f'<path d="M{-400+k*300},{620+(k%3)*80} q120,40 240,0" stroke="#cfe0ec" stroke-width="6" fill="none"/>')
    o.append('<line x1="-600" y1="900" x2="2520" y2="900" stroke="#e14b3b" stroke-width="8" opacity=".6"/><circle cx="960" cy="900" r="160" fill="none" stroke="#2f6fa8" stroke-width="6" opacity=".6"/>')
    defs = groups(lt, p, "", o)
    o.append('<rect x="-600" y="-600" width="3120" height="2280" fill="#bfe0ff" opacity=".10"/>')
    return defs, "".join(o)

def cctv(lt, dur, p):
    """Экран камеры наблюдения: зернистый, зелёно-серый, с REC."""
    t = NOW[0]
    sub = dict(p.get("sub", {})); sub.setdefault("kind", "dock")
    d0, inner = shop(lt, dur, sub) if p.get("loc", "dock") == "dock" else city(lt, dur, sub)
    o = [f'<g filter="url(#cctv)">{inner}</g>',
         '<rect x="-600" y="-600" width="3120" height="2280" fill="#1a3a2a" opacity=".35" style="mix-blend-mode:multiply"/>']
    o.append("".join(f'<rect x="0" y="{y}" width="1920" height="2" fill="#000" opacity=".18"/>' for y in range(0, 1080, 6)))
    rec = "#e14b3b" if int(t * 2) % 2 else "#7a1f1a"
    o.append(f'<circle cx="90" cy="80" r="16" fill="{rec}"/><text x="120" y="92" font-family="DejaVu Sans Mono" font-size="40" fill="#fff">REC</text>'
             f'<text x="1500" y="92" font-family="DejaVu Sans Mono" font-size="36" fill="#fff">{p.get("stamp","DAY 32  18:07")}</text>'
             '<text x="90" y="1030" font-family="DejaVu Sans Mono" font-size="34" fill="#fff">CAM 03 · LOADING DOCK</text>')
    return d0, "".join(o)

S5_SCENES = dict(hallway=hallway, pool=pool, mall=mall, shop=shop, city=city, roof=roof, stadium=stadium, theater=theater, rink=rink, cctv=cctv)
S4.SCENES.update(S5_SCENES)

_close = S4.closeup
def closeup2(lt, dur, p):
    bg = p.get("bg", "beach")
    if bg not in S5_SCENES: return _close(lt, dur, p)
    sub = dict(p.get("bgp", {})); sub.setdefault("chars", [])
    d0, bgsvg = S5_SCENES[bg](lt, dur, sub)
    w = [f'<g filter="url(#blur8)">{bgsvg}</g>', '<rect x="-600" y="-600" width="3120" height="2280" fill="#000" opacity=".10"/>']
    chars = [dict(ch) for ch in p.get("chars", [])]
    for ch in chars:
        c = CHAR.get(ch["c"], {}) if isinstance(ch["c"], str) else ch["c"]
        ch.setdefault("s", 210); ch.setdefault("y", 1060 if c.get("kid") else 1560)
    d, g = draw_chars(chars, lt, dur)
    return d0 + d, "".join(w) + g
S4.SCENES["close"] = closeup2
S4.closeup = closeup2

CCTV_DEF = ('<filter id="cctv"><feColorMatrix type="saturate" values="0.15"/><feGaussianBlur stdDeviation="1.2"/></filter>')
