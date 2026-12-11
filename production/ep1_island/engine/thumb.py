"""Превью (1280×720) в стиле топ-роликов ниши: ночной фон с боке, неоновый контур персонажей,
неоновый луч-«взгляд», цитата сверху (белый + жёлтый). python3 thumb.py <out_dir>"""
import os, sys, math
import rig
import scenes4 as S4
import assets2 as A
import island3 as I
from make import rnd, W, H

NEON = '''<filter id="neon" x="-30%" y="-30%" width="160%" height="160%">
<feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d"/>
<feFlood flood-color="{c}"/><feComposite in2="d" operator="in" result="o"/>
<feGaussianBlur in="o" stdDeviation="9" result="g"/>
<feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="bg_blur"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="glow"><feGaussianBlur stdDeviation="14"/></filter>'''

def bokeh(seed, n=40, cols=("#ff4fd8", "#ffb347", "#7df9ff", "#ffffff")):
    r = rnd(seed)
    return "".join(f'<circle cx="{r.uniform(0,W):.0f}" cy="{r.uniform(0,H*0.75):.0f}" r="{r.uniform(10,46):.0f}" fill="{r.choice(cols)}" opacity="{r.uniform(.10,.35):.2f}" filter="url(#glow)"/>' for _ in range(n))

def quote(parts, y=150, size=150):
    spans = "".join(f'<tspan fill="{c}">{t}</tspan>' for t, c in parts)
    return (f'<text x="{W/2}" y="{y}" text-anchor="middle" font-family="Luckiest Guy" font-size="{size}" stroke="#0b0b14" stroke-width="22" '
            f'stroke-linejoin="round" paint-order="stroke" letter-spacing="1">{spans}</text>')

def beam(x0, y0, x1, y1, col="#ff3ad6"):
    mx, my = (x0 + x1) / 2, min(y0, y1) - 120
    d = f"M{x0},{y0} Q{mx},{my} {x1},{y1}"
    spark = "".join(f'<path transform="translate({x},{y}) scale({s})" d="M0,-16 L4,-4 L16,0 L4,4 L0,16 L-4,4 L-16,0 L-4,-4 Z" fill="#fff"/>'
                    for x, y, s in ((x1 - 30, y1 - 40, 1.6), (x1 + 40, y1 + 10, 1.0), (x0 + 60, y0 - 50, 0.9)))
    return (f'<path d="{d}" stroke="{col}" stroke-width="34" fill="none" opacity=".55" filter="url(#glow)" stroke-linecap="round"/>'
            f'<path d="{d}" stroke="{col}" stroke-width="14" fill="none" stroke-linecap="round"/>'
            f'<path d="{d}" stroke="#ffe6fb" stroke-width="5" fill="none" stroke-linecap="round"/>{spark}')

def svg(defs, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{rig.DEFS}{A.AIR_DEFS}{I.DEFS}'
            f'{NEON.format(c="#ff2bd6")}{defs}<radialGradient id="tv" cx="50%" cy="55%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/>'
            f'<stop offset="1" stop-color="#05040f" stop-opacity=".75"/></radialGradient></defs>{body}'
            f'<rect width="{W}" height="{H}" fill="url(#tv)"/></svg>')

def night_beach_bg(t=3.0, fire=True):
    d, bg = S4.beach(0, 1, dict(tod="night", props=("fire",) if fire else (), fire_x=1500, chars=[],
                                crowd=dict(n=18, emos=("happy", "kind"), seed=4, y0=700, y1=780)))
    return d, f'<g filter="url(#bg_blur)">{bg}</g><rect width="{W}" height="{H}" fill="#140a3a" opacity=".45"/>' + bokeh(7)

def v_lie():
    """«they're still looking.» — ZERO врёт, Пип верит."""
    S4.NOW[0] = 3.0
    d0, bg = night_beach_bg()
    dz, z = rig.figure(rig.CHAR["zero"], 560, 1610, 225, emo="smug", look=(9, 1), tilt=-6, armR=25, elbowR=120)
    dp, p = rig.figure(rig.CHAR["pip"], 1420, 1330, 175, emo="inlove", look=(-9, -3), tilt=8, armL=40, armR=40, elbowL=110, elbowR=110)
    body = (bg + f'<g filter="url(#neon)">{p}</g>' + beam(650, 385, 1380, 760)
            + f'<g filter="url(#neon)">{z}</g>' + quote([("“they're still ", "#ffffff"), ("looking.”", "#ffd23f")], 165, 140))
    return svg(d0 + dz + dp, body)

def v_iq():
    """«except me.» — самолёт падает, все кричат, ZERO спокоен."""
    S4.NOW[0] = 1.0
    sky = (A.sky2("#1a1450", "#6a2a7a", "ths") + bokeh(11, 30) +
           A.liner(1400, 430, 0.95, 1.0, rotd=18, fire=1.0))
    dz, z = rig.figure(rig.CHAR["zero"], 540, 1610, 225, emo="smug", look=(9, -2), tilt=-5)
    dv, v = rig.figure(rig.CHAR["vance"], 1480, 1470, 180, emo="scared", look=(-6, -4), armL=140, armR=140, elbowL=20, elbowR=20)
    body = (f'<g filter="url(#bg_blur)">{sky}</g>' + f'<g filter="url(#neon)">{v}</g>' + beam(630, 385, 1390, 520)
            + f'<g filter="url(#neon)">{z}</g>' + quote([("“I know where ", "#ffffff"), ("we land.”", "#ffd23f")], 165, 130))
    return svg(dz + dv, body)

def v_machine():
    """«you're a machine.» — Вэнс кричит, ZERO холоден."""
    S4.NOW[0] = 5.0
    d0, bg = night_beach_bg()
    dv, v = rig.figure(rig.CHAR["vance"], 1420, 1520, 200, emo="furious", look=(-9, 0), tilt=6, armL=95, elbowL=5, flip=True)
    dz, z = rig.figure(rig.CHAR["zero"], 540, 1610, 225, emo="annoyed", look=(9, 0), tilt=-4)
    body = (bg + f'<g filter="url(#neon)">{v}</g>' + beam(1330, 470, 640, 400)
            + f'<g filter="url(#neon)">{z}</g>' + quote([("“you're a ", "#ffffff"), ("machine.”", "#ffd23f")], 165, 140))
    return svg(d0 + dv + dz, body)

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for i, f in enumerate((v_lie, v_iq, v_machine)):
        rig._uid[0] = 0
        open(os.path.join(out, f"{i:05d}.svg"), "w").write(f())
