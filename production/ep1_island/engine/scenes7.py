"""Эпизод 4 «Infinite IQ but Had to Hide It» — школа, класс, лаборатория, кухня, кабинет, спортзал, улица, вставки.
Стиль IFNation: чистые интерьеры с деталями, мягкий холодный свет, крупные лица, передний план (парты) поверх персонажей."""
import math
import rig
from rig import CHAR, CROWD, H as HG
import scenes4 as S4
import scenes5 as S5
import scenes6 as S6
from scenes4 import draw_chars
from scenes5 import groups, people, alarm_light
from make import W, H, clamp, ease, lerp, rnd, bl

NOW = S4.NOW
BG = '<rect x="-600" y="-600" width="3120" height="2280" fill="{}"/>'

# ---------------- шляпа серого человека ----------------
_front = HG.front_hair
def _front7(i, hair, d):
    R = HG.R
    if hair == "fedora":
        return (f'<path d="M{-R*0.78},{-R*0.48} Q{-R*0.7},{-R*1.25} 0,{-R*1.2} Q{R*0.7},{-R*1.25} {R*0.78},{-R*0.48} Z" fill="#5b5f68"/>'
                f'<path d="M{-R*0.3},{-R*1.12} Q0,{-R*0.95} {R*0.3},{-R*1.12}" stroke="#44474f" stroke-width="6" fill="none"/>'
                f'<rect x="{-R*0.8}" y="{-R*0.66}" width="{R*1.6}" height="12" fill="#2a2c33"/>'
                f'<ellipse cx="0" cy="{-R*0.5}" rx="{R*1.32}" ry="12" fill="#4a4e57"/>')
    return _front(i, hair, d)
HG.front_hair = _front7

CHAR.update({
    "zkid":   dict(top="#6b2fd6", pants="#2a2c3d", shoes="#d0383a", hair="curl", star=True, kid=True),
    "tyler":  dict(top="#e14b3b", pants="#2f3a55", shoes="#f4f4f4", hair="spiky", kid=True),
    "leo":    dict(top="#2f9e8f", pants="#3a3550", shoes="#e8892e", hair="afro", kid=True),
    "pruitt": dict(top="#c0607a", pants="#3a3046", outfit="sweater", hair="bob_red"),
    "crane":  dict(top="#7a7f88", pants="#5d616a", outfit="suit", tie="#2e3138", hair="fedora", build="slim"),
    "gomez":  dict(top="#23305a", pants="#1d2440", outfit="suit", tie="#9b2c3c", hair="beard", build="wide"),
    "doctor": dict(top="#eef1f4", pants="#3a4250", outfit="shirt_tie", tie="#2f6fa8", hair="short"),
    "reporter": dict(top="#2f6fa8", pants="#22283a", outfit="suit", tie="#e14b3b", hair="bob_red"),
    "mayor":  dict(top="#1f2b4a", pants="#1a2238", outfit="suit", tie="#d4a72c", hair="granbun", build="wide"),
    "firefighter": dict(top="#c0392b", pants="#2a2a30", outfit="uniform", hair="hardhat", build="wide"),
})
KIDS = [c for c in CROWD if c.get("kid")] + [
    dict(top="#4f8fc9", pants="#2f3a55", hair="short", kid=True), dict(top="#f2994a", pants="#3a3550", hair="ponytail", kid=True),
    dict(top="#7bc47f", pants="#2b3248", hair="cap_back", kid=True), dict(top="#b28be0", pants="#33303f", hair="bob_red", kid=True),
    dict(top="#e0e4ea", pants="#2f3a55", hair="buns", kid=True), dict(top="#d9534f", pants="#2b3248", hair="round", kid=True)]

def kids(lt, n, y0, y1, seed, emos=("happy", "kind", "tired"), xs=(140, 1780), s0=34, s1=46, act=None, dx=0.0):
    r = rnd(seed); items = []
    for i in range(n):
        x = xs[0] + (xs[1] - xs[0]) * (i + r.uniform(0.2, 0.8)) / max(1, n) + dx * lt
        y = r.uniform(y0, y1)
        items.append(dict(c=KIDS[r.randrange(len(KIDS))], x=x, y=y, s=lerp(s0, s1, (y - y0) / max(1, y1 - y0)),
                          emo=emos[r.randrange(len(emos))], act=(act(i) if callable(act) else (act or "idle")), look=(r.uniform(-6, 6), 2)))
    return items

def layered(lt, p, rows, o, draw_row):
    """Персонажи и передний план (парты/столы) по слоям глубины: всё, что стоит дальше ряда, рисуется до него."""
    items = list(p.get("chars", []))
    for kk in p.get("kids", []): items += kids(lt, **kk)
    defs = ""
    for pp in p.get("people", []):
        d, g = people(lt, **pp); defs += d; o.append(g)
    items.sort(key=lambda c: c.get("y", 1000))
    done = 0
    for ry in sorted(rows):
        batch = [c for c in items[done:] if c.get("y", 1000) <= ry + 30]
        if batch:
            d, g = draw_chars(batch, lt, p.get("_dur", 3)); defs += d; o.append(g); done += len(batch)
        o.append(draw_row(ry))
    if done < len(items):
        d, g = draw_chars(items[done:], lt, p.get("_dur", 3)); defs += d; o.append(g)
    return defs

def desk(x, y, s=1.0, col="#b98a5a", top="#d4a978", legs="#5f6b78"):
    w, h = 220 * s, 26 * s
    return (f'<g><rect x="{x-w/2+10*s:.0f}" y="{y:.0f}" width="{8*s:.0f}" height="{120*s:.0f}" fill="{legs}"/>'
            f'<rect x="{x+w/2-18*s:.0f}" y="{y:.0f}" width="{8*s:.0f}" height="{120*s:.0f}" fill="{legs}"/>'
            f'<rect x="{x-w/2+6*s:.0f}" y="{y+h:.0f}" width="{w-12*s:.0f}" height="{52*s:.0f}" rx="{4*s:.0f}" fill="{col}"/>'
            f'<rect x="{x-w/2:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" rx="{6*s:.0f}" fill="{top}"/>'
            f'<rect x="{x-w/2:.0f}" y="{y+h-5*s:.0f}" width="{w:.0f}" height="{5*s:.0f}" fill="#000" opacity=".12"/></g>')

def window(x, y, w, h, tod="day", blinds=False):
    sky = {"day": ("#8cc4ec", "#e2f2fb"), "night": ("#0f1838", "#2a3466"), "sunset": ("#e98a5f", "#f8d29a"), "dawn": ("#9fb8e0", "#f6d8c2")}[tod]
    gid = f"win{int(x)}{int(y)}{tod}"
    o = [f'<defs><linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky[0]}"/><stop offset="1" stop-color="{sky[1]}"/></linearGradient></defs>',
         f'<rect x="{x-10}" y="{y-10}" width="{w+20}" height="{h+20}" rx="6" fill="#f4f6f8"/><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#{gid})"/>']
    if tod == "day":
        o.append(f'<ellipse cx="{x+w*0.3}" cy="{y+h*0.82}" rx="{w*0.4}" ry="{h*0.22}" fill="#7fb86a"/><ellipse cx="{x+w*0.8}" cy="{y+h*0.86}" rx="{w*0.35}" ry="{h*0.18}" fill="#6aa65a"/>')
    o.append(f'<rect x="{x+w/2-5}" y="{y}" width="10" height="{h}" fill="#f4f6f8"/><rect x="{x}" y="{y+h/2-5}" width="{w}" height="10" fill="#f4f6f8"/>')
    if blinds:
        o.append("".join(f'<rect x="{x}" y="{y+k*16}" width="{w}" height="9" fill="#e9edf0" opacity=".85"/>' for k in range(int(h * 0.45 / 16))))
    return "".join(o)

def clock(x, y, r=46, t=0.0, speed=1.0, broken=False):
    a1 = (t * speed * 6) % 360; a2 = (t * speed * 0.5) % 360
    if broken: a1, a2 = 200, 320
    return (f'<g transform="translate({x},{y})"><circle r="{r}" fill="#fdfdfb" stroke="#2a2c33" stroke-width="{r*0.14:.0f}"/>'
            + "".join(f'<rect x="-2" y="{-r*0.85:.0f}" width="4" height="{r*0.15:.0f}" fill="#2a2c33" transform="rotate({k*30})"/>' for k in range(12)) +
            f'<rect x="-3" y="{-r*0.72:.0f}" width="6" height="{r*0.72:.0f}" fill="#2a2c33" transform="rotate({a1:.0f})"/>'
            f'<rect x="-4" y="{-r*0.5:.0f}" width="8" height="{r*0.5:.0f}" fill="#2a2c33" transform="rotate({a2:.0f})"/><circle r="5" fill="#e14b3b"/></g>')

def smoke(t, amt, seed=3, n=26, col="#8d939b"):
    if amt <= 0: return ""
    r = rnd(seed); o = []
    for k in range(n):
        x = r.uniform(-200, 2100) + 40 * math.sin(t * 0.6 + k); y = r.uniform(-150, 420) + 260 * (1 - amt) * -1 + 20 * math.sin(t * 0.8 + k * 2)
        y = r.uniform(-100, 200 + 700 * amt) + 18 * math.sin(t * 0.7 + k)
        o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(140, 300):.0f}" fill="{col}" opacity="{0.13*amt+0.06:.2f}"/>')
    return f'<g filter="url(#blur20)">{"".join(o)}</g>'

# ---------------- интерьеры ----------------
def room(lt, dur, p):
    """kind: classroom / lab / kitchen / office / doctor. Передний план — парты/столы (ряды)."""
    t = NOW[0]; kind = p.get("kind", "classroom"); tod = p.get("tod", "day")
    wall = {"classroom": "#e6e0d0", "lab": "#d7e4e0", "kitchen": "#dfe6ea", "office": "#d6dbe2", "doctor": "#e9eef2"}[kind]
    o = [BG.format(wall)]
    floor_y = 770
    if kind == "classroom":
        o.append('<rect x="-600" y="560" width="3120" height="210" fill="#c9bfa8"/><rect x="-600" y="555" width="3120" height="12" fill="#a89a7e"/>')
        o.append(window(-260, 130, 300, 360, tod) + window(1700, 130, 300, 360, tod))
        o.append('<rect x="420" y="110" width="1080" height="420" rx="10" fill="#9aa3ab"/><rect x="436" y="126" width="1048" height="388" fill="#fbfcfd"/>')
        board = p.get("board", ["2x + 7 = 19", "x = 6", "√144 = 12"])
        for k, s in enumerate(board):
            o.append(f'<text x="{500 + (k % 2) * 520}" y="{220 + (k // 2) * 120}" font-family="Patrick Hand" font-size="64" fill="#2f5fa8">{s}</text>')
        o.append('<rect x="440" y="512" width="1040" height="14" fill="#7d868f"/>')
        o.append(clock(1600, 90, 40, t, 1.0))
        o.append('<rect x="120" y="560" width="160" height="210" fill="#2f6fa8" opacity=".0"/>')
        for k in range(6):   # плакаты-алфавит
            o.append(f'<rect x="{560 + k*140}" y="40" width="110" height="56" rx="4" fill="{["#f2c94c","#7bc47f","#4f8fc9","#e88aa8","#f2994a","#b28be0"][k]}"/>'
                     f'<text x="{615 + k*140}" y="82" text-anchor="middle" font-family="Luckiest Guy" font-size="38" fill="#fff">{"ABCDEF"[k]}</text>')
    elif kind == "lab":
        o.append('<rect x="-600" y="0" width="3120" height="770" fill="url(#tiles7)"/>')
        for sh in range(2):
            y = 170 + sh * 170
            o.append(f'<rect x="220" y="{y}" width="1480" height="16" fill="#8a6a4a"/>')
            r = rnd(11 + sh)
            for k in range(22):
                x = 240 + k * 66; h = r.uniform(50, 110); col = r.choice(["#5fb6e8", "#7be07b", "#f2994a", "#e88aa8", "#f2c94c", "#b28be0"])
                o.append(f'<rect x="{x}" y="{y-h:.0f}" width="38" height="{h:.0f}" rx="10" fill="{col}" opacity=".85" stroke="#ffffff88" stroke-width="3"/>'
                         f'<rect x="{x+12}" y="{y-h-14:.0f}" width="14" height="16" fill="#e6e9ec"/>')
        o.append('<rect x="1560" y="300" width="300" height="470" fill="#5f6b78"/><rect x="1580" y="320" width="260" height="450" fill="#8a96a3"/>'
                 '<rect x="1590" y="520" width="18" height="60" rx="6" fill="#2a2c33"/>')
        lock_open = p.get("unlock") is not None and lt >= p["unlock"]
        o.append(f'<rect x="1500" y="460" width="46" height="70" rx="6" fill="#2a2c33"/><circle cx="1523" cy="476" r="8" fill="{"#3fdc6a" if lock_open else "#ff3a3a"}"/>')
        o.append('<rect x="200" y="40" width="210" height="80" rx="8" fill="#c0392b"/><text x="305" y="94" text-anchor="middle" font-family="Luckiest Guy" font-size="40" fill="#fff">LAB 3</text>')
    elif kind == "kitchen":
        o.append('<rect x="-600" y="0" width="3120" height="300" fill="#e9edf0"/>')
        for k in range(7):
            o.append(f'<rect x="{560 + k*170}" y="40" width="160" height="230" rx="6" fill="#f6f7f8" stroke="#c9d0d6" stroke-width="4"/><rect x="{630 + k*170}" y="220" width="20" height="8" rx="3" fill="#8a96a3"/>')
        o.append(window(980, 330, 380, 260, tod))
        o.append('<rect x="520" y="600" width="1400" height="30" fill="#7d868f"/><rect x="520" y="630" width="1400" height="160" fill="#f6f7f8" stroke="#c9d0d6" stroke-width="4"/>')
        # холодильник
        o.append('<rect x="90" y="120" width="380" height="660" rx="22" fill="#eef1f4" stroke="#b9c2ca" stroke-width="6"/><rect x="90" y="380" width="380" height="8" fill="#b9c2ca"/>'
                 '<rect x="420" y="190" width="14" height="140" rx="6" fill="#9aa3ab"/><rect x="420" y="430" width="14" height="200" rx="6" fill="#9aa3ab"/>')
        cs = p.get("cards", 3)
        for k in range(cs):
            x = 130 + (k % 3) * 100; y = 420 + (k // 3) * 140
            o.append(f'<g transform="translate({x},{y}) rotate({(-6, 4, -2, 5, -4, 3)[k % 6]})"><rect width="90" height="120" fill="#fff" stroke="#ccc" stroke-width="2"/>'
                     f'<text x="45" y="90" text-anchor="middle" font-family="Caveat Brush" font-size="78" fill="#c0262b">C</text><circle cx="45" cy="8" r="9" fill="{["#e14b3b","#4f8fc9","#7bc47f"][k%3]}"/></g>')
        if p.get("medal"):
            o.append('<g transform="translate(190,180)"><path d="M-30,-40 L0,20 L30,-40" stroke="#2f6fa8" stroke-width="18" fill="none"/>'
                     '<circle cy="50" r="46" fill="#f2c94c" stroke="#c99a12" stroke-width="8"/><text y="66" text-anchor="middle" font-family="Luckiest Guy" font-size="44" fill="#9c7410">★</text></g>')
        if p.get("photos", True):
            o.append('<g transform="translate(300,200) rotate(4)"><rect width="110" height="90" fill="#fff"/><rect x="8" y="8" width="94" height="66" fill="#8cc4ec"/><circle cx="55" cy="46" r="20" fill="#1b1b22"/></g>')
    elif kind in ("office", "doctor"):
        if kind == "office":
            o.append('<rect x="-600" y="430" width="3120" height="340" fill="#8a6a4a"/><rect x="-600" y="425" width="3120" height="12" fill="#6b4f34"/>')
            o.append(window(1380, 90, 420, 300, tod, blinds=True))
            for k in range(3):
                o.append(f'<rect x="{240 + k*230}" y="120" width="180" height="140" rx="4" fill="#3a2c1c"/><rect x="{254 + k*230}" y="134" width="152" height="112" fill="#f6f1e3"/>'
                         f'<circle cx="{330 + k*230}" cy="215" r="16" fill="#d4a72c"/>')
            o.append('<rect x="1000" y="140" width="220" height="70" rx="6" fill="#23305a"/><text x="1110" y="187" text-anchor="middle" font-family="Luckiest Guy" font-size="34" fill="#fff">PRINCIPAL</text>')
            o.append('<rect x="60" y="300" width="160" height="470" fill="#5a6470"/>' + "".join(f'<rect x="70" y="{320+k*112}" width="140" height="96" fill="#6b7682"/><rect x="128" y="{360+k*112}" width="24" height="8" fill="#c9d0d6"/>' for k in range(4)))
        else:
            o.append('<rect x="-600" y="560" width="3120" height="210" fill="#c8d6df"/>')
            o.append(window(1400, 110, 380, 320, tod, blinds=True))
            o.append('<rect x="260" y="90" width="200" height="290" fill="#fff" stroke="#c9d0d6" stroke-width="4"/>' +
                     "".join(f'<text x="360" y="{150+k*52}" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="{48-k*9}" fill="#1d1f26">{s}</text>' for k, s in enumerate(["E", "F P", "T O Z", "L P E D", "PECFD"])))
            o.append(clock(960, 170, 64, t, 1.0, broken=p.get("clock_broken", False)))
            o.append('<rect x="600" y="400" width="720" height="20" fill="#9aa3ab"/>')
    o.append(f'<rect x="-600" y="{floor_y}" width="3120" height="900" fill="{ {"classroom": "#b9a98c", "lab": "#9fa8b0", "kitchen": "#cfc2a8", "office": "#5f6a7a", "doctor": "#cfd8dc"}[kind] }"/>'
             f'<rect x="-600" y="{floor_y}" width="3120" height="10" fill="#000" opacity=".12"/>')
    defs = '<pattern id="tiles7" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#dfeae6"/><rect width="58" height="58" fill="#e9f2ef"/></pattern>'
    # передний план
    rows = p.get("rows")
    if rows is None:
        rows = {"classroom": [880], "lab": [900], "kitchen": [920], "office": [930], "doctor": [930]}[kind]
    dx = p.get("desk_xs")
    def draw_row(ry):
        if kind == "classroom":
            ds = p.get("desk_s", 1.25) * clamp((ry - 560) / (max(rows) - 560), 0.3, 1.0)
            if ry < max(rows): xs = [160 + k * 320 for k in range(6)]
            else: xs = dx or ([480, 1440] if ds > 1.6 else [260, 700, 1220, 1660])
            return "".join(desk(x, ry, ds) for x in xs) + paper_on_desks(xs, ry, ds, p)
        if kind == "lab":
            xs = dx or [480, 1440]
            g = "".join(f'<rect x="{x-430}" y="{ry}" width="860" height="40" rx="6" fill="#262a31"/><rect x="{x-410}" y="{ry+40}" width="820" height="200" fill="#e6e9ec" stroke="#b9c2ca" stroke-width="4"/>' for x in xs)
            for x in xs:
                for k in range(4):
                    cx = x - 300 + k * 200; col = ["#5fb6e8", "#7be07b", "#e88aa8", "#f2c94c"][k]
                    g += (f'<path d="M{cx-14},{ry-70} L{cx-14},{ry-36} L{cx-40},{ry} L{cx+40},{ry} L{cx+14},{ry-36} L{cx+14},{ry-70} Z" fill="#ffffffaa" stroke="#9aa3ab" stroke-width="3"/>'
                          f'<path d="M{cx-30},{ry-14} L{cx+30},{ry-14} L{cx+40},{ry} L{cx-40},{ry} Z" fill="{col}"/>')
            return g
        if kind == "kitchen":
            return f'<rect x="420" y="{ry}" width="1100" height="34" rx="8" fill="#a07a52"/><rect x="470" y="{ry+34}" width="24" height="200" fill="#7a5a3a"/><rect x="1446" y="{ry+34}" width="24" height="200" fill="#7a5a3a"/>' + \
                   (f'<g transform="translate(1180,{ry-8})"><rect x="-40" y="-50" width="80" height="54" rx="6" fill="#fff"/><path d="M40,-40 q30,4 0,30" stroke="#fff" stroke-width="8" fill="none"/></g>' if p.get("mug", True) else "")
        # office / doctor
        col = "#6b4524" if kind == "office" else "#e6e9ec"
        g = f'<rect x="380" y="{ry}" width="1160" height="40" rx="6" fill="{col}"/><rect x="420" y="{ry+40}" width="1080" height="240" fill="{col}" opacity=".9"/>'
        if p.get("folder"):
            g += folder_svg(960, ry - 10, 1.0)
        if kind == "office":
            g += f'<rect x="1300" y="{ry-60}" width="150" height="60" rx="4" fill="#2a2c33"/><text x="1375" y="{ry-20}" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="22" fill="#d4a72c">MR. GOMEZ</text>'
        else:
            g += f'<g transform="translate(700,{ry-10})">' + "".join(f'<rect x="{k*46}" y="-36" width="40" height="36" rx="4" fill="{["#e14b3b","#4f8fc9","#f2c94c","#7bc47f"][k]}"/>' for k in range(4)) + '</g>'
        return g
    defs += layered(lt, p, rows, o, draw_row)
    if kind == "lab":
        sm = p.get("smoke", 0)
        if sm == "anim": sm = clamp(lt / max(1.0, dur))
        o.append(smoke(t, sm))
        if p.get("alarm"): o.append(alarm_light(t))
    if tod == "night":
        o.append('<rect x="-600" y="-600" width="3120" height="2280" fill="#1a2350" opacity=".28" style="mix-blend-mode:multiply"/>')
    return defs, "".join(o)

def paper_on_desks(xs, ry, s, p):
    if not p.get("papers", True): return ""
    return "".join(f'<g transform="translate({x-30},{ry-4}) skewX(-20)"><rect width="{70*s:.0f}" height="{12*s:.0f}" fill="#fff"/></g>' for x in xs)

def folder_svg(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="-150" y="-20" width="300" height="24" rx="4" fill="#c9a35a"/>'
            f'<rect x="-140" y="-34" width="280" height="18" fill="#fff" transform="rotate(-3)"/><text x="0" y="-2" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="16" fill="#c0262b">CONFIDENTIAL</text></g>')

def gym(lt, dur, p):
    t = NOW[0]
    o = [BG.format("#c9d3dc"), '<rect x="-600" y="0" width="3120" height="80" fill="#2f6fa8"/>']
    for k in range(5):   # трибуны
        y = 330 + k * 70
        o.append(f'<rect x="-600" y="{y}" width="3120" height="18" fill="#8a6a4a"/><rect x="-600" y="{y+18}" width="3120" height="52" fill="#a07a52" opacity=".5"/>')
    o.append('<rect x="860" y="110" width="200" height="130" fill="#fff" stroke="#e14b3b" stroke-width="6"/><circle cx="960" cy="250" r="44" fill="none" stroke="#e8892e" stroke-width="8"/>')
    o.append('<rect x="-600" y="680" width="3120" height="900" fill="#d6a86c"/>' + "".join(f'<rect x="-600" y="{690+k*44}" width="3120" height="3" fill="#b88a52"/>' for k in range(10)) +
             '<ellipse cx="960" cy="830" rx="300" ry="70" fill="none" stroke="#fff" stroke-width="6"/><rect x="955" y="680" width="10" height="400" fill="#fff"/>')
    defs = groups(lt, p, "", o)
    for k, (x0, y0, x1, y1, ph) in enumerate(p.get("balls", [])):   # летящие мячи
        q = ((lt + ph) % 1.2) / 1.2
        x = lerp(x0, x1, q); y = lerp(y0, y1, q) - 160 * math.sin(math.pi * q)
        o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="34" fill="#e14b3b"/><path d="M{x-30:.0f},{y:.0f} q30,-16 60,0" stroke="#a82a20" stroke-width="5" fill="none"/>')
    return defs, "".join(o)

def vending(lt, dur, p):
    """Коридор с автоматом: шкафчики, автомат, падающие чипсы."""
    t = NOW[0]
    o = [BG.format("#d9d4c6"), '<rect x="-600" y="760" width="3120" height="900" fill="#b9a98c"/>']
    for k in range(14):
        x = -300 + k * 120
        if 700 < x < 1240: continue
        o.append(f'<rect x="{x}" y="200" width="112" height="560" fill="{["#2f6fa8","#3a7ab2"][k%2]}" stroke="#1f3a55" stroke-width="4"/>'
                 + "".join(f'<rect x="{x+30}" y="{230+j*14}" width="52" height="6" fill="#1f3a55" opacity=".5"/>' for j in range(4)) +
                 f'<rect x="{x+90}" y="440" width="10" height="40" rx="3" fill="#cfd8dc"/>')
    o.append('<rect x="760" y="120" width="420" height="660" rx="16" fill="#c0392b"/><rect x="790" y="160" width="270" height="480" fill="#1d2a36"/>')
    cols = ["#f2c94c", "#e14b3b", "#4f8fc9", "#7bc47f", "#f2994a"]
    for row in range(5):
        for k in range(4):
            o.append(f'<rect x="{805+k*64}" y="{180+row*90}" width="48" height="64" rx="8" fill="{cols[(row+k)%5]}"/><rect x="{800+k*64}" y="{248+row*90}" width="58" height="6" fill="#9aa3ab"/>')
    o.append('<rect x="1080" y="200" width="80" height="200" rx="6" fill="#2a2c33"/>' + "".join(f'<rect x="{1092+(j%3)*22}" y="{220+(j//3)*30}" width="16" height="20" rx="3" fill="#9aa3ab"/>' for j in range(12)) +
             '<rect x="800" y="670" width="250" height="70" rx="6" fill="#111"/>')
    if p.get("drop"):
        for k in range(2):
            q = clamp((lt - 0.4 - k * 0.5) / 0.5)
            o.append(f'<rect x="{870+k*80}" y="{lerp(300, 680, q):.0f}" width="48" height="64" rx="8" fill="#f2c94c"/>')
    defs = groups(lt, p, "", o)
    return defs, "".join(o)

# ---------------- улица ----------------
def car(x, y, s=1.0, col="#7d838c", flip=False, who=None, emo="suspicious", look=(6, 0)):
    f = -1 if flip else 1
    g = [f'<g transform="translate({x},{y}) scale({f*s},{s})">',
         '<ellipse cx="0" cy="6" rx="300" ry="22" fill="#000" opacity=".22"/>',
         f'<path d="M-290,-40 L-280,-110 Q-200,-130 -150,-130 L-90,-200 Q0,-215 120,-200 L200,-130 Q280,-125 300,-90 L300,-40 Z" fill="{col}"/>',
         '<path d="M-70,-190 L-130,-132 L20,-132 L20,-194 Z" fill="#a9c6d8"/><path d="M40,-194 L40,-132 L180,-132 L118,-190 Z" fill="#a9c6d8"/>']
    if who:
        d, hg = rig.head_only(CHAR[who], -40, -150, 34, emo=emo, blink=bl(NOW[0], 9), look=look, collar=True)
        g.append(f'<clipPath id="cw{int(x)}"><path d="M-70,-190 L-130,-132 L20,-132 L20,-194 Z"/></clipPath><g clip-path="url(#cw{int(x)})">{hg}</g>')
    g.append('<rect x="-290" y="-70" width="590" height="10" fill="#000" opacity=".12"/>'
             '<circle cx="-180" cy="-30" r="46" fill="#1a1a1e"/><circle cx="190" cy="-30" r="46" fill="#1a1a1e"/>'
             '<circle cx="-180" cy="-30" r="20" fill="#9aa3ab"/><circle cx="190" cy="-30" r="20" fill="#9aa3ab"/>'
             '<rect x="270" y="-100" width="30" height="16" rx="4" fill="#fff3c0"/><rect x="-292" y="-100" width="18" height="16" rx="4" fill="#e14b3b"/></g>')
    return "".join(g)

def van(x, y, s=1.0, label="NEWS 4", col="#f4f6f8", acc="#2f6fa8"):
    return (f'<g transform="translate({x},{y}) scale({s})"><ellipse cx="0" cy="6" rx="260" ry="20" fill="#000" opacity=".2"/>'
            f'<rect x="-250" y="-260" width="420" height="230" rx="16" fill="{col}"/><path d="M170,-200 L240,-200 L270,-120 L270,-30 L170,-30 Z" fill="{col}"/>'
            f'<path d="M184,-188 L232,-188 L254,-126 L184,-126 Z" fill="#a9c6d8"/><rect x="-250" y="-130" width="420" height="40" fill="{acc}"/>'
            f'<text x="-40" y="-100" text-anchor="middle" font-family="Luckiest Guy" font-size="34" fill="#fff">{label}</text>'
            f'<rect x="-90" y="-300" width="12" height="44" fill="#9aa3ab"/><ellipse cx="-84" cy="-310" rx="60" ry="22" fill="#e6e9ec" stroke="#9aa3ab" stroke-width="4" transform="rotate(-20 -84 -310)"/>'
            f'<circle cx="-150" cy="-26" r="40" fill="#1a1a1e"/><circle cx="170" cy="-26" r="40" fill="#1a1a1e"/><circle cx="-150" cy="-26" r="16" fill="#9aa3ab"/><circle cx="170" cy="-26" r="16" fill="#9aa3ab"/></g>')

def street(lt, dur, p):
    """kind: school / house / news / hall / bus. car=(x, who) — серая машина."""
    t = NOW[0]; kind = p.get("kind", "school"); tod = p.get("tod", "day")
    sky = {"day": ("#7fb6e0", "#dbeef8"), "sunset": ("#e98a5f", "#f8d29a"), "night": ("#0b1430", "#2a3466"), "dawn": ("#9fb8e0", "#f6d8c2"), "gray": ("#8fa3b5", "#cdd6dc")}[tod]
    o = [f'<defs><linearGradient id="st_{tod}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{sky[0]}"/><stop offset="1" stop-color="{sky[1]}"/></linearGradient></defs>',
         f'<rect x="-600" y="-600" width="3120" height="2280" fill="url(#st_{tod})"/>']
    r = rnd(5)
    for k in range(5):
        cx = (k * 520 + t * 8) % 2800 - 400
        o.append(f'<g opacity=".9"><ellipse cx="{cx}" cy="{90 + 40*(k%2)}" rx="120" ry="34" fill="#fff"/><ellipse cx="{cx+70}" cy="{70 + 40*(k%2)}" rx="80" ry="40" fill="#fff"/></g>')
    if kind in ("school", "news"):
        o.append('<rect x="200" y="160" width="1520" height="560" fill="#b5553f"/>' +
                 "".join(f'<rect x="200" y="{170+k*28}" width="1520" height="3" fill="#8f3f2e" opacity=".6"/>' for k in range(20)) +
                 '<rect x="180" y="140" width="1560" height="34" fill="#e6e0d0"/>')
        for k in range(7):
            if k == 3: continue
            x = 260 + k * 210
            o.append(f'<rect x="{x}" y="230" width="150" height="150" fill="#cfe4f2" stroke="#e6e0d0" stroke-width="10"/><rect x="{x}" y="440" width="150" height="150" fill="#cfe4f2" stroke="#e6e0d0" stroke-width="10"/>')
        o.append('<rect x="860" y="430" width="200" height="290" fill="#3a4a5a"/><rect x="955" y="430" width="10" height="290" fill="#2a3440"/>'
                 '<rect x="760" y="200" width="400" height="110" rx="10" fill="#23305a"/><text x="960" y="250" text-anchor="middle" font-family="Luckiest Guy" font-size="40" fill="#fff">MAPLE RIDGE</text>'
                 '<text x="960" y="292" text-anchor="middle" font-family="Luckiest Guy" font-size="30" fill="#f2c94c">MIDDLE SCHOOL</text>'
                 '<rect x="1780" y="160" width="12" height="560" fill="#9aa3ab"/><path d="M1792,170 l120,30 l-120,30 Z" fill="#e14b3b"/>')
    elif kind == "house":
        for k, (x, col) in enumerate([(-200, "#9fb3c8"), (600, "#c8b39f"), (1400, "#a8c8a0")]):
            o.append(f'<rect x="{x}" y="340" width="560" height="380" fill="{col}"/><path d="M{x-40},350 L{x+280},150 L{x+600},350 Z" fill="#5a4a4a"/>'
                     f'<rect x="{x+230}" y="520" width="110" height="200" fill="#6b4524"/><rect x="{x+60}" y="420" width="120" height="100" fill="#e2f2fb" stroke="#fff" stroke-width="8"/>'
                     f'<rect x="{x+390}" y="420" width="120" height="100" fill="#e2f2fb" stroke="#fff" stroke-width="8"/>')
    elif kind == "hall":
        o.append('<rect x="300" y="200" width="1320" height="520" fill="#e6e0d0"/><path d="M260,210 L960,40 L1660,210 Z" fill="#cfc8b6"/>' +
                 "".join(f'<rect x="{360+k*180}" y="250" width="60" height="470" fill="#f4f1ea"/>' for k in range(8)) +
                 '<text x="960" y="180" text-anchor="middle" font-family="Luckiest Guy" font-size="54" fill="#5a5448">CITY HALL</text>')
    elif kind == "bus":
        for k in range(9):
            x = -400 + k * 300; h = r.uniform(260, 520)
            o.append(f'<rect x="{x}" y="{720-h:.0f}" width="260" height="{h:.0f}" fill="{r.choice(["#8b9bb3","#a0aec0","#7a889e"])}"/>' +
                     "".join(f'<rect x="{x+20+(j%4)*58}" y="{720-h+20+(j//4)*60:.0f}" width="38" height="40" fill="#e2f2fb" opacity=".8"/>' for j in range(int(h // 60) * 4)))
    # тротуар и дорога
    o.append('<rect x="-600" y="720" width="3120" height="90" fill="#c9c4b8"/><rect x="-600" y="810" width="3120" height="900" fill="#4a4e56"/>' +
             "".join(f'<rect x="{-500+k*260}" y="900" width="140" height="12" fill="#f2f2f2"/>' for k in range(13)))
    if kind == "bus":
        bx = p.get("bus_x", 300) + p.get("bus_v", 0) * lt
        o.append(f'<g transform="translate({bx:.0f},880)"><rect x="-420" y="-300" width="840" height="270" rx="26" fill="#f2c94c"/>' +
                 "".join(f'<rect x="{-390+k*120}" y="-270" width="100" height="100" rx="8" fill="#a9c6d8"/>' for k in range(7)) +
                 '<rect x="-420" y="-150" width="840" height="20" fill="#1d1f26"/><circle cx="-260" cy="-30" r="46" fill="#1a1a1e"/><circle cx="260" cy="-30" r="46" fill="#1a1a1e"/>'
                 '<rect x="300" y="-330" width="110" height="34" rx="6" fill="#1d1f26"/><text x="355" y="-304" text-anchor="middle" font-family="DejaVu Sans Mono" font-size="24" fill="#f2c94c">7</text></g>')
        o.append('<rect x="1500" y="420" width="14" height="300" fill="#2a2c33"/><rect x="1460" y="300" width="94" height="200" rx="12" fill="#2a2c33"/>' +
                 "".join(f'<circle cx="1507" cy="{340+k*60}" r="22" fill="{c}" opacity="{1 if k == (int(t)%3) else .25}"/>' for k, c in enumerate(["#e14b3b", "#f2c94c", "#3fdc6a"])))
    if kind == "news":
        for k, x in enumerate(p.get("vans", [260, 760, 1300, 1760])):
            o.append(van(x, 860 + (k % 2) * 30, 0.9, ["NEWS 4", "CHANNEL 9", "WKTV", "NEWS 12"][k % 4], acc=["#2f6fa8", "#e14b3b", "#3f9b5a", "#8e6cf0"][k % 4]))
    if kind == "hall":
        o.append('<rect x="760" y="620" width="400" height="150" fill="#23305a"/><rect x="900" y="560" width="120" height="80" fill="#6b4524"/><circle cx="960" cy="560" r="10" fill="#2a2c33"/>'
                 '<text x="960" y="710" text-anchor="middle" font-family="Luckiest Guy" font-size="36" fill="#f2c94c">THANK YOU, GENIUS</text>')
    if p.get("car") is not None:
        cx = p["car"]; cx = cx[0] + cx[1] * lt if isinstance(cx, tuple) else cx
        o.append(car(cx, 890, p.get("car_s", 1.0), who=p.get("car_who", "crane"), flip=p.get("car_flip", False), emo=p.get("car_emo", "suspicious")))
    defs = groups(lt, p, "", o)
    if p.get("flash"):   # вспышки камер
        for k in range(6):
            if (int(t * 7) + k * 3) % 5 == 0:
                o.append(f'<circle cx="{200 + k*300}" cy="{620 + (k%2)*80}" r="60" fill="#fff" opacity=".8" filter="url(#blur8)"/>')
    if tod == "night":
        o.append('<rect x="-600" y="-600" width="3120" height="2280" fill="#1a2350" opacity=".3" style="mix-blend-mode:multiply"/>')
    return defs, "".join(o)

def carclose(lt, dur, p):
    """Серый человек в машине крупно: размытая школа за окном, рамка двери, лист с оценкой."""
    d0, bgsvg = street(lt, dur, dict(kind=p.get("bgkind", "school"), tod=p.get("tod", "day"), chars=[]))
    o = [f'<g filter="url(#blur8)">{bgsvg}</g>', '<rect x="-600" y="-600" width="3120" height="2280" fill="#000" opacity=".25"/>']
    d, hg = rig.head_only(CHAR["crane"], 980, 560, 190, emo=p.get("emo", "suspicious"), blink=bl(NOW[0], 3), look=p.get("look", (-4, 6)),
                          talk=(S4.talk_state(lt, 6.5, 0) if p.get("talk") else 0))
    o.append(hg)
    if p.get("paper", True):
        o.append('<g transform="translate(1000,930) rotate(-4)"><rect x="-260" y="-120" width="520" height="300" fill="#fbfaf6" stroke="#ccc" stroke-width="3"/>'
                 + "".join(f'<rect x="-220" y="{-80+k*34}" width="{300 - (k%3)*60}" height="10" fill="#c9c4b8"/>' for k in range(6)) +
                 f'<circle cx="160" cy="-40" r="70" fill="none" stroke="#c0262b" stroke-width="10"/><text x="160" y="-12" text-anchor="middle" font-family="Caveat Brush" font-size="80" fill="#c0262b">{p.get("score","62")}</text></g>')
    o.append('<path d="M-600,-600 H2520 V1680 H-600 Z M260,150 L1660,150 L1720,1080 L200,1080 Z" fill="#5d626b" fill-rule="evenodd"/>'
             '<path d="M260,150 L1660,150 L1720,1080 L200,1080 Z" fill="none" stroke="#3e4249" stroke-width="30"/>')
    return d0 + d, "".join(o)

# ---------------- вставки ----------------
def paper(lt, dur, p):
    """kind: test / report / folder / schedule / coupon / cube."""
    t = NOW[0]; kind = p.get("kind", "test")
    o = [BG.format("#8a6a4a"), "".join(f'<rect x="-600" y="{-500+k*90}" width="3120" height="4" fill="#7a5a3a" opacity=".6"/>' for k in range(26))]
    def sheet(x, y, rot, score, name="ZERO", s=1.0, marks=True, erase=False):
        g = [f'<g transform="translate({x},{y}) rotate({rot}) scale({s})"><rect x="-380" y="-470" width="760" height="940" fill="#000" opacity=".25" transform="translate(14,16)"/>'
             '<rect x="-380" y="-470" width="760" height="940" fill="#fbfaf6"/>'
             f'<text x="-320" y="-380" font-family="Luckiest Guy" font-size="54" fill="#2a2c33">MATH TEST</text>'
             f'<text x="-320" y="-310" font-family="Patrick Hand" font-size="46" fill="#2f5fa8">Name: {name}</text>']
        for k in range(10):
            yy = -230 + k * 72
            g.append(f'<text x="-320" y="{yy}" font-family="Patrick Hand" font-size="40" fill="#2a2c33">{k+1}. {["3x+4=19","12×12","√81","7²−9","48÷6","2(x+3)=14","15% of 80","9×8","x/4=7","13+29"][k]}</text>')
            ans = ["5", "144", "9", "40", "8", "4", "12", "72", "28", "42"][k]
            wrong = k in p.get("wrong", ())
            if erase and k in p.get("wrong", ()):
                q = clamp((lt - 0.3 - list(p["wrong"]).index(k) * 0.35) / 0.3)
                g.append(f'<text x="120" y="{yy}" font-family="Patrick Hand" font-size="44" fill="#2f5fa8" opacity="{1-q:.2f}">{ans}</text>')
                g.append(f'<text x="120" y="{yy}" font-family="Patrick Hand" font-size="44" fill="#2f5fa8" opacity="{q:.2f}">{str(int(ans)+3)}</text>')
            else:
                g.append(f'<text x="120" y="{yy}" font-family="Patrick Hand" font-size="44" fill="#2f5fa8">{str(int(ans)+3) if wrong else ans}</text>')
            if marks:
                g.append(f'<text x="250" y="{yy}" font-family="Caveat Brush" font-size="50" fill="#c0262b">{"✗" if wrong else "✓"}</text>')
        if score:
            g.append(f'<circle cx="230" cy="-370" r="100" fill="none" stroke="#c0262b" stroke-width="12"/>'
                     f'<text x="230" y="-335" text-anchor="middle" font-family="Caveat Brush" font-size="{110 if len(score) < 4 else 84}" fill="#c0262b">{score}</text>')
        g.append('</g>')
        return "".join(g)
    if kind == "test":
        o.append(sheet(960, 560, p.get("rot", -3), p.get("score", "62%"), p.get("name", "ZERO"), marks=p.get("marks", True), erase=p.get("erase", False)))
        if p.get("erase"):
            q = (lt * 3) % 1
            k = int(clamp((lt - 0.3) / 0.35) * 0) if False else 0
            ex, ey = 1120 + 30 * math.sin(lt * 18), 380 + 70 * min(len(p.get("wrong", ())) - 1, int((lt - 0.2) / 0.35))
            o.append(f'<g transform="translate({ex:.0f},{ey:.0f}) rotate(-30)"><rect x="-20" y="-130" width="40" height="240" rx="6" fill="#f2c94c"/>'
                     f'<rect x="-20" y="-160" width="40" height="34" rx="6" fill="#e88aa8"/><path d="M-20,110 L0,150 L20,110 Z" fill="#e6c9a0"/></g>'
                     f'<g transform="translate({ex+60:.0f},{ey-40:.0f}) rotate(-30)"><ellipse rx="70" ry="60" fill="#1b1b22"/><rect x="-80" y="40" width="160" height="300" rx="40" fill="#6b2fd6"/></g>')
    elif kind == "folder":
        n = p.get("n", 9)
        for k in range(n):
            q = clamp((lt - k * 0.12) / 0.3)
            o.append(f'<g opacity="{q:.2f}">' + sheet(560 + k * 100, 560 + (k % 2) * 30 - 30 * q, -14 + k * 3.5, "62%", s=0.62, marks=False) + '</g>')
    elif kind == "report":
        o.append('<g transform="translate(960,540) rotate(-2)"><rect x="-420" y="-460" width="840" height="920" fill="#fbfaf6"/>'
                 '<text x="0" y="-370" text-anchor="middle" font-family="Luckiest Guy" font-size="60" fill="#23305a">REPORT CARD</text>'
                 '<text x="-360" y="-300" font-family="Patrick Hand" font-size="44" fill="#2a2c33">Student: Zero</text>')
        for k, subj in enumerate(["Math", "Science", "English", "History", "Art", "P.E."]):
            yy = -200 + k * 100
            o.append(f'<rect x="-360" y="{yy-56}" width="720" height="2" fill="#c9c4b8"/><text x="-340" y="{yy}" font-family="Patrick Hand" font-size="50" fill="#2a2c33">{subj}</text>'
                     f'<text x="280" y="{yy+6}" font-family="Caveat Brush" font-size="78" fill="#c0262b">C</text>')
        o.append('<text x="-340" y="420" font-family="Patrick Hand" font-size="40" fill="#5a5f6a">"Average. Never causes trouble."</text></g>')
    elif kind == "schedule":
        o.append('<g transform="translate(960,540) rotate(2)"><rect x="-520" y="-430" width="1040" height="860" fill="#fbfaf6"/>'
                 '<text x="0" y="-340" text-anchor="middle" font-family="Luckiest Guy" font-size="58" fill="#23305a">NEW BUS SCHEDULE</text>')
        q = clamp(lt / max(0.6, dur * 0.7))
        for row in range(7):
            for col in range(5):
                if row * 5 + col > q * 35: continue
                o.append(f'<rect x="{-460+col*190}" y="{-280+row*90}" width="170" height="70" rx="6" fill="{"#e9f2ef" if (row+col)%2 else "#f4f1ea"}"/>'
                         f'<text x="{-375+col*190}" y="{-230+row*90}" text-anchor="middle" font-family="DejaVu Sans Mono" font-size="34" fill="#2a2c33">{6+row}:{(col*12+7)%60:02d}</text>')
        o.append(f'<text x="420" y="380" text-anchor="end" font-family="Caveat Brush" font-size="60" fill="#c0262b" opacity="{clamp((lt-1.2)/0.4):.2f}">— anonymous</text></g>')
    elif kind == "coupon":
        o.append('<g transform="translate(960,540) rotate(-4)"><rect x="-560" y="-280" width="1120" height="560" rx="20" fill="#fbfaf6" stroke="#c0392b" stroke-width="14" stroke-dasharray="40 20"/>'
                 '<text x="0" y="-140" text-anchor="middle" font-family="Luckiest Guy" font-size="80" fill="#c0392b">FREE</text>'
                 '<text x="0" y="-30" text-anchor="middle" font-family="Luckiest Guy" font-size="64" fill="#23305a">ALTERNATOR CHECK</text>'
                 '<text x="0" y="80" text-anchor="middle" font-family="Patrick Hand" font-size="48" fill="#5a5f6a">Valid this week only!</text>'
                 '<text x="0" y="200" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="34" fill="#2a2c33">BOB\'S AUTO · MAIN ST</text></g>')
    elif kind == "cube":
        q = clamp((lt - p.get("solve", 0.6)) / 1.2)
        cols = ["#e14b3b", "#f2c94c", "#3f9b5a", "#2f6fa8", "#f2994a", "#f4f4f4"]
        r = rnd(7)
        scr = [[r.randrange(6) for _ in range(9)] for _ in range(3)]
        sol = [0, 1, 3]
        def face(pts_fn, fi):
            g = ""
            for k in range(9):
                i, j = k % 3, k // 3
                c = cols[sol[fi]] if r.random() < q * 1.3 or q >= 1 else cols[scr[fi][k]]
                a = pts_fn(i, j); b = pts_fn(i + 1, j); cc = pts_fn(i + 1, j + 1); d = pts_fn(i, j + 1)
                g += f'<path d="M{a[0]:.0f},{a[1]:.0f} L{b[0]:.0f},{b[1]:.0f} L{cc[0]:.0f},{cc[1]:.0f} L{d[0]:.0f},{d[1]:.0f} Z" fill="{c}" stroke="#111" stroke-width="10" stroke-linejoin="round"/>'
            return g
        u = 130; ox, oy = 960, 380
        top = lambda i, j: (ox + (i - j) * u * 0.87, oy + (i + j) * u * 0.5)
        left = lambda i, j: (ox - 3 * u * 0.87 + i * u * 0.87, oy + 1.5 * u + i * u * 0.5 + j * u)
        right = lambda i, j: (ox + i * u * 0.87, oy + 3 * u - i * u * 0.5 + j * u)
        rot = 8 * math.sin(lt * 10) * (1 - q)
        o.append(f'<g transform="rotate({rot:.1f} 960 560)">' + face(top, 0) + face(left, 1) + face(right, 2) + '</g>')
        o.append('<g transform="translate(1440,820) rotate(-20)"><ellipse rx="120" ry="100" fill="#1b1b22"/><rect x="-100" y="70" width="200" height="400" rx="60" fill="#6b2fd6"/></g>')
    return "", "".join(o)

def keypad(lt, dur, p):
    """Электронный замок крупно: клавиши, светодиод, скрепка в разъёме."""
    t = NOW[0]
    op = p.get("open")
    green = op is not None and lt >= op
    o = [BG.format("#8a96a3"), '<rect x="-600" y="-600" width="3120" height="2280" fill="#5f6b78" opacity=".4"/>',
         '<rect x="560" y="80" width="800" height="920" rx="40" fill="#2a2c33"/><rect x="600" y="120" width="720" height="840" rx="24" fill="#3a3d45"/>',
         f'<rect x="680" y="160" width="560" height="120" rx="10" fill="#0f1a14"/><text x="960" y="245" text-anchor="middle" font-family="DejaVu Sans Mono" font-size="70" fill="{"#3fdc6a" if green else "#ff5a4a"}">{"OPEN" if green else "LOCKED"}</text>']
    for k in range(12):
        i, j = k % 3, k // 3
        o.append(f'<rect x="{700+i*180}" y="{320+j*150}" width="150" height="120" rx="16" fill="#c9d0d6"/><text x="{775+i*180}" y="{400+j*150}" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="56" fill="#2a2c33">{"123456789*0#"[k]}</text>')
    led = "#3fdc6a" if green else ("#ff3a3a" if int(t * 4) % 2 else "#7a1f1a")
    o.append(f'<circle cx="1290" cy="220" r="26" fill="{led}"/><circle cx="1290" cy="220" r="60" fill="{led}" opacity=".3" filter="url(#blur8)"/>')
    # скрепка в разъёме сбоку
    o.append('<rect x="1340" y="760" width="60" height="40" rx="6" fill="#111"/>')
    wig = 6 * math.sin(lt * 30) * (0 if green else 1)
    o.append(f'<path d="M1380,{780+wig:.0f} L1620,{760+wig:.0f} Q1700,{756+wig:.0f} 1700,{700+wig:.0f} Q1700,{650+wig:.0f} 1640,{650+wig:.0f} L1500,{650+wig:.0f}" stroke="#d8dde3" stroke-width="12" fill="none" stroke-linecap="round"/>'
             f'<g transform="translate(1720,{760+wig:.0f}) rotate(-20)"><ellipse rx="110" ry="90" fill="#1b1b22"/><rect x="-60" y="60" width="180" height="420" rx="60" fill="#6b2fd6"/></g>')
    if p.get("smoke"): o.append(smoke(t, 0.7, seed=5))
    if p.get("alarm"): o.append(alarm_light(t))
    return "", "".join(o)

def tv(lt, dur, p):
    """Новости по ТВ: студия, баннер BREAKING, бегущая строка."""
    t = NOW[0]
    o = [BG.format("#1b1f2a"), '<rect x="160" y="60" width="1600" height="940" rx="30" fill="#111318"/>',
         '<rect x="200" y="100" width="1520" height="860" fill="#23305a"/>',
         '<circle cx="960" cy="420" r="420" fill="#2f6fa8" opacity=".5" filter="url(#blur20)"/>']
    pic = p.get("pic", "mystery")
    if pic == "mystery":
        o.append('<rect x="1060" y="160" width="560" height="420" rx="12" fill="#e6e9ec"/><circle cx="1340" cy="330" r="110" fill="#2a2c33"/>'
                 '<rect x="1220" y="430" width="240" height="160" rx="60" fill="#2a2c33"/><text x="1340" y="370" text-anchor="middle" font-family="Luckiest Guy" font-size="150" fill="#f2c94c">?</text>')
    elif pic == "zero":
        d, hg = rig.head_only(CHAR["zkid"], 1340, 360, 120, emo="determined", blink=bl(t, 4))
        o.append('<rect x="1060" y="160" width="560" height="420" rx="12" fill="#cfe4f2"/>' + hg)
    elif pic == "bus":
        o.append('<rect x="1060" y="160" width="560" height="420" rx="12" fill="#cfe4f2"/><rect x="1110" y="300" width="460" height="170" rx="20" fill="#f2c94c"/>' +
                 "".join(f'<rect x="{1130+k*86}" y="320" width="66" height="60" rx="6" fill="#a9c6d8"/>' for k in range(5)) +
                 '<circle cx="1190" cy="480" r="30" fill="#1a1a1e"/><circle cx="1490" cy="480" r="30" fill="#1a1a1e"/>')
    who = p.get("anchor", "reporter")
    if who:
        d, hg = rig.head_only(CHAR[who], 560, 420, 150, emo=p.get("emo", "happy"), talk=S4.talk_state(lt, 6.5, 0), blink=bl(t, 2))
        o.append(f'<rect x="380" y="540" width="360" height="300" rx="80" fill="{CHAR[who]["top"]}"/>' + hg)
    o.append('<rect x="200" y="690" width="1520" height="110" fill="#c0392b"/><rect x="200" y="690" width="330" height="110" fill="#fff"/>'
             '<text x="365" y="765" text-anchor="middle" font-family="Luckiest Guy" font-size="50" fill="#c0392b">BREAKING</text>'
             f'<text x="560" y="768" font-family="Luckiest Guy" font-size="62" fill="#fff">{p.get("head", "MYSTERY GENIUS STRIKES AGAIN")}</text>'
             '<rect x="200" y="800" width="1520" height="70" fill="#111318"/>')
    tick = p.get("tick", "TRAFFIC LIGHTS FIXED · HOSPITAL WAIT TIMES CUT IN HALF · WHO IS THE GENIUS? · ")
    x0 = 1720 - (lt * 260) % 2600
    o.append(f'<clipPath id="tk"><rect x="200" y="800" width="1520" height="70"/></clipPath><g clip-path="url(#tk)"><text x="{x0:.0f}" y="850" font-family="DejaVu Sans" font-weight="700" font-size="40" fill="#fff">{tick * 3}</text></g>')
    o.append('<rect x="200" y="100" width="1520" height="860" fill="#fff" opacity=".04"/><rect x="1580" y="120" width="120" height="44" rx="6" fill="#c0392b"/><text x="1640" y="152" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="26" fill="#fff">LIVE</text>')
    return "", "".join(o)

def ots(lt, dur, p):
    """Через плечо: фон-локация размыт слабее, собеседник крупно в фокусе, тёмная голова и фиолетовое плечо ZERO на переднем плане."""
    bg = p.get("bg", "room"); sub = dict(p.get("bgp", {})); sub.setdefault("chars", [])
    d0, bgsvg = S4.SCENES[bg](lt, dur, sub)
    o = [f'<g filter="url(#blur8)">{bgsvg}</g>', '<rect x="-600" y="-600" width="3120" height="2280" fill="#000" opacity=".08"/>']
    chars = [dict(ch) for ch in p.get("chars", [])]
    for ch in chars:
        c = CHAR.get(ch["c"], {}) if isinstance(ch["c"], str) else ch["c"]
        ch.setdefault("s", 150); ch.setdefault("y", 900 if c.get("kid") else 1250); ch.setdefault("x", 1250)
    d, g = draw_chars(chars, lt, dur); o.append(g)
    fg = p.get("fg", "zkid")
    dh, hg = rig.head_only(CHAR[fg], 330, 820, 300, emo="focused", blink=0, look=(8, 0), collar=False)
    o.append(f'<g filter="url(#blur8)"><ellipse cx="330" cy="1240" rx="420" ry="300" fill="{CHAR[fg]["top"]}"/>{hg}</g>')
    return d0 + d + dh, "".join(o)

def close7(lt, dur, p):
    """Крупный план для детей эп.4: голова в верхней трети кадра."""
    chars = []
    for ch in p.get("chars", []):
        ch = dict(ch); c = CHAR.get(ch["c"], {}) if isinstance(ch["c"], str) else ch["c"]
        if c.get("kid") and not c.get("gorilla"):
            ch.setdefault("s", 175); ch.setdefault("y", 1080)
        chars.append(ch)
    return S6.closeup6(lt, dur, dict(p, chars=chars))
S4.SCENES["close"] = close7

S7_SCENES = dict(room=room, gym=gym, vending=vending, street=street, carclose=carclose, paper=paper, keypad=keypad, tv=tv, ots=ots)
S4.SCENES.update(S7_SCENES)
S5.S5_SCENES.update(S7_SCENES)
