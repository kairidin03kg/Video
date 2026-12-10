"""Детальные ассеты v2: «реалистичный» лайнер, объёмные облака, остров сверху, ночь, голограмма."""
import math, random
from make import clamp, ease, lerp, rnd, W, H

# ---------------- лайнер ----------------
AIR_DEFS = (
    '<linearGradient id="fus" x1="0" y1="0" x2="0" y2="1">'
    '<stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#f3f6fa"/><stop offset=".7" stop-color="#d9e0e8"/><stop offset="1" stop-color="#9eabba"/></linearGradient>'
    '<linearGradient id="tailg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#25b3b0"/><stop offset="1" stop-color="#11686d"/></linearGradient>'
    '<linearGradient id="wingg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6ebf1"/><stop offset="1" stop-color="#aab5c3"/></linearGradient>'
    '<linearGradient id="nac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5f7fa"/><stop offset=".5" stop-color="#c5ced9"/><stop offset="1" stop-color="#7f8b9a"/></linearGradient>'
    '<radialGradient id="fan" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#5a6270"/><stop offset=".25" stop-color="#2a2f38"/><stop offset="1" stop-color="#0e1116"/></radialGradient>'
    '<radialGradient id="fireb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff7c2"/><stop offset=".3" stop-color="#ffd23f"/><stop offset=".6" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ff3d1f" stop-opacity="0"/></radialGradient>'
    '<radialGradient id="smk" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#2b2628" stop-opacity=".9"/><stop offset="1" stop-color="#2b2628" stop-opacity="0"/></radialGradient>'
    '<radialGradient id="cl" cx="45%" cy="35%" r="65%"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f4f8fc"/><stop offset="1" stop-color="#c9d8e8"/></radialGradient>'
    '<linearGradient id="glassg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d7da0"/><stop offset="1" stop-color="#1c2a3d"/></linearGradient>'
)

def engine_fire(t, k=1.0, x=-60, y=128):
    """Пожар двигателя: огненный шар, языки пламени, искры, дымный шлейф назад."""
    if k <= 0: return ""
    r = rnd(int(t * 24))
    out = []
    for j in range(16):                    # дым назад-вверх
        ph = (t * 0.9 + j / 16) % 1
        sx = x - 60 - ph * 900; sy = y - 10 - ph * 140 + 25 * math.sin(j * 2.3 + t * 2)
        rr = (40 + ph * 160) * k
        out.append(f'<circle cx="{sx:.0f}" cy="{sy:.0f}" r="{rr:.0f}" fill="url(#smk)" opacity="{0.85*(1-ph)**0.7:.2f}"/>')
    for j in range(9):                     # языки пламени
        ln = (120 + 90 * r.random()) * k; wd = (30 + 18 * r.random()) * k
        yy = y + r.uniform(-18, 18)
        col = ["#ff3d1f", "#ff7a1a", "#ffb21a", "#ffe27a"][j % 4]
        out.append(f'<path d="M{x-40},{yy-wd:.0f} Q{x-40-ln*0.55:.0f},{yy-wd*1.5:.0f} {x-40-ln:.0f},{yy+r.uniform(-20,20):.0f} Q{x-40-ln*0.55:.0f},{yy+wd*1.3:.0f} {x-40},{yy+wd:.0f} Z" fill="{col}" opacity=".92"/>')
    out.append(f'<circle cx="{x-30}" cy="{y}" r="{95*k:.0f}" fill="url(#fireb)"/>')
    for j in range(14):                    # искры
        ph = (t * 1.7 + j / 14) % 1
        a = r.uniform(2.3, 3.8)
        out.append(f'<circle cx="{x-40+math.cos(a)*ph*420:.0f}" cy="{y+math.sin(a)*ph*300+ph*ph*200:.0f}" r="{4*(1-ph)+1:.1f}" fill="#ffd36b"/>')
    out.append(f'<circle cx="{x-30}" cy="{y}" r="{200*k:.0f}" fill="#ff9a3a" opacity=".25" filter="url(#blur20)"/>')
    return "".join(out)

def liner(x, y, s, t, rotd=0, fire=0.0, door_open=False, skew=0, brand="#1f9f9c", explode=0.0, gear=False):
    """Пассажирский лайнер (сбоку, нос вправо) с объёмом, панелями, окнами, двигателем."""
    fus = "M-560,-32 C-520,-58 -440,-64 -360,-64 L360,-64 C450,-64 520,-44 548,-4 C536,40 480,64 400,64 L-300,64 C-410,60 -500,24 -560,-12 Z"
    out = []
    # дальний (левый) стабилизатор и крыло — темнее, за фюзеляжем
    out.append('<path d="M-30,-10 L120,-10 L330,-120 L290,-120 Z" fill="#9aa6b4"/>')
    out.append('<path d="M-470,-30 L-400,-30 L-330,-80 L-360,-80 Z" fill="#9aa6b4"/>')
    # киль
    out.append(f'<path d="M-320,-62 L-462,-262 L-532,-262 L-520,-40 Z" fill="url(#tailg)"/>')
    out.append(f'<path d="M-330,-62 L-462,-250" stroke="#ffffff" stroke-opacity=".35" stroke-width="5"/>')
    out.append(f'<circle cx="-470" cy="-150" r="42" fill="none" stroke="#ffffff" stroke-width="9"/><path d="M-500,-150 q15,-22 30,0 t30,0" stroke="#ffffff" stroke-width="8" fill="none"/>')
    # фюзеляж
    out.append(f'<path d="{fus}" fill="url(#fus)" stroke="#8b97a6" stroke-width="2.5"/>')
    out.append(f'<path d="M-450,-50 L380,-54 C430,-54 470,-46 500,-30" stroke="#ffffff" stroke-width="9" opacity=".9" fill="none" stroke-linecap="round"/>')
    out.append(f'<path d="M-540,8 L520,10 L510,24 L-520,22 Z" fill="{brand}"/>')
    out.append(f'<path d="M-530,30 L500,32" stroke="#16525a" stroke-width="3" opacity=".5"/>')
    for px in range(-460, 460, 72):
        out.append(f'<line x1="{px}" y1="-62" x2="{px}" y2="62" stroke="#6d7a8a" stroke-opacity=".14" stroke-width="2"/>')
    for wx in range(-400, 330, 27):
        if -330 < wx < -300 or 300 < wx < 330 or -30 < wx < 5: continue
        out.append(f'<rect x="{wx-7}" y="-30" width="14" height="19" rx="7" fill="url(#glassg)"/><rect x="{wx-4}" y="-28" width="4" height="7" rx="2" fill="#c9e2ff" opacity=".7"/>')
    # двери
    dfill = "#1b2230" if door_open else "none"
    out.append(f'<rect x="300" y="-50" width="40" height="86" rx="9" fill="{dfill}" stroke="#7d8999" stroke-width="3"/>')
    out.append('<rect x="-335" y="-50" width="38" height="86" rx="9" fill="none" stroke="#7d8999" stroke-width="3"/>')
    out.append('<rect x="-22" y="-40" width="26" height="46" rx="6" fill="none" stroke="#7d8999" stroke-width="2.5"/>')
    # кабина пилотов
    out.append('<path d="M448,-40 L492,-36 L512,-16 L470,-18 Z" fill="url(#glassg)" stroke="#2a3446" stroke-width="2"/>')
    out.append('<path d="M420,-41 L444,-40 L466,-18 L432,-18 Z" fill="url(#glassg)" stroke="#2a3446" stroke-width="2"/>')
    out.append('<path d="M456,-36 L480,-34" stroke="#d9ecff" stroke-width="3" opacity=".7"/>')
    # ближнее крыло (стреловидное, вниз-назад) + винглет
    out.append('<path d="M-60,34 L160,34 L-160,250 L-250,250 Z" fill="url(#wingg)" stroke="#8b97a6" stroke-width="2.5"/>')
    out.append('<path d="M-250,250 L-160,250 L-150,300 L-200,292 Z" fill="' + brand + '"/>')
    out.append('<path d="M-20,60 L-200,230 M40,60 L-140,232 M100,58 L-80,230" stroke="#8b97a6" stroke-opacity=".4" stroke-width="2"/>')
    out.append('<path d="M-60,34 L160,34 L150,46 L-55,46 Z" fill="#000" opacity=".12"/>')
    # пилон + двигатель
    out.append('<path d="M-10,60 L90,60 L70,104 L-20,104 Z" fill="#b9c3cf"/>')
    eng = [f'<rect x="-150" y="96" width="230" height="74" rx="37" fill="url(#nac)" stroke="#6d7887" stroke-width="2.5"/>',
           f'<ellipse cx="78" cy="133" rx="16" ry="37" fill="#d8dee6" stroke="#6d7887" stroke-width="2.5"/>',
           f'<ellipse cx="80" cy="133" rx="11" ry="30" fill="url(#fan)"/>']
    for b in range(8):
        a = t * 30 + b * math.pi / 4
        eng.append(f'<line x1="80" y1="133" x2="{80+3*math.cos(a):.1f}" y2="{133+28*math.sin(a):.1f}" stroke="#8a93a1" stroke-width="2" opacity=".6"/>')
    eng.append('<path d="M-150,110 L-190,120 L-190,146 L-150,156 Z" fill="#7f8b9a"/>')
    eng.append('<path d="M-130,104 L60,104" stroke="#ffffff" stroke-width="6" opacity=".6" stroke-linecap="round"/>')
    if explode > 0:
        eng = [f'<g transform="translate({-explode*40:.0f},{explode*20:.0f}) rotate({explode*10:.1f} -40 133)">' + "".join(eng) + '</g>']
    out += eng
    if gear:
        out.append('<rect x="20" y="60" width="10" height="60" fill="#555"/><circle cx="25" cy="125" r="14" fill="#222"/>')
    out.append(engine_fire(t, fire))
    sk = f" skewY({skew})" if skew else ""
    return f'<g transform="translate({x:.1f},{y:.1f}) rotate({rotd:.2f}) scale({s:.3f}){sk}">{"".join(out)}</g>'

def liner_top(x, y, s, rotd=0, sink=0.0):
    """Лайнер сверху (для вида с острова сверху)."""
    return (f'<g transform="translate({x:.1f},{y:.1f}) rotate({rotd:.1f}) scale({s:.3f})">'
            f'<ellipse cx="10" cy="14" rx="300" ry="60" fill="#000" opacity=".18" filter="url(#blur8)"/>'
            f'<path d="M-40,-20 L60,-20 L-120,-330 L-170,-330 Z" fill="#dfe5ec" stroke="#9aa6b4" stroke-width="3"/>'
            f'<path d="M-40,20 L60,20 L-120,330 L-170,330 Z" fill="#dfe5ec" stroke="#9aa6b4" stroke-width="3"/>'
            f'<rect x="-70" y="-160" width="70" height="30" rx="15" fill="#c5ced9"/><rect x="-70" y="130" width="70" height="30" rx="15" fill="#c5ced9"/>'
            f'<path d="M-260,-8 L-220,-8 L-290,-110 L-315,-110 Z" fill="#dfe5ec"/><path d="M-260,8 L-220,8 L-290,110 L-315,110 Z" fill="#dfe5ec"/>'
            f'<path d="M-320,-30 C-300,-38 -200,-40 300,-40 C350,-40 390,-20 400,0 C390,20 350,40 300,40 L-200,40 C-260,38 -310,30 -320,30 Z" fill="#f7f9fc" stroke="#9aa6b4" stroke-width="3"/>'
            f'<rect x="-320" y="-6" width="70" height="12" fill="#1f9f9c"/>'
            f'<path d="M350,-16 L380,-10 L380,10 L350,16 Z" fill="#2a3a52"/>'
            f'<rect x="-330" y="-60" width="900" height="120" fill="#2aa7c9" opacity="{0.75*sink:.2f}"/></g>')

# ---------------- облака ----------------
def cloud3d(x, y, s, op=1.0, seed=0):
    r = rnd(seed)
    puffs = []
    for k in range(7):
        px = r.uniform(-140, 140); py = r.uniform(-50, 10); pr = r.uniform(45, 85) * (1 - abs(px) / 260)
        puffs.append(f'<circle cx="{px:.0f}" cy="{py:.0f}" r="{pr:.0f}" fill="url(#cl)"/>')
    return (f'<g transform="translate({x:.1f},{y:.1f}) scale({s:.3f})" opacity="{op:.2f}">'
            f'<ellipse cx="0" cy="40" rx="190" ry="34" fill="#b7c8dc" opacity=".6"/>{"".join(puffs)}'
            f'<rect x="-190" y="10" width="380" height="40" rx="20" fill="#eef4fa"/></g>')

def cloud_layer(t, speed, seed, n, y0, y1, s0, s1, op=1.0, span=W + 1200, vy=0.0):
    r = rnd(seed); out = []
    for i in range(n):
        x0 = r.uniform(0, span); y = r.uniform(y0, y1); s = r.uniform(s0, s1)
        x = (x0 - speed * t) % span - 600
        out.append(cloud3d(x, y + vy * t, s, op, seed * 100 + i))
    return "".join(out)

def speed_lines(t, k=1.0, seed=3):
    if k <= 0: return ""
    r = rnd(seed); out = []
    for i in range(26):
        y = r.uniform(0, H); ln = r.uniform(200, 600); sp = r.uniform(2500, 4500)
        x = W + 300 - ((r.uniform(0, 3000) + sp * t) % (W + 900))
        out.append(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x+ln:.0f}" y2="{y:.0f}" stroke="#ffffff" stroke-opacity="{0.45*k:.2f}" stroke-width="{r.uniform(2,5):.1f}" stroke-linecap="round"/>')
    return "".join(out)

def sky2(top="#2f8fe6", bot="#d4f0ff", gid="sk2"):
    return (f'<defs><linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{top}"/><stop offset=".75" stop-color="{bot}"/><stop offset="1" stop-color="#fff6dc"/></linearGradient></defs>'
            f'<rect x="-800" y="-800" width="{W+1600}" height="{H+1600}" fill="url(#{gid})"/>')

def sun_glow(x, y, k=1.0):
    return (f'<circle cx="{x}" cy="{y}" r="260" fill="#fff4c4" opacity="{0.45*k:.2f}" filter="url(#blur20)"/>'
            f'<circle cx="{x}" cy="{y}" r="80" fill="#fffbe6" opacity="{k:.2f}"/>')

# ---------------- остров сверху ----------------
def blob(R, seed, n=90, amp=(0.08, 0.05, 0.03), sx=1.0, sy=1.0):
    r = rnd(seed); ph = [r.uniform(0, 6.28) for _ in range(6)]
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        rr = R * (1 + amp[0] * math.sin(2 * a + ph[0]) + amp[1] * math.sin(3 * a + ph[1]) + amp[2] * math.sin(7 * a + ph[2]) + 0.02 * math.sin(13 * a + ph[3]))
        pts.append(f"{math.cos(a)*rr*sx:.1f},{math.sin(a)*rr*sy:.1f}")
    return "M" + " L".join(pts) + " Z"

ISLAND_DEFS = (
    '<radialGradient id="deep" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#1aa3c8"/><stop offset=".55" stop-color="#0d6fa6"/><stop offset="1" stop-color="#083e6e"/></radialGradient>'
    '<radialGradient id="reefg" cx="50%" cy="50%" r="50%"><stop offset=".6" stop-color="#5fe3df"/><stop offset="1" stop-color="#2cb8cc"/></radialGradient>'
    '<radialGradient id="jung" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#4fbf5e"/><stop offset="1" stop-color="#1f6b34"/></radialGradient>'
    '<filter id="caust" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="4"/>'
    '<feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.6 -0.95"/></filter>'
)

_PALMS = None
def palms_top():
    global _PALMS
    if _PALMS is None:
        r = rnd(42); out = []
        for i in range(70):
            a = r.uniform(0, 2 * math.pi); d = math.sqrt(r.random()) * 300
            x = math.cos(a) * d * 1.35; y = math.sin(a) * d * 0.95
            sc = r.uniform(0.6, 1.2); rot = r.uniform(0, 360)
            g = ["#2f8f4e", "#3aa65c", "#277a42", "#46b866"][i % 4]
            fr = "".join(f'<path transform="rotate({k*51})" d="M0,0 Q22,-12 52,0 Q22,9 0,0 Z" fill="{g}"/>' for k in range(7))
            out.append((x, y, sc, rot, fr))
        _PALMS = out
    return _PALMS

def island_top(t, plane=False, plane_sink=0.0, people=False):
    """Остров сверху в локальных координатах (центр 0,0; ~2000 px в поперечнике)."""
    o = ['<rect x="-3000" y="-2200" width="6000" height="4400" fill="url(#deep)"/>']
    ox = (t * 25) % 400
    o.append(f'<rect x="{-3000+ox:.0f}" y="-2200" width="6400" height="4400" filter="url(#caust)" opacity=".35"/>')
    o.append(f'<path d="{blob(820, 1, sx=1.35, sy=1.0)}" fill="url(#reefg)"/>')
    dash = t * 40
    o.append(f'<path d="{blob(830, 1, sx=1.35, sy=1.0)}" fill="none" stroke="#ffffff" stroke-width="10" stroke-dasharray="60 30 20 40" stroke-dashoffset="{dash:.0f}" opacity=".8"/>')
    o.append(f'<path d="{blob(860, 1, sx=1.35, sy=1.0)}" fill="none" stroke="#ffffff" stroke-width="5" stroke-dasharray="30 60" stroke-dashoffset="{-dash*0.7:.0f}" opacity=".45"/>')
    r = rnd(9)
    for i in range(60):
        a = r.uniform(0, 6.28); d = r.uniform(560, 760)
        o.append(f'<ellipse cx="{math.cos(a)*d*1.35:.0f}" cy="{math.sin(a)*d:.0f}" rx="{r.uniform(15,45):.0f}" ry="{r.uniform(10,25):.0f}" fill="#2ba6b5" opacity=".55"/>')
    o.append(f'<path d="{blob(540, 2, sx=1.35, sy=1.0)}" fill="#86eadf"/>')
    o.append(f'<path d="{blob(415, 3, sx=1.35, sy=0.98)}" fill="#f6e2ae"/>')
    o.append(f'<path d="{blob(408, 3, sx=1.35, sy=0.98)}" fill="none" stroke="#ffffff" stroke-width="7" stroke-dasharray="40 25" stroke-dashoffset="{-dash*0.5:.0f}" opacity=".9"/>')
    o.append(f'<path d="{blob(360, 4, sx=1.3, sy=0.95)}" fill="url(#jung)"/>')
    o.append(f'<path d="{blob(120, 6)}" transform="translate(120,-60)" fill="#7d8a6a" opacity=".9"/><path d="{blob(70, 7)}" transform="translate(130,-70)" fill="#a7b090"/>')
    sw = 6 * math.sin(t * 1.4)
    for x, y, sc, rot, fr in palms_top():
        o.append(f'<g transform="translate({x:.0f},{y:.0f}) rotate({rot+sw:.0f}) scale({sc:.2f})"><circle r="30" cx="6" cy="8" fill="#000" opacity=".15"/>{fr}<circle r="6" fill="#6b4524"/></g>')
    if plane:
        o.append(liner_top(620, 380, 0.42, rotd=-28, sink=plane_sink))
        o.append(f'<ellipse cx="620" cy="380" rx="{150+20*math.sin(t*2):.0f}" ry="60" fill="none" stroke="#fff" stroke-width="4" opacity=".5" transform="rotate(-28 620 380)"/>')
    if people:
        r = rnd(77)
        for i in range(80):
            a = r.uniform(-0.6, 0.9); d = r.uniform(390, 430)
            px = math.cos(a) * d * 1.35 + 3 * math.sin(t * 2 + i); py = math.sin(a) * d * 0.98
            col = ["#e86f62", "#3f9b5a", "#4d6a8f", "#e8892e", "#c9547a", "#5aa3c9", "#6b2fd6"][i % 7]
            o.append(f'<circle cx="{px:.0f}" cy="{py:.0f}" r="5" fill="{col}"/><circle cx="{px:.0f}" cy="{py-2:.0f}" r="3" fill="#241515"/>')
    # тени облаков
    for i in range(5):
        cx = ((i * 700 + t * 60) % 4000) - 2000; cy = -900 + i * 420
        o.append(f'<ellipse cx="{cx:.0f}" cy="{cy:.0f}" rx="320" ry="170" fill="#000" opacity=".16" filter="url(#blur20)"/>')
    # птицы
    for i in range(6):
        bx = -1200 + ((t * 90 + i * 140) % 2400); by = -500 + i * 60 + 30 * math.sin(t + i)
        f = 10 * math.sin(t * 9 + i)
        o.append(f'<path d="M{bx-16:.0f},{by+f:.0f} Q{bx-8:.0f},{by-6:.0f} {bx:.0f},{by:.0f} Q{bx+8:.0f},{by-6:.0f} {bx+16:.0f},{by+f:.0f}" stroke="#ffffff" stroke-width="4" fill="none"/>')
    return "".join(o)

# ---------------- ночь ----------------
def night_bg(t, fire_x=1300, fire_y=900):
    r = rnd(5); stars = []
    for i in range(140):
        x = r.uniform(0, W); y = r.uniform(0, 650); tw = 0.5 + 0.5 * math.sin(t * r.uniform(1, 4) + i)
        stars.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{r.uniform(1,2.6):.1f}" fill="#fff" opacity="{0.3+0.7*tw:.2f}"/>')
    fl = 0.8 + 0.2 * math.sin(t * 13) * math.sin(t * 7)
    return (f'<defs><linearGradient id="ngt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b24"/><stop offset=".7" stop-color="#1b2258"/><stop offset="1" stop-color="#3a2f6a"/></linearGradient></defs>'
            f'<rect x="-400" y="-400" width="{W+800}" height="{H+800}" fill="url(#ngt)"/>' + "".join(stars) +
            f'<circle cx="1520" cy="180" r="70" fill="#fdf6d8"/><circle cx="1500" cy="165" r="14" fill="#e8dfb8"/><circle cx="1545" cy="200" r="9" fill="#e8dfb8"/>'
            f'<circle cx="1520" cy="180" r="200" fill="#fdf6d8" opacity=".12" filter="url(#blur20)"/>'
            f'<rect x="-400" y="600" width="{W+800}" height="160" fill="#0d1a3a"/>'
            f'<path d="M-400,700 Q960,650 {W+400},700 L{W+400},{H+400} L-400,{H+400} Z" fill="#3a3046"/>'
            f'<circle cx="{fire_x}" cy="{fire_y}" r="{380*fl:.0f}" fill="#ff8a2a" opacity=".22" filter="url(#blur20)"/>')

def campfire(x, y, t):
    r = rnd(int(t * 18)); out = [f'<g transform="translate({x},{y})">',
                                 '<path d="M-60,10 L60,-10 M-60,-10 L60,10" stroke="#5a3a1e" stroke-width="16" stroke-linecap="round"/>']
    for j in range(6):
        h = r.uniform(70, 130); w = r.uniform(20, 34); dx = r.uniform(-30, 30)
        out.append(f'<path d="M{dx-w},0 Q{dx-w*0.5},{-h*0.6} {dx},{-h} Q{dx+w*0.5},{-h*0.6} {dx+w},0 Z" fill="{["#ff5a1f","#ff9a2a","#ffd23f"][j%3]}" opacity=".9"/>')
    for j in range(8):
        ph = (t * 0.8 + j / 8) % 1
        out.append(f'<circle cx="{20*math.sin(j*3+t*2):.0f}" cy="{-120-ph*300:.0f}" r="{3*(1-ph)+1:.1f}" fill="#ffd36b" opacity="{1-ph:.2f}"/>')
    out.append('</g>')
    return "".join(out)

def coconut_radio(x, y, t, glow=1.0):
    pulse = 0.6 + 0.4 * math.sin(t * 6)
    waves = "".join(f'<circle cx="0" cy="-60" r="{40+((t*80+k*60)%180):.0f}" fill="none" stroke="#7df9ff" stroke-width="4" opacity="{glow*(1-((t*80+k*60)%180)/180)*0.7:.2f}"/>' for k in range(3))
    return (f'<g transform="translate({x},{y})">{waves}'
            f'<rect x="-90" y="-70" width="180" height="90" rx="14" fill="#6b4524" stroke="#3e2612" stroke-width="5"/>'
            f'<circle cx="-45" cy="-25" r="28" fill="#7a4a26" stroke="#3e2612" stroke-width="4"/><circle cx="45" cy="-25" r="28" fill="#7a4a26" stroke="#3e2612" stroke-width="4"/>'
            f'<rect x="-20" y="-50" width="40" height="30" rx="5" fill="#7df9ff" opacity="{0.5+0.5*pulse*glow:.2f}"/>'
            f'<line x1="60" y1="-70" x2="120" y2="-300" stroke="#c9c2b4" stroke-width="5"/><circle cx="120" cy="-300" r="8" fill="#e0453a"/>'
            f'<path d="M-90,0 C-200,20 -220,80 -300,60" stroke="#c99a12" stroke-width="5" fill="none"/></g>')

# ---------------- голограмма-расчёт ----------------
def holo_map(t, t0, p_draw):
    out = [f'<rect x="0" y="0" width="{W}" height="{H}" fill="#04131f" opacity=".72"/>']
    for x in range(0, W, 60):
        out.append(f'<line x1="{x}" y1="0" x2="{x}" y2="{H}" stroke="#2ee6ff" stroke-opacity=".08"/>')
    for y in range(0, H, 60):
        out.append(f'<line x1="0" y1="{y}" x2="{W}" y2="{y}" stroke="#2ee6ff" stroke-opacity=".08"/>')
    # траектория: парабола от самолёта к острову
    pts = []
    n = int(60 * p_draw)
    for i in range(n + 1):
        q = i / 60
        x = lerp(260, 1480, q); y = 260 + 520 * q * q
        pts.append(f"{x:.0f},{y:.0f}")
    if len(pts) > 1:
        out.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="#2ee6ff" stroke-width="6" stroke-dasharray="20 12" stroke-dashoffset="{-t*80:.0f}"/>')
        out.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="#2ee6ff" stroke-width="18" opacity=".25" filter="url(#blur8)"/>')
    out.append(f'<g transform="translate(260,260)"><circle r="14" fill="#ffd23f"/><text x="24" y="-18" font-family="DejaVu Sans Mono" font-size="26" fill="#ffd23f">FLIGHT 418</text></g>')
    out.append(f'<g transform="translate(1480,780)"><path d="{blob(70, 3)}" fill="#3aa65c" stroke="#86eadf" stroke-width="6"/></g>')
    data = [("ALTITUDE", f"{max(0, int(4200 - (t - t0) * 900)):,} FT"), ("WIND", "32 KM/H  NE"), ("GLIDE RATIO", "17 : 1"), ("CURRENT", "1.4 KNOTS"), ("SURVIVAL", f"{min(99, int(40 + (t - t0) * 30))}%")]
    for i, (k_, v) in enumerate(data):
        if t < t0 + 0.25 * i: continue
        out.append(f'<text x="120" y="{650+i*60}" font-family="DejaVu Sans Mono" font-size="34" fill="#2ee6ff">{k_}</text>'
                   f'<text x="560" y="{650+i*60}" font-family="DejaVu Sans Mono" font-weight="700" font-size="34" fill="#ffffff">{v}</text>')
    return "".join(out)

def reticle(x, y, t, t0, label="TARGET LOCKED"):
    if t < t0: return ""
    p = clamp((t - t0) / 0.35)
    s = lerp(3.0, 1.0, ease(p))
    blink = 1 if int((t - t0) * 6) % 2 == 0 or p < 1 else 0.6
    return (f'<g transform="translate({x},{y}) scale({s:.2f}) rotate({(1-p)*90:.0f})" opacity="{blink}">'
            f'<circle r="110" fill="none" stroke="#ff3b3b" stroke-width="6"/><circle r="12" fill="#ff3b3b"/>'
            f'<path d="M-160,0 L-120,0 M120,0 L160,0 M0,-160 L0,-120 M0,120 L0,160" stroke="#ff3b3b" stroke-width="8"/></g>'
            + (f'<text x="{x}" y="{y+200}" text-anchor="middle" font-family="DejaVu Sans Mono" font-weight="700" font-size="44" fill="#ff3b3b" letter-spacing="6">{label}</text>' if p >= 1 else ""))

def juicebox():
    return ('<g transform="translate(6,-30)"><rect x="-18" y="-30" width="36" height="52" rx="5" fill="#ffb03a" stroke="#c97a10" stroke-width="3"/>'
            '<circle cx="0" cy="-2" r="10" fill="#ff6b6b"/><line x1="8" y1="-30" x2="20" y2="-62" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>')
