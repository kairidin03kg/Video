"""Эпизод 1 — первая минута, версия 2 (голос Kokoro am_michael, тайминги v2/audio/lines.json).
python3 make2.py frames <dir> [a b step]"""
import math, os, sys
import make as M
import rig
from rig import figure, head_only, CHAR, CROWD
from make import (W, H, FPS, clamp, ease, eout, back, lerp, kf, spring, shake, rnd, cam, talk_state, bl,
                  plate_dark, pink_label, hand_text, big_title, comic_burst, bubble, ocean, palm, beach_bg,
                  cabin_front, splash, timer_box, crowd_on_beach)
import assets2 as A
from assets2 import liner, cloud_layer, speed_lines, sky2, sun_glow, island_top, reticle, holo_map

DUR = 59.4

# старые сцены используют make.airplane — подменяем на детальный лайнер
def _airplane(x, y, s, t, rotd=0, fire=0.0, door_open=False, smoke_dir=None, sink=0.0, brand="#1f9f9c"):
    return liner(x, y, s * 0.9, t, rotd, fire=fire * 0.7, door_open=door_open, brand=brand)
M.airplane = _airplane

def remap(fn, off):
    """Переиспользуем сцену v1 со сдвигом по времени."""
    return lambda t: fn(t - off)

def flash(t, t0, dur=0.2, col="#fff", k=0.85):
    if t < t0 or t > t0 + dur: return ""
    return f'<rect width="{W}" height="{H}" fill="{col}" opacity="{k*(1-(t-t0)/dur):.2f}"/>'

def red_alarm(t, k=1.0):
    a = (0.10 + 0.10 * max(0, math.sin(t * 7))) * k
    return f'<rect x="-400" y="-400" width="{W+800}" height="{H+800}" fill="#ff1a1a" opacity="{a:.2f}" style="mix-blend-mode:multiply"/>'

def debris(t, seed=11, n=14, k=1.0):
    r = rnd(seed); out = []
    for i in range(n):
        ph = (t * r.uniform(0.6, 1.2) + r.random()) % 1
        x = W + 200 - ph * (W + 600); y = r.uniform(-100, H + 100) - ph * 300
        s = r.uniform(8, 26); rot = t * r.uniform(200, 600)
        out.append(f'<rect x="{-s:.0f}" y="{-s/2:.0f}" width="{2*s:.0f}" height="{s:.0f}" fill="#5a5f6a" transform="translate({x:.0f},{y:.0f}) rotate({rot:.0f})" opacity="{0.8*k:.2f}"/>')
    return "".join(out)

# ======================= СЦЕНЫ =======================
def a_fall(t):                       # 0.00–2.30  «Your plane is falling out of the sky.»
    # камера летит рядом с пикирующим лайнером, облака проносятся вверх
    world = sky2("#2a78d0", "#cfeeff", "ska") + sun_glow(1650, 140)
    world += cloud_layer(t, 300, 1, 6, 700, 1100, 0.7, 1.2, 0.9, vy=-500)
    rot = 14 + 4 * math.sin(t * 2.3)
    px = 980 + 30 * math.sin(t * 1.7); py = 520 + 18 * math.sin(t * 2.9)
    world += liner(px, py, 1.05, t, rotd=rot, fire=1.0, explode=clamp(t / 0.3))
    world += cloud_layer(t, 900, 2, 3, 200, 1000, 1.6, 2.4, 0.85, vy=-1400)
    world += debris(t, k=1)
    world += speed_lines(t, 0.8)
    sx, sy = shake(t, -10, 10, decay=0, freq=31)
    z = kf(t, [(0, 1.25), (2.3, 1.05)])
    o = cam(world, z, 960, 540, sx, sy, rotd=-3 + sx * 0.1)
    o += flash(t, 0.0, 0.25, "#ffb347", 0.9)
    o += hand_text("35,000 FT", 110, 170, t, 0.2, size=104)
    o += plate_dark("FLIGHT 418", 1600, 110, t, 0.9, size=44)
    o += pink_label("ENGINE: ON FIRE", 560, 860, t, 1.3, size=48, arrow=(-40, -230))
    return "", o

def b_scream(t):                     # 2.30–4.70  «Two hundred and twelve people are screaming.»
    d, w = cabin_front(t, red=0.0, masks_t=2.35, emo_set=("scared", "shocked", "crying", "sobbing"))
    # падающие сумки с полок
    for i in range(4):
        t0 = 2.6 + i * 0.35
        if t < t0: continue
        q = t - t0
        x = [380, 1500, 650, 1300][i]; y = -150 + 900 * q * q * 2.2
        if y > 1300: continue
        w += (f'<g transform="translate({x},{y:.0f}) rotate({q*260*(1 if i%2 else -1):.0f})"><rect x="-90" y="-60" width="180" height="120" rx="18" fill="{["#c0392b","#2c3e50","#8e44ad","#d35400"][i]}" stroke="#1a1a22" stroke-width="5"/>'
              f'<rect x="-30" y="-80" width="60" height="26" rx="10" fill="none" stroke="#1a1a22" stroke-width="7"/></g>')
    w += red_alarm(t)
    sx, sy = shake(t, -10, 14, decay=0, freq=27)
    z = kf(t, [(2.3, 1.25), (4.7, 1.02)])
    o = cam(w, z, 960, 520, sx, sy, rotd=4 * math.sin(t * 1.8))
    o += flash(t, 2.3, 0.15)
    if t > 3.0:
        n = int(lerp(0, 212, clamp((t - 3.0) / 0.5)))
        o += big_title([(f"{n} ", "#ffd23f"), ("PEOPLE", "#ffffff")], 960, 220, t, 3.0, size=130)
    o += comic_burst("AAAAH!", 1500, 760, t, 3.9, dur=0.8, size=110, fill="#ff6b6b")
    return d, o

def d_except(t):                     # 8.55–10.05  «Except you.»
    d0, bgw = cabin_front(t, red=0.0, emo_set=("scared", "crying", "shocked", "sobbing"))
    sx, sy = shake(t, -10, 10, decay=0, freq=27)
    bg = f'<g transform="translate({sx:.1f},{sy:.1f})" filter="url(#blur8)">{bgw}</g>' + red_alarm(t, 0.6)
    bg += f'<rect x="-300" y="-300" width="2520" height="1680" fill="#120b1e" opacity=".35"/>'
    sip = 0.5 + 0.5 * math.sin(t * 3)
    d, g = figure(CHAR["zero"], 960, 1420, 190, emo="smug", armR=95 + 10 * sip, propR=A.juicebox(), armL=-14,
                  blink=bl(t, 81), tilt=-3 + 2 * math.sin(t * 1.2), look=(-3, 1))
    world = bg + f'<circle cx="960" cy="560" r="520" fill="#a978ff" opacity=".18" filter="url(#blur20)"/>' + g
    z = kf(t, [(8.55, 1.15), (10.05, 1.32)])
    o = cam(world, z, 960, 560)
    o += flash(t, 8.55, 0.12)
    o += hand_text("except you.", 1240, 900, t, 8.7, size=110, color="#ffd23f", rot=-5)
    o += pink_label("HEART RATE: 62", 360, 160, t, 9.2, size=42)
    return d0 + d, o

def e_iq(t):                         # 10.05–16.35  «Because you have infinite IQ. And you've already calculated…»
    defs = ""
    if t < 12.0:                     # крупный план ZERO, глаза светятся, формулы вокруг
        world = (f'<rect x="-300" y="-300" width="2520" height="1680" fill="#1a1236"/>'
                 f'<circle cx="960" cy="560" r="{600+40*math.sin(t*3):.0f}" fill="#6b2fd6" opacity=".55" filter="url(#blur20)"/>')
        for i in range(24):          # лучи
            a = i * 15 + t * 20
            world += f'<path d="M960,560 L{960+1600*math.cos(math.radians(a)):.0f},{560+1600*math.sin(math.radians(a)):.0f} L{960+1600*math.cos(math.radians(a+6)):.0f},{560+1600*math.sin(math.radians(a+6)):.0f} Z" fill="#ffffff" opacity=".05"/>'
        d, g = figure(CHAR["zero"], 960, 1780, 240, emo="determined", blink=0, look=(0, -2), tilt=2 * math.sin(t * 2),
                      armL=-20, armR=-20)
        defs += d; world += g
        z = kf(t, [(10.05, 1.3), (12.0, 1.0)])
        o = cam(world, z, 960, 520)
        o += M.math_float(t, 10.3, 960, 500)
        o += big_title([("INFINITE ", "#ffffff"), ("IQ", "#ffd23f")], 960, 190, t, 10.85, size=150)
        o += flash(t, 10.05, 0.15, "#c9a8ff")
        return defs, o
    # голограмма расчёта траектории поверх салона
    d0, bgw = cabin_front(t, red=0.0)
    world = f'<g filter="url(#blur8)">{bgw}</g>'
    o = cam(world, 1.05, 960, 540)
    p = clamp((t - 12.3) / 3.4)
    o += holo_map(t, 12.0, ease(p))
    sc = 0.5 + 0.5 * math.sin(t * 20)
    o += f'<rect x="0" y="{(t*500)%H:.0f}" width="{W}" height="6" fill="#2ee6ff" opacity="{0.15+0.1*sc:.2f}"/>'
    o += hand_text("calculated.", 1180, 180, t, 13.2, size=96, color="#2ee6ff", rot=-3)
    o += flash(t, 12.0, 0.12, "#2ee6ff", 0.5)
    return d0, o

def f_dive(t):                       # 16.35–17.75  «Right… there.»  — пролёт сквозь облака к острову
    p = clamp((t - 16.35) / 1.0)
    z = lerp(0.35, 1.0, eout(p))
    world = island_top(t)
    o = cam(world, z, 0, 0, rotd=lerp(-25, 0, eout(p)))
    # облака раздвигаются
    cp = eout(clamp((t - 16.35) / 0.8))
    r = rnd(4)
    for i in range(8):
        a = i * math.pi / 4 + 0.3
        dist = lerp(80, 1300, cp)
        o += A.cloud3d(960 + math.cos(a) * dist, 540 + math.sin(a) * dist * 0.7, lerp(3.5, 5, cp), clamp(1.2 - cp), i + 20)
    o += reticle(960, 540, t, 16.95)
    return "", o

def g_ditch(t):                      # 17.75–20.20  «The captain puts it down in the water…»
    lt = t - 17.75
    touch = 19.25
    world = sky2("#3a92e0", "#d8f2ff", "skg") + sun_glow(1600, 170, 0.8)
    world += cloud_layer(t, 40, 6, 5, 60, 330, 0.5, 0.9, 0.9)
    world += '<path d="M1500,560 q90,-70 200,-10 q60,-10 120,10 Z" fill="#3aa65c"/><path d="M1480,560 L1860,560" stroke="#f6e2ae" stroke-width="8"/>'
    world += ocean(560, t, "#2392cf", "#0b4c86", "ocg")
    if t < touch:
        q = clamp(lt / (touch - 17.75))
        x = lerp(150, 980, q); y = lerp(250, 590, q ** 1.2)
        world += liner(x, y, 0.55, t, rotd=lerp(10, -4, q), fire=0.6)
    else:
        q = t - touch
        x = 980 + 220 * (1 - math.exp(-q * 2)); y = 600 + 6 * math.sin(q * 3)
        world += liner(x, y, 0.55, t, rotd=-2 + 2 * math.exp(-q * 3) * math.sin(q * 12), fire=0.15)
        world += f'<rect x="{x-400:.0f}" y="{y+26:.0f}" width="800" height="70" fill="#1f86c6"/>'
        world += f'<path d="M{x-420:.0f},{y+28:.0f} ' + " ".join(f"L{xx:.0f},{y+28+5*math.sin(xx/40+t*5):.0f}" for xx in range(int(x-420), int(x+420), 25)) + '" stroke="#e8fbff" stroke-width="7" fill="none"/>'
        world += f'<path d="M{x-300:.0f},{y+30:.0f} L{x-700-q*400:.0f},{y+45:.0f}" stroke="#ffffff" stroke-width="14" opacity="{clamp(1-q):.2f}"/>'
    world += splash(1000, 625, t, touch, scale=0.8, seed=5)
    sx, sy = shake(t, touch, 34, decay=3)
    z = kf(t, [(17.75, 1.0), (touch, 1.2), (20.2, 1.25)])
    cx = kf(t, [(17.75, 600), (touch, 1000), (20.2, 1080)])
    o = cam(world, z, cx, kf(t, [(17.75, 420), (touch, 580)]), sx, sy)
    o += flash(t, touch, 0.25)
    o += hand_text("Captain: nailed it", 120, 960, t, 17.9, size=76, color="#ffffff", rot=-2)
    o += comic_burst("SPLASH!", 1450, 300, t, touch + 0.05, dur=1.0, size=110, fill="#5fd3ff")
    return "", o

def g2_map(t):                       # 20.20–22.45  остров сверху + «NOT ON ANY MAP»
    world = island_top(t, plane=True)
    z = kf(t, [(20.2, 0.62), (22.45, 0.75)])
    o = cam(world, z, 150, 120, rotd=lerp(4, -2, clamp((t - 20.2) / 2.25)))
    if t > 21.3:
        s = 1 + 0.8 * clamp(1 - (t - 21.3) / 0.12)
        o += (f'<g transform="translate(960,540) rotate(-12) scale({s:.2f})" opacity=".95"><rect x="-430" y="-80" width="860" height="160" rx="14" fill="#fff" fill-opacity=".15" stroke="#d7262b" stroke-width="14"/>'
              f'<text y="34" text-anchor="middle" font-family="Luckiest Guy" font-size="96" fill="#d7262b" letter-spacing="4">NOT ON ANY MAP</text></g>')
    o += plate_dark("UNKNOWN ISLAND", 960, 110, t, 20.4, size=46)
    return "", o

def m_aerial(t):                     # 42.30–48.90  «212 strangers. One tiny island. A plane that sinks in nine hours.»
    sink = clamp((t - 46.5) / 6)
    world = island_top(t, plane=True, plane_sink=0.15 + 0.4 * sink, people=True)
    z = kf(t, [(42.3, 1.6), (44.9, 0.8), (46.9, 0.8), (48.9, 1.4)])
    cx = kf(t, [(42.3, 150), (44.9, 100), (46.9, 200), (48.9, 600)])
    cy = kf(t, [(42.3, -50), (44.9, 50), (46.9, 150), (48.9, 380)])
    o = cam(world, z, cx, cy, rotd=lerp(-6, 6, clamp((t - 42.3) / 6.6)))
    o += big_title([("212 ", "#ffd23f"), ("STRANGERS", "#ffffff")], 960, 200, t, 43.2, size=110)
    if t > 44.9:
        o += pink_label("1 TINY ISLAND", 960, 360, t, 44.95, size=56)
    o += timer_box(t, 47.45, 960, 900, size=80)
    if t > 47.45:
        o += hand_text("sinks in 9 hrs", 1320, 760, t, 47.6, size=76, color="#ffd23f")
    return "", o

def o_ominous(t):                    # 51.40–53.95  «At least… that's what everyone thinks.»
    world = beach_bg(t, horizon=380, sand_y=520, plane_x=1500, plane_s=0.3)
    d1, cr = crowd_on_beach(t, n=14, y0=560, y1=700, seed=23, emos=("happy", "laughing", "kind", "happy"))
    world += cr
    dk = clamp((t - 52.6) / 0.8)
    d2, g = figure(CHAR["zero"], 700, 1120, 118, emo=("happy" if t < 52.6 else "suspicious"), blink=bl(t, 91),
                   look=(8, -2) if t > 52.6 else (0, 2), tilt=-3 * dk, armL=-8, armR=-8)
    world += g
    z = kf(t, [(51.4, 1.0), (53.95, 1.25)])
    o = cam(world, z, 900, 640)
    o += f'<rect width="{W}" height="{H}" fill="#1b1030" opacity="{0.45*dk:.2f}" style="mix-blend-mode:multiply"/>'
    o += hand_text("at least...", 120, 170, t, 51.55, size=96)
    if t > 52.6:
        o += pink_label("EVERYONE THINKS SO", 1300, 180, t, 52.7, size=46)
    return d1 + d2, o

def p_radio(t):                      # 53.95–59.40  «Because on day twenty-one, the radio says something…»
    world = A.night_bg(t, 1150, 900)
    d1, cr = crowd_on_beach(t, n=12, y0=740, y1=820, seed=31, emos=("shocked", "scared", "worried"), sizes=(36, 44))
    world += cr + A.campfire(1150, 960, t)
    lean = clamp((t - 56.6) / 0.4)
    d2, z_ = figure(CHAR["zero"], 620, 1120, 130, emo=("focused" if t < 57.3 else "shocked"), blink=bl(t, 95),
                    look=(9, 3), lean=-12 * lean, armR=40, armL=-8, tilt=4 * lean)
    world += z_ + A.coconut_radio(930, 1010, t, glow=clamp((t - 55.6) / 0.3))
    z = kf(t, [(53.95, 1.0), (56.6, 1.1), (57.4, 1.8), (59.4, 1.95)])
    cx = kf(t, [(53.95, 960), (56.6, 900), (57.4, 650)])
    cy = kf(t, [(53.95, 560), (56.6, 640), (57.4, 760)])
    sx, sy = shake(t, 57.4, 18, decay=4)
    o = cam(world, z, cx, cy, sx, sy)
    o += plate_dark("DAY 21", 230, 110, t, 54.3, size=56)
    if 55.6 < t < 57.4:
        o += bubble("...kshhh... THIS IS...", 1350, 420, t, 55.7, size=44, tail=(-260, 300))
    if t > 57.4:
        o += big_title([("EVERYTHING ", "#ffffff"), ("CHANGES", "#ff4f4f")], 1180, 980, t, 57.45, size=110)
        o += flash(t, 57.4, 0.2)
    if t > 58.9:
        o += f'<rect width="{W}" height="{H}" fill="#000" opacity="{clamp((t-58.9)/0.4):.2f}"/>'
    return d1 + d2, o

# v1-сцены, сдвинутые под новую озвучку (offset = new - old)
SHOTS = [
    (0.0, a_fall),
    (2.30, b_scream),
    (4.70, remap(M.s04_vance, -2.65)),
    (8.55, d_except),
    (10.05, e_iq),
    (16.35, f_dive),
    (17.75, g_ditch),
    (20.20, g2_map),
    (22.45, remap(M.s07_aisle, 6.05)),
    (26.30, remap(M.s08_slide_fail, 5.9)),
    (28.15, remap(M.s09_card, 4.1)),
    (31.90, remap(M.s10_handle, 4.6)),
    (37.45, remap(M.s11_peel, 4.4)),
    (39.20, remap(M.s12_bouncy, 4.33)),
    (42.30, m_aerial),
    (48.90, remap(M.s14_vacation, 5.0)),
    (51.40, o_ominous),
    (53.95, p_radio),
]

def frame(t):
    rig._uid[0] = 0
    fn = SHOTS[0][1]
    for t0, f in SHOTS:
        if t >= t0: fn = f
    defs, body = fn(t)
    # «ручная камера»: лёгкий постоянный дрейф во всех кадрах
    dx = 7 * math.sin(t * 0.9) + 3 * math.sin(t * 2.3); dy = 5 * math.sin(t * 1.1 + 1) + 2 * math.sin(t * 2.9)
    dr = 0.25 * math.sin(t * 0.7)
    vig = ('<radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset=".62" stop-color="#000" stop-opacity="0"/>'
           '<stop offset="1" stop-color="#1a1008" stop-opacity=".38"/></radialGradient>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<defs>{rig.DEFS}{A.AIR_DEFS}{A.ISLAND_DEFS}{vig}{defs}</defs><rect width="{W}" height="{H}" fill="#000"/>'
            f'<g transform="translate({W/2+dx:.1f},{H/2+dy:.1f}) rotate({dr:.2f}) scale(1.02) translate({-W/2},{-H/2})">{body}</g>'
            f'<rect width="{W}" height="{H}" fill="url(#vig)"/></svg>')

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    n = int(DUR * FPS)
    a = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    b = int(sys.argv[4]) if len(sys.argv) > 4 else n - 1
    step = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    for i in range(a, b + 1, step):
        open(os.path.join(out, f"{i:05d}.svg"), "w").write(frame(i / FPS))
