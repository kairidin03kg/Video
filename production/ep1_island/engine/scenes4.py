"""Сцены полного эпизода (после первой минуты). Стиль IFNation: мягкий свет, приглушённая палитра,
персонажи в полный рост/по пояс, глубина резкости, медленный наезд камеры, смена плана каждые 2–3 с."""
import math
import rig
from rig import CHAR, CROWD
from make import (W, H, clamp, ease, eout, back, lerp, kf, spring, shake, rnd, cam, talk_state, bl,
                  plate_dark, pink_label, hand_text, big_title, comic_burst, bubble, palm, timer_box)
import assets2 as A
import island3 as I

# доп. персонажи
CHAR.update({
    "nia":    dict(top="#2aa7a0", pants="#2b3a4a", hair="ponytail", build="slim"),
    "mom":    dict(top="#d9735f", pants="#3a3046", outfit="dress", hair="long"),
    "okafor": dict(top="#4f8a5a", pants="#33304a", outfit="dress", hair="granbun"),
    "ortiz":  dict(top="#8a6a4a", pants="#2e2a2a", outfit="sweater", hair="beard"),
})

NOW = [0.0]          # абсолютное время (для «живости»)

# ---------------- действия персонажа → параметры фигуры ----------------
def act_kw(act, lt, i=0):
    """lt — локальное время шота. Возвращает kwargs для figure (без c/x/ground/size)."""
    k = {}
    if act == "talk":
        k.update(talk=talk_state(lt, 6.5, i), armR=20 + 25 * (0.5 + 0.5 * math.sin(lt * 2.7 + i)), elbowR=60)
    elif act == "shout":
        k.update(talk=talk_state(lt, 7.5, i), emo="furious", armR=120, armL=40, elbowR=30, elbowL=30, bob=6 * abs(math.sin(lt * 7)))
    elif act == "walk":
        k.update(walk=lt * 7.5 + i, bob=4 * abs(math.sin(lt * 7.5 + i)), armL=12 * math.sin(lt * 7.5 + i), armR=-12 * math.sin(lt * 7.5 + i))
    elif act == "run":
        k.update(walk=lt * 13 + i, bob=10 * abs(math.sin(lt * 13 + i)), armL=35 * math.sin(lt * 13 + i), armR=-35 * math.sin(lt * 13 + i),
                 elbowL=80, elbowR=80, lean=6)
    elif act == "point":
        k.update(armR=95 + 3 * math.sin(lt * 2), elbowR=5)
    elif act == "laugh":
        lb = abs(math.sin(lt * 9 + i))
        k.update(emo="laughing", talk=(4 if lb > 0.5 else 0), bob=8 * lb, tilt=-6 + 4 * math.sin(lt * 9 + i), armL=25, armR=25, elbowL=100, elbowR=100)
    elif act == "cheer":
        k.update(emo="happy", armL=150 + 15 * math.sin(lt * 8 + i), armR=150 + 15 * math.sin(lt * 8 + i + 1), elbowL=10, elbowR=10,
                 bob=14 * abs(math.sin(lt * 6 + i)), talk=4)
    elif act == "cry":
        k.update(emo="sobbing", armL=40, armR=40, elbowL=130, elbowR=130, bob=3 * abs(math.sin(lt * 10)), tilt=6)
    elif act == "think":
        k.update(armR=30, elbowR=140, tilt=-6, look=(6, -5))
    elif act == "cross":
        k.update(armL=25, armR=25, elbowL=115, elbowR=115)
    elif act == "wave":
        k.update(armR=140, elbowR=20 + 25 * math.sin(lt * 9))
    elif act == "dig":
        sw = math.sin(lt * 5 + i)
        k.update(armL=60 + 30 * sw, armR=60 + 30 * sw, elbowL=40, elbowR=40, lean=10 + 6 * sw, bob=4 * sw)
    elif act == "carry":
        k.update(armL=80, armR=80, elbowL=60, elbowR=60, walk=lt * 6 + i, bob=4 * abs(math.sin(lt * 6)))
    elif act == "hold":
        k.update(armR=55, elbowR=60)
    elif act == "shrug":
        k.update(armL=35, armR=35, elbowL=-60, elbowR=-60)
    elif act == "scared":
        k.update(armL=30, armR=30, elbowL=120, elbowR=120, bob=2 * math.sin(lt * 25))
    return k

def draw_chars(chars, lt, dur):
    defs, out = "", ""
    for i, ch in enumerate(sorted(chars, key=lambda c: c.get("y", 1000))):
        c = CHAR[ch["c"]] if isinstance(ch["c"], str) else ch["c"]
        act = ch.get("act", "idle")
        x = ch.get("x", 960)
        if "x1" in ch:                               # переход x → x1 за шот
            q = clamp((lt - ch.get("t0", 0)) / max(0.1, ch.get("tw", dur)))
            x = lerp(x, ch["x1"], q if act in ("walk", "run", "carry") else ease(q))
            if q >= 1 and act in ("walk", "run", "carry"): act = ch.get("then", "idle")
        kw = dict(emo=ch.get("emo", "happy"), blink=bl(NOW[0], i * 13 + int(x) % 7), look=ch.get("look", (0, 2)))
        kw.update(act_kw(act, lt, i))
        for key in ("emo", "propR", "propL", "head_extra", "flip", "overrides"):
            if key in ch: kw[key] = ch[key]
        if act in ("laugh", "cry", "cheer") and "emo" not in ch: pass
        d, g = rig.figure(c, x, ch.get("y", 1000), ch.get("s", 90), **kw)
        defs += d; out += g
    return defs, out

def crowd(lt, n, y0, y1, seed, emos=("happy", "kind", "worried"), xs=(60, 1860), s0=34, s1=48, act=None):
    r = rnd(seed); items = []
    for i in range(n):
        x = r.uniform(*xs); y = r.uniform(y0, y1)
        items.append(dict(c=CROWD[r.randrange(len(CROWD))], x=x, y=y, s=lerp(s0, s1, (y - y0) / max(1, y1 - y0)),
                          emo=emos[r.randrange(len(emos))], act=(act(i) if callable(act) else (act or "idle")), look=(r.uniform(-6, 6), 2)))
    return draw_chars(items, lt + seed, 10)

# ---------------- палитры времени суток ----------------
TOD = {
    "day":    dict(sky=("#6fb4e6", "#d6eef8"), sea=("#3fb6c8", "#1f86b0"), sand=("#ead7a8", "#dcc28d"), light="#fff4d6", tint=None),
    "sunset": dict(sky=("#e98a5f", "#f8d29a"), sea=("#3d8fa8", "#245f86"), sand=("#e2bf8e", "#c9a272"), light="#ffd6a0", tint=("#ff9a5a", .10)),
    "dawn":   dict(sky=("#9fb8e0", "#f6d8c2"), sea=("#5aa6c0", "#2c6f96"), sand=("#e6cfa6", "#cdb48a"), light="#ffe7cf", tint=None),
    "night":  dict(sky=("#0b1430", "#26305e"), sea=("#163a5c", "#0b2238"), sand=("#5e5670", "#4a435c"), light="#ffb070", tint=("#203070", .18)),
    "storm":  dict(sky=("#4b5f52", "#8ea088"), sea=("#2e5a5e", "#1b3a40"), sand=("#9c9478", "#7f785f"), light="#d8e6c0", tint=("#203a30", .15)),
    "gray":   dict(sky=("#8fa3b5", "#cdd6dc"), sea=("#4f8a9c", "#2f5f74"), sand=("#d6c8a4", "#bfb08c"), light="#eef2f4", tint=None),
}

def sky_sea(tod, t, horizon=470, sun=True):
    P = TOD[tod]; o = []
    o.append(f'<defs><linearGradient id="sk_{tod}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{P["sky"][0]}"/><stop offset="1" stop-color="{P["sky"][1]}"/></linearGradient>'
             f'<linearGradient id="se_{tod}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{P["sea"][0]}"/><stop offset="1" stop-color="{P["sea"][1]}"/></linearGradient></defs>')
    o.append(f'<rect x="-600" y="-600" width="{W+1200}" height="{horizon+600}" fill="url(#sk_{tod})"/>')
    if tod == "night":
        r = rnd(5)
        for i in range(120):
            x = r.uniform(-300, W + 300); y = r.uniform(-200, horizon - 60)
            o.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(1,2.4):.1f}" fill="#fff" opacity="{0.4+0.5*(0.5+0.5*math.sin(t*r.uniform(1,3)+i)):.2f}"/>')
        o.append(f'<circle cx="1500" cy="160" r="60" fill="#fdf6d8"/><circle cx="1500" cy="160" r="180" fill="#fdf6d8" opacity=".12" filter="url(#blur20)"/>')
    elif sun and tod in ("day", "dawn", "sunset"):
        sy = {"day": 150, "dawn": horizon - 60, "sunset": horizon - 90}[tod]
        o.append(f'<circle cx="1560" cy="{sy}" r="260" fill="{P["light"]}" opacity=".45" filter="url(#blur20)"/><circle cx="1560" cy="{sy}" r="70" fill="#fffaf0" opacity=".95"/>')
    if tod != "night":
        cop = 0.85 if tod != "storm" else 0.95
        o.append(A.cloud_layer(t, 10, 3, 5, 40, horizon - 180, 0.5, 0.9, cop))
    o.append(f'<rect x="-600" y="{horizon}" width="{W+1200}" height="{H+600}" fill="url(#se_{tod})"/>')
    r = rnd(7)
    for i in range(30):
        wx = r.uniform(-300, W + 300) + 20 * math.sin(t * 0.7 + i); wy = r.uniform(horizon + 10, horizon + 260)
        ww = r.uniform(20, 70) * (0.4 + (wy - horizon) / 300)
        o.append(f'<path d="M{wx-ww:.0f},{wy:.0f} q{ww/2:.0f},-5 {ww:.0f},0 q{ww/2:.0f},5 {ww:.0f},0" stroke="#ffffff" stroke-opacity=".28" stroke-width="2.5" fill="none"/>')
    return "".join(o)

def sand(tod, t, y=650):
    P = TOD[tod]; foam = 6 * math.sin(t * 1.4)
    return (f'<path d="M-600,{y+20} Q{W*0.3},{y-25} {W*0.6},{y} T{W+600},{y-10} L{W+600},{H+600} L-600,{H+600} Z" fill="{P["sand"][1]}"/>'
            f'<path d="M-600,{y+55} Q{W*0.3},{y+5} {W*0.6},{y+28} T{W+600},{y+18} L{W+600},{H+600} L-600,{H+600} Z" fill="{P["sand"][0]}"/>'
            f'<path d="M-600,{y+18+foam:.0f} Q{W*0.3},{y-27+foam:.0f} {W*0.6},{y-2+foam:.0f} T{W+600},{y-12+foam:.0f}" stroke="#ffffff" stroke-width="7" fill="none" opacity=".7"/>')

# ---------------- реквизит пляжа ----------------
def hammock(x, y, w, t, ph=0):
    sag = 40 + 4 * math.sin(t * 1.5 + ph)
    return (f'<path d="M{x},{y} Q{x+w/2},{y+sag*2} {x+w},{y}" stroke="#2f5f9a" stroke-width="16" fill="none" stroke-linecap="round"/>'
            f'<path d="M{x},{y} Q{x+w/2},{y+sag*2} {x+w},{y}" stroke="#9fb7d8" stroke-width="4" fill="none" stroke-dasharray="10 10"/>')

def fire(x, y, t, s=1.0):
    return f'<g transform="translate({x},{y}) scale({s})">' + A.campfire(0, 0, t)[len('<g transform="translate(0,0)">'):]

def wing_wreck(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s}) rotate(-8)"><path d="M0,0 L520,-30 L560,10 L30,60 Z" fill="#d5dce4" stroke="#7d8896" stroke-width="4"/>'
            f'<path d="M40,20 L520,-8" stroke="#9aa6b4" stroke-width="3"/><path d="M500,-28 L560,-80 L580,-70 L556,8 Z" fill="#1f9f9c"/></g>')

def slide_tree(x, y, t):
    return (f'<g transform="translate({x},{y})"><path d="M0,0 L60,0 L520,330 L520,380 L440,380 L0,60 Z" fill="#f2c94c" stroke="#b78a10" stroke-width="5"/>'
            f'<path d="M20,20 L480,350" stroke="#fff2b0" stroke-width="10" opacity=".7"/></g>')

def radio_table(x, y, t, glow=1.0):
    return A.coconut_radio(x, y, t, glow)

def sos_letters(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s},{s*0.35})" fill="#e14b3b" stroke="#8a2a20" stroke-width="6">'
            '<path d="M-260,-60 h140 v40 h-100 v20 h100 v100 h-140 v-40 h100 v-20 h-100 Z"/><rect x="-80" y="-60" width="160" height="160" rx="40" fill="none" stroke-width="40" stroke="#e14b3b"/>'
            '<path d="M120,-60 h140 v40 h-100 v20 h100 v100 h-140 v-40 h100 v-20 h-100 Z"/></g>')

def kite(x, y, t, string_to=None):
    sw = 8 * math.sin(t * 2)
    k = (f'<g transform="translate({x+sw:.0f},{y+4*math.cos(t*1.7):.0f}) rotate({sw:.0f})"><path d="M0,-40 L28,0 L0,50 L-28,0 Z" fill="#e2453a" stroke="#8a2a20" stroke-width="3"/>'
         f'<path d="M0,-40 L0,50 M-28,0 L28,0" stroke="#fff" stroke-width="2"/>'
         f'<path d="M0,50 q10,30 -6,60 q-14,30 4,60" stroke="#f2c94c" stroke-width="4" fill="none"/></g>')
    s = ""
    if string_to:
        hx, hy = string_to
        s = f'<path d="M{hx},{hy} Q{(hx+x)/2:.0f},{(hy+y)/2+80:.0f} {x+sw:.0f},{y+50:.0f}" stroke="#ffffff" stroke-width="2" fill="none" opacity=".85"/>'
    return s + k

def turtle(x, y, t, s=1.0, ph=0):
    w = 8 * math.sin(t * 8 + ph)
    return (f'<g transform="translate({x+math.sin(t*2+ph)*3:.0f},{y}) scale({s})"><ellipse rx="22" ry="16" fill="#3f6b3a" stroke="#22381f" stroke-width="3"/>'
            f'<circle cx="24" cy="-4" r="7" fill="#5f8b4a"/><path d="M-10,-14 l-12,{-8+w:.0f} M10,-14 l12,{-8-w:.0f} M-10,14 l-12,{8-w:.0f} M10,14 l12,{8+w:.0f}" stroke="#5f8b4a" stroke-width="7" stroke-linecap="round"/></g>')

def shark_fin(x, y, t):
    return (f'<g transform="translate({x+40*math.sin(t*0.6):.0f},{y})"><path d="M-40,0 Q-5,-20 0,-90 Q20,-30 40,0 Z" fill="#4a5a68" stroke="#2a343e" stroke-width="3"/>'
            f'<path d="M-60,2 q30,-8 60,0 q30,8 60,0" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/></g>')

def raft(x, y, t):
    b = 3 * math.sin(t * 2)
    return f'<g transform="translate({x},{y+b:.0f}) rotate({b:.1f})">' + "".join(
        f'<rect x="{-150+k*60}" y="-24" width="56" height="48" rx="12" fill="{["#3b4a6b","#4d5d82"][k%2]}" stroke="#232b40" stroke-width="3"/>' for k in range(5)) + '</g>'

def tree_marks(x, y, n):
    marks = "".join(f'<line x1="{x-24+ (k%10)*5}" y1="{y-140+ (k//10)*14}" x2="{x-24+(k%10)*5}" y2="{y-130+(k//10)*14}" stroke="#4a2e14" stroke-width="2"/>' for k in range(n))
    return marks

PROPS = {}

def beach(lt, dur, p):
    tod = p.get("tod", "day"); t = NOW[0]
    hz = p.get("horizon", 470); sy = p.get("sand_y", 650)
    w = [sky_sea(tod, t, hz)]
    if p.get("ship"):
        sx = lerp(p["ship"][0], p["ship"][1], clamp(lt / dur))
        w.append(f'<g transform="translate({sx:.0f},{hz-4}) scale(.5)"><path d="M-140,0 L140,0 L110,30 L-120,30 Z" fill="#3a3f4c"/><rect x="-60" y="-50" width="80" height="50" fill="#e8e2d4"/>'
                 f'<rect x="20" y="-80" width="18" height="40" fill="#c0392b"/></g>')
    if p.get("plane_float"):
        w.append(A.liner(1350, hz + 50, 0.38, t, rotd=-3))
        w.append(f'<rect x="1100" y="{hz+58}" width="520" height="34" fill="{TOD[tod]["sea"][0]}" opacity=".85"/>')
    w.append(sand(tod, t, sy))
    if "wing" in p.get("props", ()): w.append(wing_wreck(1180, sy + 40, 0.9))
    if "slide" in p.get("props", ()): w.append(slide_tree(1150, sy - 260, t))
    if "sos" in p.get("props", ()): w.append(sos_letters(960, sy + 170, 0.9))
    if "raft" in p.get("props", ()): w.append(raft(1300, sy + 30, t))
    for i, (px, ps, fl) in enumerate(p.get("palms", [(-40, 1.0, 1), (1980, 0.95, -1)])):
        w.append(palm(px, sy + 430, ps, t, flip=fl, seed=i))
    if "hammocks" in p.get("props", ()):
        for k in range(3):
            w.append(hammock(160 + k * 230, sy - 120 + k * 10, 200, t, k))
    if "marks" in p.get("props", ()):
        w.append(f'<rect x="1700" y="{sy-500}" width="50" height="560" rx="20" fill="#8a5a32"/>' + tree_marks(1725, sy - 200, p.get("marks_n", 60)))
    if "turtles" in p.get("props", ()):
        for k in range(14):
            w.append(turtle(700 + k * 60 + (lt * 40 * (1 + k % 3)) % 300, sy + 150 + (k % 4) * 30, t, 0.8, k))
    if "fire" in p.get("props", ()): w.append(fire(p.get("fire_x", 960), sy + 210, t, 1.0))
    if "radio" in p.get("props", ()): w.append(radio_table(p.get("radio_x", 1250), sy + 270, t))
    if "shark" in p.get("props", ()): w.append(shark_fin(800, hz + 110, t))
    if "stick" in p.get("props", ()):
        sh = p.get("stick_len", 120)
        w.append(f'<line x1="960" y1="{sy+260}" x2="960" y2="{sy+120}" stroke="#6b4524" stroke-width="10" stroke-linecap="round"/>'
                 f'<path d="M960,{sy+262} L{960+sh},{sy+275} L960,{sy+268} Z" fill="#000" opacity=".35"/>')
    defs = ""
    if p.get("crowd"):
        cr = p["crowd"]
        d, g = crowd(lt, cr.get("n", 16), cr.get("y0", sy + 40), cr.get("y1", sy + 160), cr.get("seed", 3), cr.get("emos", ("happy", "kind", "worried")),
                     s0=cr.get("s0", 32), s1=cr.get("s1", 46), act=cr.get("act"))
        defs += d; w.append(g)
    d, g = draw_chars(p.get("chars", []), lt, dur)
    defs += d; w.append(g)
    if "kite" in p.get("props", ()):
        kx, ky = p.get("kite_xy", (1300, 250))
        hand = p.get("kite_hand", (700, sy + 150))
        w.append(kite(kx, ky, t, hand))
    if "rain" in p.get("props", ()):
        r = rnd(int(t * 12))
        w.append("".join(f'<line x1="{(r.uniform(-200,W+200)):.0f}" y1="{r.uniform(-100,H):.0f}" x2="{0:.0f}" y2="0" stroke="#d8e6f0" stroke-width="2" opacity=".5" transform="translate(0,0)"/>' for _ in range(0)))
        w.append("".join(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x-14:.0f}" y2="{y+46:.0f}" stroke="#dde8f0" stroke-width="2.4" opacity=".55"/>'
                         for x, y in [((r.uniform(-200, W + 200)), r.uniform(-100, H)) for _ in range(160)]))
    if TOD[tod]["tint"]:
        c, a = TOD[tod]["tint"]
        w.append(f'<rect x="-600" y="-600" width="{W+1200}" height="{H+1200}" fill="{c}" opacity="{a}" style="mix-blend-mode:multiply"/>')
    if "lightning" in p.get("props", ()) and int(t * 3) % 7 == 0:
        w.append(f'<rect x="-600" y="-600" width="{W+1200}" height="{H+1200}" fill="#f4fbff" opacity=".45"/>')
    return defs, "".join(w)

# ---------------- остальные локации ----------------
def jungle(lt, dur, p):
    t = NOW[0]
    w = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#2f5a34"/>',
         '<rect x="-600" y="-600" width="3120" height="900" fill="#9cc79a" opacity=".35"/>']
    r = rnd(12)
    for layer, (col, n, s0) in enumerate([("#3d7a43", 14, 0.7), ("#2c6334", 10, 1.0), ("#1f4f28", 7, 1.4)]):
        for i in range(n):
            x = r.uniform(-200, 2120); h = r.uniform(500, 900) * s0
            w.append(f'<rect x="{x-14*s0:.0f}" y="{900-h:.0f}" width="{28*s0:.0f}" height="{h:.0f}" fill="#4a3320" opacity=".9"/>'
                     f'<ellipse cx="{x:.0f}" cy="{900-h:.0f}" rx="{170*s0:.0f}" ry="{110*s0:.0f}" fill="{col}"/>')
    w.append('<path d="M-600,860 Q960,800 2520,860 L2520,1680 L-600,1680 Z" fill="#6e5a3a"/>')
    for i in range(6):
        x = 200 + i * 300
        w.append(f'<polygon points="{x},{-200} {x+80},{-200} {x+260},{900} {x+120},{900}" fill="#fff6c8" opacity=".07"/>')
    if p.get("hole"):
        d = p.get("hole_depth", clamp(lt / dur))
        w.append(f'<ellipse cx="960" cy="930" rx="{140+40*d:.0f}" ry="40" fill="#3a2a18"/>')
        if p.get("water"):
            w.append(f'<ellipse cx="960" cy="935" rx="110" ry="26" fill="#5fb6d8" opacity="{clamp((lt-0.6)/0.5):.2f}"/>')
    defs, g = draw_chars(p.get("chars", []), lt, dur)
    w.append(g)
    return defs, "".join(w)

def cave(lt, dur, p):
    t = NOW[0]
    fl = 0.85 + 0.15 * math.sin(t * 13) * math.sin(t * 7)
    w = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#1c1714"/>',
         '<path d="M-600,-600 L2520,-600 L2520,200 Q1800,40 960,120 Q200,40 -600,240 Z" fill="#2b231d"/>',
         '<path d="M-600,1680 L2520,1680 L2520,880 Q960,820 -600,900 Z" fill="#3a2f26"/>',
         f'<circle cx="960" cy="860" r="{620*fl:.0f}" fill="#ff9a3a" opacity=".22" filter="url(#blur20)"/>']
    # вход пещеры с бурей
    lightning = p.get("storm") and int(t * 2.3) % 5 == 0
    w.append(f'<path d="M1500,860 Q1560,420 1760,380 Q1960,420 2000,860 Z" fill="{"#dfe8f0" if lightning else "#2c3a44"}"/>')
    if p.get("storm"):
        r = rnd(int(t * 12))
        w.append("".join(f'<line x1="{r.uniform(1520,1990):.0f}" y1="{r.uniform(400,860):.0f}" x2="{0:.0f}" y2="0" stroke="none"/>' for _ in range(0)))
        w.append("".join(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x-20:.0f}" y2="{y+40:.0f}" stroke="#c9d6df" stroke-width="2" opacity=".6"/>'
                         for x, y in [(r.uniform(1540, 1980), r.uniform(420, 840)) for _ in range(40)]))
        if p.get("water_in"):
            wl = 860 - 120 * clamp(lt / dur)
            w.append(f'<path d="M1500,{wl:.0f} Q1750,{wl-15:.0f} 2000,{wl:.0f} L2000,860 L1500,860 Z" fill="#3a6a80" opacity=".9"/>')
    w.append(fire(960, 900, t, 0.8) if p.get("fire", True) else "")
    defs = ""
    d, g = crowd(lt, p.get("n", 26), 700, 860, 41, p.get("emos", ("scared", "worried", "tired")), xs=(80, 1450), s0=34, s1=46)
    defs += d; w.append(g)
    d, g = draw_chars(p.get("chars", []), lt, dur); defs += d; w.append(g)
    if lightning:
        w.append('<rect x="-600" y="-600" width="3120" height="2280" fill="#eef6ff" opacity=".25"/>')
    return defs, "".join(w)

def ship(lt, dur, p):
    t = NOW[0]; tod = p.get("tod", "sunset")
    w = [sky_sea(tod, t, 560)]
    isl = p.get("island_x", 400) - lt * 6
    w.append(f'<g transform="translate({isl:.0f},560) scale({p.get("island_s",0.6)})"><path d="M-200,0 Q-120,-80 0,-90 Q120,-80 200,0 Z" fill="#2f6b3a"/><path d="M-230,0 L230,0" stroke="#e6d3a2" stroke-width="10"/></g>')
    bob = 6 * math.sin(t * 1.2)
    w.append(f'<g transform="translate(0,{bob:.1f})"><rect x="-600" y="840" width="3120" height="900" fill="#b9b2a4"/>'
             f'<rect x="-600" y="830" width="3120" height="16" fill="#8c8576"/>'
             + "".join(f'<rect x="{x}" y="700" width="10" height="140" fill="#e8e2d4"/>' for x in range(-200, 2200, 140)) +
             '<rect x="-600" y="700" width="3120" height="12" fill="#e8e2d4"/><rect x="-600" y="760" width="3120" height="8" fill="#e8e2d4"/></g>')
    defs = ""
    if p.get("crowd"):
        d, g = crowd(lt, p["crowd"], 960, 1040, 51, ("happy", "kind", "laughing"), s0=40, s1=50); defs += d; w.append(g)
    d, g = draw_chars(p.get("chars", []), lt, dur); defs += d; w.append(g)
    if "kite" in p.get("props", ()):
        w.append(kite(1300, 260, t, p.get("kite_hand", (900, 900))))
    if TOD[tod]["tint"]:
        c, a = TOD[tod]["tint"]; w.append(f'<rect x="-600" y="-600" width="3120" height="2280" fill="{c}" opacity="{a}" style="mix-blend-mode:multiply"/>')
    return defs, "".join(w)

def airport(lt, dur, p):
    t = NOW[0]
    w = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#e9e6df"/>',
         '<rect x="-600" y="80" width="3120" height="520" fill="#a9cfe8"/>']
    for x in range(-600, 2600, 260):
        w.append(f'<rect x="{x}" y="80" width="14" height="520" fill="#c8c3b8"/>')
    w.append(A.liner(1300, 470, 0.5, t, rotd=0, gear=True))
    w.append('<rect x="-600" y="600" width="3120" height="30" fill="#c8c3b8"/><rect x="-600" y="630" width="3120" height="1100" fill="#d8d2c6"/>')
    w.append('<rect x="160" y="140" width="420" height="90" rx="10" fill="#26303e"/><text x="370" y="200" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="700" font-size="40" fill="#ffd36b">ARRIVALS</text>')
    defs = ""
    if p.get("crowd"):
        d, g = crowd(lt, p["crowd"], 760, 880, 61, ("happy", "laughing", "crying"), s0=40, s1=52); defs += d; w.append(g)
    d, g = draw_chars(p.get("chars", []), lt, dur); defs += d; w.append(g)
    return defs, "".join(w)

def radio_close(lt, dur, p):
    """Крупно: радио из кокосов на столе, ночь, свечение."""
    t = NOW[0]
    w = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#121a2c"/>',
         f'<circle cx="960" cy="560" r="700" fill="#ff9a4a" opacity=".12" filter="url(#blur20)"/>',
         '<rect x="-600" y="720" width="3120" height="900" fill="#5a3e26"/><rect x="-600" y="720" width="3120" height="18" fill="#6e4d30"/>']
    for k in range(14):                                # батарея из кокосов
        x = 300 + (k % 7) * 120; y = 760 + (k // 7) * 70
        w.append(f'<circle cx="{x}" cy="{y}" r="44" fill="#6b4524" stroke="#3e2612" stroke-width="4"/><ellipse cx="{x}" cy="{y-20}" rx="28" ry="10" fill="#cfe8f0" opacity=".6"/>')
        if k < 13:
            w.append(f'<path d="M{x+30},{y-30} q40,-30 {90 if k%7<6 else 0},{0 if k%7<6 else 70}" stroke="#c98a2a" stroke-width="4" fill="none"/>')
    w.append(f'<g transform="translate(1350,700) scale(2.2)">{A.coconut_radio(0, 0, t, p.get("glow", 1.0))[len("<g transform=\"translate(0,0)\">"):]}')
    defs, g = draw_chars(p.get("chars", []), lt, dur); w.append(g)
    if p.get("text"):
        w.append(bubble(p["text"], 1300, 260, lt, 0.2, size=44, tail=(80, 200)))
    return defs, "".join(w)

def aerial(lt, dur, p):
    t = NOW[0]
    z0, z1 = p.get("z", (0.6, 0.75)); cx0, cx1 = p.get("acx", (0, 0)); cy0, cy1 = p.get("acy", (0, 0))
    q = ease(clamp(lt / dur))
    world = I.island_real(t, plane=p.get("plane", False), plane_sink=p.get("sink", 0.0), people=p.get("people", True),
                          wing=p.get("wing", False), smoke=p.get("smoke", False), sos=p.get("sos", False), storm=p.get("storm", 0.0),
                          kite=p.get("kite"))
    return "", cam(world, lerp(z0, z1, q), lerp(cx0, cx1, q), lerp(cy0, cy1, q), rotd=p.get("rot", 0) * (q - 0.5))

def map_card(lt, dur, p):
    """Карта океана: где искали / где мы. Стиль бумажной карты."""
    w = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#1a2a3a"/>',
         '<g transform="translate(960,540) rotate(-2)"><rect x="-760" y="-440" width="1520" height="880" rx="14" fill="#efe2c2" stroke="#c4ae82" stroke-width="10"/>']
    for x in range(-700, 760, 140):
        w.append(f'<line x1="{x}" y1="-420" x2="{x}" y2="420" stroke="#c9b48a" stroke-width="2"/>')
    for y in range(-380, 420, 140):
        w.append(f'<line x1="-740" y1="{y}" x2="740" y2="{y}" stroke="#c9b48a" stroke-width="2"/>')
    w.append('<text x="0" y="-360" text-anchor="middle" font-family="Caveat Brush" font-size="64" fill="#6b4a2a">PACIFIC OCEAN</text>')
    q = clamp(lt / max(0.1, dur * 0.6))
    if p.get("search"):
        w.append(f'<rect x="-120" y="-300" width="300" height="240" fill="#d7262b" opacity="{0.25*q:.2f}" stroke="#d7262b" stroke-width="6" stroke-dasharray="18 10"/>'
                 '<text x="30" y="-320" text-anchor="middle" font-family="Luckiest Guy" font-size="40" fill="#b0412e">SEARCH AREA</text>')
    w.append(f'<g transform="translate(60,220)"><circle r="{18+6*math.sin(NOW[0]*5):.0f}" fill="#2e8b57"/><text x="0" y="70" text-anchor="middle" font-family="Luckiest Guy" font-size="42" fill="#2e6b3a">YOU</text></g>')
    if p.get("ship"):
        w.append(f'<path d="M-700,330 Q0,{360-40*q:.0f} 700,300" stroke="#2a5a8a" stroke-width="6" stroke-dasharray="20 14" fill="none"/><text x="520" y="280" font-family="Luckiest Guy" font-size="34" fill="#2a5a8a">SHIP ROUTE</text>')
    if p.get("dist"):
        w.append(f'<line x1="60" y1="220" x2="60" y2="{220-500*q:.0f}" stroke="#b0412e" stroke-width="5"/><text x="90" y="0" font-family="Luckiest Guy" font-size="48" fill="#b0412e">{p["dist"]}</text>')
    w.append('</g>')
    return "", "".join(w)

def black_card(lt, dur, p):
    """Тёмная карточка с текстом/цифрой (как «CHARISMA 10» у конкурента)."""
    w = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#14131a"/>',
         '<circle cx="960" cy="540" r="600" fill="#3b2a6a" opacity=".45" filter="url(#blur20)"/>']
    if p.get("title"):
        w.append(big_title(p["title"], 960, 600, lt, 0.05, size=p.get("size", 150)))
    if p.get("sub"):
        w.append(hand_text(p["sub"], 960, 760, lt, 0.35, size=70, color="#ffffff", anchor="middle", rot=-2))
    return "", "".join(w)

def closeup(lt, dur, p):
    """Крупный план персонажа на размытом фоне локации."""
    bg = p.get("bg", "beach")
    sub = dict(p.get("bgp", {})); sub.setdefault("chars", []); sub.setdefault("tod", p.get("tod", "day"))
    fn = {"beach": beach, "jungle": jungle, "cave": cave, "ship": ship, "airport": airport}[bg]
    d0, bgsvg = fn(lt, dur, sub)
    defs = d0
    w = [f'<g filter="url(#blur8)">{bgsvg}</g>', f'<rect x="-600" y="-600" width="3120" height="2280" fill="#000" opacity=".08"/>']
    chars = [dict(ch) for ch in p.get("chars", [])]
    for ch in chars:
        kid = (CHAR.get(ch["c"], {}) if isinstance(ch["c"], str) else ch["c"]).get("kid")
        ch.setdefault("s", 210); ch.setdefault("y", 1060 if kid else 1560)
    d, g = draw_chars(chars, lt, dur); defs += d; w.append(g)
    return defs, "".join(w)

SCENES = dict(beach=beach, jungle=jungle, cave=cave, ship=ship, airport=airport, radio=radio_close, aerial=aerial,
              map=map_card, card=black_card, close=closeup)
