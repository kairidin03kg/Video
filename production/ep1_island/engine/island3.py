"""Реалистичный остров сверху (как спутниковый снимок, но в мягком 2D-стиле).
Координаты локальные: центр острова (0,0), остров ~1500×1000 px."""
import math
from make import rnd, lerp, clamp
from assets2 import blob, liner_top

DEFS = (
    '<radialGradient id="r_deep" cx="50%" cy="50%" r="75%"><stop offset="0" stop-color="#1d7f9e"/><stop offset=".45" stop-color="#11587e"/>'
    '<stop offset="1" stop-color="#0a2f52"/></radialGradient>'
    '<radialGradient id="r_reef" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="#4fc9c4"/><stop offset=".85" stop-color="#2f9fb5"/>'
    '<stop offset="1" stop-color="#1e7c9f" stop-opacity="0"/></radialGradient>'
    '<radialGradient id="r_shal" cx="50%" cy="50%" r="50%"><stop offset=".6" stop-color="#9fe6d6"/><stop offset="1" stop-color="#5bd0cb"/></radialGradient>'
    '<radialGradient id="r_sand" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#f3e2b8"/><stop offset="1" stop-color="#e3c891"/></radialGradient>'
    '<radialGradient id="r_jung" cx="42%" cy="38%" r="65%"><stop offset="0" stop-color="#3f8f45"/><stop offset="1" stop-color="#1f5a2e"/></radialGradient>'
    '<radialGradient id="r_can" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#6fbf5a"/><stop offset=".55" stop-color="#3f8f3f"/><stop offset="1" stop-color="#1c4f26"/></radialGradient>'
    '<radialGradient id="r_can2" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#8ccf63"/><stop offset=".55" stop-color="#4f9f45"/><stop offset="1" stop-color="#245c2b"/></radialGradient>'
    '<filter id="f_wave" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".006 .011" numOctaves="3" seed="7" result="n"/>'
    '<feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.2 -1.25"/></filter>'
    '<filter id="f_mott" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="3"/>'
    '<feColorMatrix values="0 0 0 0 0.05  0 0 0 0 0.25  0 0 0 0 0.3  0 0 0 1.4 -0.55"/></filter>'
    '<filter id="f_grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="5"/>'
    '<feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 .5 -0.2"/></filter>'
    '<filter id="f_rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="9" result="t"/>'
    '<feDisplacementMap in="SourceGraphic" in2="t" scale="18"/></filter>'
    '<filter id="f_soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>'
    '<filter id="f_soft2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>'
    '<clipPath id="c_isl"><path d="' + blob(330, 4, sx=1.32, sy=0.95) + '"/></clipPath>'
)

_CAN = None
def canopy():
    """Плотные кроны: сотни кругов, сортировка сверху вниз, свет слева-сверху."""
    global _CAN
    if _CAN is None:
        r = rnd(11); items = []
        for i in range(520):
            a = r.uniform(0, 2 * math.pi); d = math.sqrt(r.random()) * 330
            x = math.cos(a) * d * 1.32; y = math.sin(a) * d * 0.95
            rr = r.uniform(14, 34) * (1.15 - 0.35 * d / 330)
            items.append((y, x, rr, r.random() < 0.3, r.uniform(0, 6.28)))
        items.sort()
        _CAN = items
    return _CAN

_PALM = None
def palms_coast():
    global _PALM
    if _PALM is None:
        r = rnd(21); out = []
        for i in range(90):
            a = r.uniform(0, 2 * math.pi); d = r.uniform(335, 365)
            out.append((math.cos(a) * d * 1.34, math.sin(a) * d * 0.97, r.uniform(0.55, 0.9), r.uniform(0, 360), r.uniform(0, 6)))
        _PALM = out
    return _PALM

def palm_top(x, y, s, rot, t, ph):
    sw = 4 * math.sin(t * 1.3 + ph)
    fr = "".join(f'<path transform="rotate({k*45+sw:.0f})" d="M0,0 Q16,-9 40,-2 Q18,6 0,0 Z" fill="{["#3d8a3a","#4f9e45","#2f7532"][k%3]}"/>' for k in range(8))
    return (f'<g transform="translate({x:.0f},{y:.0f}) rotate({rot:.0f}) scale({s:.2f})">'
            f'<g transform="translate(14,12)" opacity=".28">' + "".join(f'<path transform="rotate({k*45})" d="M0,0 Q16,-9 40,-2 Q18,6 0,0 Z" fill="#05200c"/>' for k in range(8)) + '</g>'
            f'{fr}<circle r="5" fill="#6b4a26"/></g>')

def island_real(t, plane=False, plane_sink=0.0, people=False, wing=False, smoke=False, sos=False, storm=0.0, kite=None):
    o = []
    # глубокая вода + рябь (двигается)
    o.append('<rect x="-3500" y="-2600" width="7000" height="5200" fill="url(#r_deep)"/>')
    sh = (t * 18) % 600
    o.append(f'<rect x="{-3500+sh:.0f}" y="{-2600+sh*0.4:.0f}" width="7600" height="5600" filter="url(#f_wave)" opacity=".22"/>')
    # внешний склон рифа
    o.append(f'<path d="{blob(900, 1, sx=1.38, sy=1.02)}" fill="url(#r_reef)" opacity=".9"/>')
    o.append(f'<path d="{blob(760, 1, sx=1.36, sy=1.0)}" fill="#3fb7bd" opacity=".75"/>')
    o.append(f'<g clip-path="url(#c_reefc)"></g>')
    o.append(f'<path d="{blob(760, 1, sx=1.36, sy=1.0)}" filter="url(#f_mott)" opacity=".9"/>')
    # линия прибоя на рифе (белая пена, «дышит»)
    br = 1 + 0.004 * math.sin(t * 1.2)
    for k, (w, op, dash) in enumerate([(14, .85, "70 25 30 45"), (6, .55, "25 60 12 30"), (22, .18, "")]):
        o.append(f'<path d="{blob(770 * br + k*6, 1, sx=1.36, sy=1.0)}" fill="none" stroke="#ffffff" stroke-width="{w}" opacity="{op}" '
                 f'stroke-dasharray="{dash}" stroke-dashoffset="{(t*30*(1 if k%2==0 else -1)):.0f}" filter="url(#f_rough)"/>')
    # лагуна/отмель
    o.append(f'<path d="{blob(560, 2, sx=1.34, sy=0.98)}" fill="url(#r_shal)"/>')
    o.append(f'<path d="{blob(560, 2, sx=1.34, sy=0.98)}" filter="url(#f_mott)" opacity=".35"/>')
    # каустика в отмели
    for i in range(3):
        o.append(f'<path d="{blob(470 - i*25, 30 + i, sx=1.34, sy=0.98)}" fill="none" stroke="#e6fff8" stroke-width="3" opacity=".35" '
                 f'stroke-dasharray="8 22" stroke-dashoffset="{t*12*(i+1):.0f}"/>')
    # мокрый песок → сухой песок
    o.append(f'<path d="{blob(372, 3, sx=1.35, sy=0.98)}" fill="#c9b98e"/>')
    o.append(f'<path d="{blob(362, 3, sx=1.35, sy=0.98)}" fill="url(#r_sand)"/>')
    o.append(f'<path d="{blob(362, 3, sx=1.35, sy=0.98)}" filter="url(#f_grain)" opacity=".5"/>')
    wv = 4 * math.sin(t * 1.6)
    o.append(f'<path d="{blob(376 + wv, 3, sx=1.35, sy=0.98)}" fill="none" stroke="#ffffff" stroke-width="6" opacity=".75" stroke-dasharray="50 18 20 30" stroke-dashoffset="{-t*20:.0f}"/>')
    # джунгли: тень под массивом + кроны
    o.append(f'<path d="{blob(335, 4, sx=1.32, sy=0.95)}" transform="translate(16,14)" fill="#0d2a14" opacity=".45" filter="url(#f_soft)"/>')
    o.append(f'<path d="{blob(330, 4, sx=1.32, sy=0.95)}" fill="url(#r_jung)"/>')
    can = []
    for y, x, rr, alt, ph in canopy():
        g = "r_can2" if alt else "r_can"
        can.append(f'<circle cx="{x+3:.0f}" cy="{y+4:.0f}" r="{rr:.0f}" fill="#0b2a12" opacity=".35"/>'
                   f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rr:.0f}" fill="url(#{g})"/>')
    o.append(f'<g clip-path="url(#c_isl)">{"".join(can)}</g>')
    # скала-холм с пещерой
    o.append(f'<g transform="translate(150,-80)"><path d="{blob(95, 6)}" fill="#7d7a66" filter="url(#f_rough)"/><path d="{blob(60, 7)}" transform="translate(-10,-12)" fill="#a19d86"/>'
             f'<ellipse cx="-30" cy="30" rx="16" ry="10" fill="#2a261d"/></g>')
    # пальмы по берегу
    for x, y, s, rot, ph in palms_coast():
        o.append(palm_top(x, y, s, rot, t, ph))
    if sos:
        o.append('<g transform="translate(-160,330) rotate(-6)" fill="#e14b3b" stroke="#7a2018" stroke-width="2">'
                 '<path d="M-60,-14 h30 v6 h-24 v6 h24 v18 h-30 v-6 h24 v-6 h-24 Z"/><rect x="-20" y="-14" width="30" height="30" rx="6" fill="none" stroke-width="7" stroke="#e14b3b"/>'
                 '<path d="M20,-14 h30 v6 h-24 v6 h24 v18 h-30 v-6 h24 v-6 h-24 Z"/></g>')
    if wing:
        o.append('<g transform="translate(-380,300) rotate(18)"><path d="M0,0 L160,-10 L170,14 L10,24 Z" fill="#cfd6df" stroke="#7d8896" stroke-width="2"/></g>')
    if smoke:
        for k in range(10):
            ph = (t * 0.25 + k / 10) % 1
            o.append(f'<circle cx="{-240 + ph*160:.0f}" cy="{290 - ph*90:.0f}" r="{10+ph*50:.0f}" fill="#e9eef2" opacity="{0.55*(1-ph):.2f}"/>')
        o.append('<circle cx="-240" cy="290" r="7" fill="#ff8a2a"/>')
    if plane:
        o.append(f'<g opacity="{1-0.75*plane_sink:.2f}">{liner_top(640, 430, 0.36, rotd=-28, sink=plane_sink)}</g>')
        rp = (t * 0.6) % 1
        o.append(f'<ellipse cx="640" cy="430" rx="{120+rp*120:.0f}" ry="{50+rp*50:.0f}" fill="none" stroke="#fff" stroke-width="3" opacity="{0.5*(1-rp):.2f}" transform="rotate(-28 640 430)"/>')
    if people:
        r = rnd(77)
        for i in range(110):
            a = r.uniform(0.2, 1.4); d = r.uniform(300, 350)
            px = math.cos(a) * d * 1.35 + 2.5 * math.sin(t * 1.5 + i); py = math.sin(a) * d * 0.98 + 1.5 * math.cos(t * 1.2 + i)
            col = ["#c8625a", "#3f8b56", "#4d6a8f", "#d0863a", "#b55478", "#5aa3c9", "#6b2fd6", "#e8e2d4"][i % 8]
            o.append(f'<ellipse cx="{px+2:.1f}" cy="{py+3:.1f}" rx="4" ry="2.5" fill="#000" opacity=".25"/><circle cx="{px:.1f}" cy="{py:.1f}" r="3.6" fill="{col}"/><circle cx="{px:.1f}" cy="{py-1.2:.1f}" r="2.2" fill="#1d1414"/>')
    if kite:
        kx, ky = kite
        o.append(f'<path d="M-120,250 Q{(kx-120)/2:.0f},{(ky+250)/2+40:.0f} {kx},{ky}" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/>'
                 f'<path d="M{kx},{ky-14} l10,14 l-10,18 l-10,-18 Z" fill="#e2453a"/>')
    # тени облаков и редкие облака сверху
    for i in range(6):
        cx = ((i * 900 + t * 45) % 5200) - 2600; cy = -1300 + i * 480
        o.append(f'<ellipse cx="{cx:.0f}" cy="{cy:.0f}" rx="360" ry="190" fill="#06202e" opacity=".22" filter="url(#f_soft2)"/>')
    for i in range(3):
        cx = ((i * 1500 + t * 70) % 5200) - 2600 - 150; cy = -1200 + i * 900 - 120
        o.append(f'<g opacity=".75" filter="url(#f_soft)"><ellipse cx="{cx:.0f}" cy="{cy:.0f}" rx="260" ry="120" fill="#ffffff"/>'
                 f'<ellipse cx="{cx+120:.0f}" cy="{cy-30:.0f}" rx="160" ry="90" fill="#ffffff"/></g>')
    if storm > 0:
        o.append(f'<rect x="-3500" y="-2600" width="7000" height="5200" fill="#1a2430" opacity="{0.55*storm:.2f}"/>')
    return "".join(o)
