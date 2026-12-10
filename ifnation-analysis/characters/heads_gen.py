"""Генератор 20 голов в стиле жанра (2D, глянцевая тёмная голова-шар, белые брови).
Запуск: python3 heads_gen.py  -> heads_20.svg (+ рендер в PNG через Playwright)."""
import math

R = 78  # радиус головы
SKIN = "#241515"

def eye_clip(i, cx, cy, rx, ry):
    return f'<clipPath id="e{i}"><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}"/></clipPath>'

def head(i, x, y, hood, hair, emo, caption, collar=True, blush=False):
    """i — индекс, (x,y) — центр головы."""
    d = []  # defs
    g = []  # элементы
    # ---------- волосы СЗАДИ головы ----------
    back = {
        "afro": f'<g fill="#1a0f0c">' + "".join(
            f'<circle cx="{math.cos(a)*R*0.98:.1f}" cy="{math.sin(a)*R*0.98-8:.1f}" r="{R*0.42:.1f}"/>'
            for a in [k*math.pi/7 for k in range(-7, 1)]) + '</g>',
        "long": f'<path d="M{-R-8},-10 Q{-R-14},{R*1.1} {-R+6},{R*1.25} L{R-6},{R*1.25} Q{R+14},{R*1.1} {R+8},-10 Z" fill="#140b0a"/>',
        "pigtails": f'<g fill="#3a2016"><ellipse cx="{-R-14}" cy="10" rx="20" ry="30"/><ellipse cx="{R+14}" cy="10" rx="20" ry="30"/></g>',
        "buns": f'<g fill="#5a3320"><circle cx="{-R*0.62}" cy="{-R*0.78}" r="24"/><circle cx="{R*0.62}" cy="{-R*0.78}" r="24"/></g>',
        "topknot": f'<circle cx="0" cy="{-R-14}" r="26" fill="#2a1610"/>',
        "granbun": f'<circle cx="0" cy="{-R-12}" r="24" fill="#b9b2ad"/>',
        "ponytail": f'<path d="M{R*0.5},{-R*0.7} Q{R*1.5},{-R*0.6} {R*1.15},{R*0.6} Q{R*0.95},{-R*0.1} {R*0.4},{-R*0.45} Z" fill="#6e3a1c"/>',
        "bob_red": f'<path d="M{-R-10},-20 Q{-R-14},{R*0.75} {-R*0.6},{R*0.8} L{R*0.6},{R*0.8} Q{R+14},{R*0.75} {R+10},-20 Z" fill="#b5532a"/>',
    }.get(hair, "")
    # ---------- капюшон ----------
    dark = shade(hood, 0.78)
    if collar: g.append(f'<path d="M{-R*0.95},{R*0.95} Q{-R*1.05},{R*0.55} {-R*0.55},{R*0.7} Q0,{R*1.02} {R*0.55},{R*0.7} '
             f'Q{R*1.05},{R*0.55} {R*0.95},{R*0.95} L{R*1.05},{R*1.35} L{-R*1.05},{R*1.35} Z" fill="{hood}"/>')
    if collar: g.append(f'<path d="M{-R*0.55},{R*0.78} Q0,{R*1.08} {R*0.55},{R*0.78} Q0,{R*1.18} {-R*0.55},{R*0.78} Z" fill="{dark}"/>')
    if collar and hair not in ("suit",):
        g.append(f'<g stroke="#f4f1ee" stroke-width="3.5" stroke-linecap="round"><line x1="-14" y1="{R*0.98}" x2="-16" y2="{R*1.3}"/>'
                 f'<line x1="14" y1="{R*0.98}" x2="16" y2="{R*1.3}"/></g>')
    g.append(back)
    # ---------- голова ----------
    g.append(f'<circle r="{R}" fill="url(#skin)"/>')
    g.append(f'<circle r="{R-1.5}" fill="none" stroke="#7a2e22" stroke-opacity=".45" stroke-width="3"/>')
    g.append(f'<ellipse cx="{-R*0.38}" cy="{-R*0.55}" rx="{R*0.26}" ry="{R*0.13}" transform="rotate(-28 {-R*0.38} {-R*0.55})" fill="#fff" opacity=".28" filter="url(#soft)"/>')
    g.append(f'<ellipse cx="{-R*0.42}" cy="{-R*0.6}" rx="7" ry="3.5" transform="rotate(-28 {-R*0.42} {-R*0.6})" fill="#fff" opacity=".7"/>')
    # ---------- лицо ----------
    E = EMO[emo]
    L = (-25, -8, 16, 15); Rr = (24, -9, 15.5, 14.5)  # cx, cy, rx, ry (чуть разные — живость)
    for k, (cx, cy, rx, ry) in enumerate([L, Rr]):
        cid = f"{i}_{k}"
        d.append(eye_clip(cid, cx, cy, rx, ry))
        px, py = E.get("look", (0, 2)); px, py = px * 0.6, py * 0.6
        g.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#fbf8f5" stroke="#a7a9b3" stroke-width="3"/>')
        pr = E.get("pupil", 9) * 0.72
        if E.get("heart"):
            hx, hy = cx + px, cy + py
            g.append(f'<path transform="translate({hx},{hy}) scale(1.1)" d="M0,8 C-14,-2 -9,-14 0,-6 C9,-14 14,-2 0,8 Z" fill="#ff3d7f"/>')
        elif not E.get("closed"):
            g.append(f'<g clip-path="url(#e{cid})"><circle cx="{cx+px}" cy="{cy+py}" r="{pr}" fill="#140c0c"/>'
                     f'<circle cx="{cx+px+pr*0.35}" cy="{cy+py-pr*0.4}" r="{max(2,pr*0.3):.1f}" fill="#fff"/></g>')
        # веки
        top = E.get("lid", 0)  # 0..1 доля закрытия сверху
        if E.get("closed"):
            g.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx+3}" ry="{ry+3}" fill="url(#skin)"/>')
            g.append(f'<path d="M{cx-rx*0.8},{cy+4} Q{cx},{cy-12} {cx+rx*0.8},{cy+4}" stroke="#fbf8f5" stroke-width="4.5" fill="none" stroke-linecap="round"/>')
        elif top:
            tilt = E.get("lidtilt", 0) * (1 if k == 0 else -1)
            yl = cy - ry + 2 * ry * top
            g.append(f'<g clip-path="url(#e{cid})"><path d="M{cx-rx-4},{cy-ry-6} L{cx+rx+4},{cy-ry-6} L{cx+rx+4},{yl-tilt} L{cx-rx-4},{yl+tilt} Z" fill="url(#skin)"/>'
                     f'<line x1="{cx-rx-4}" y1="{yl+tilt}" x2="{cx+rx+4}" y2="{yl-tilt}" stroke="#0e0707" stroke-width="2.5"/></g>')
        bot = E.get("botlid", 0)
        if bot:
            yb = cy + ry - 2 * ry * bot
            g.append(f'<g clip-path="url(#e{cid})"><rect x="{cx-rx-4}" y="{yb}" width="{2*rx+8}" height="{ry*2}" fill="url(#skin)"/></g>')
        # брови (белые штрихи)
        bx = cx + (2 if k == 0 else -2)
        by = cy - ry - 9 + E.get("browy", 0)
        ang = E.get("brow", 0) * (1 if k == 0 else -1)  # + = злые (внутренний край вниз)
        curve = E.get("browcurve", -5)
        g.append(f'<path transform="rotate({ang} {bx} {by})" d="M{bx-10},{by+2} Q{bx},{by+curve} {bx+10},{by+2}" '
                 f'stroke="#f4efeb" stroke-width="4.2" fill="none" stroke-linecap="round"/>')
    # рот
    g.append('<g transform="translate(3,-7)">' + MOUTH[E["mouth"]] + '</g>')
    fxs = list(E.get("fx", []))
    if blush and "blush" not in fxs: fxs.append("blush")
    for extra in fxs:
        g.append(FX[extra])
    # ---------- волосы/шапки СПЕРЕДИ ----------
    g.append(front_hair(i, hair, d))
    # подпись
    g.append(f'<text y="{R*1.62}" text-anchor="middle" font-family="DejaVu Sans, Arial" font-weight="700" font-size="17" fill="#3b302b">{caption}</text>')
    return "".join(d), f'<g transform="translate({x},{y})">{"".join(g)}</g>'


def shade(hexc, f):
    hexc = hexc.lstrip("#")
    r, g_, b = (int(hexc[j:j+2], 16) for j in (0, 2, 4))
    return "#%02x%02x%02x" % (int(r*f), int(g_*f), int(b*f))


def cap(i, d, hairline, color, grad=True):
    """Волосы-«шапочка»: часть круга чуть больше головы над линией hairline (path в координатах головы)."""
    cid = f"h{i}"
    d.append(f'<clipPath id="{cid}"><circle r="{R+4}"/></clipPath>')
    sh = shade(color, 0.72)
    return (f'<g clip-path="url(#{cid})"><path d="{hairline}" fill="{color}"/>'
            f'<path d="{hairline}" fill="{sh}" opacity=".5" transform="translate(5,4)"/>'
            '</g>'
            f'<ellipse cx="{-R*0.3}" cy="{-R*0.78}" rx="16" ry="5" fill="#fff" opacity=".22" transform="rotate(-18 {-R*0.3} {-R*0.78})"/>')


def front_hair(i, hair, d):
    T = -R - 10
    if hair == "curl":
        return (f'<path d="M2,{-R+2} C-2,{-R-18} 10,{-R-34} 22,{-R-26} C30,{-R-20} 22,{-R-8} 14,{-R-14}" '
                f'stroke="#1b0f0e" stroke-width="4.5" fill="none" stroke-linecap="round"/>')
    if hair == "bowl":
        return cap(i, d, f"M{-R-10},{-14} Q{-R*0.75},{-R*0.62} {-R*0.3},{-R*0.74} Q0,{-R*0.66} {R*0.3},{-R*0.76} Q{R*0.75},{-R*0.64} {R+10},{-14} L{R+10},{T} L{-R-10},{T} Z", "#6e4225")
    if hair == "buns":
        return cap(i, d, f"M{-R-10},{-30} Q0,{-R*0.9} {R+10},{-30} L{R+10},{T} L{-R-10},{T} Z", "#5a3320")
    if hair == "afro":
        return cap(i, d, f"M{-R-10},{-24} Q{-R*0.4},{-R*0.82} 0,{-R*0.86} Q{R*0.4},{-R*0.82} {R+10},{-24} L{R+10},{T} L{-R-10},{T} Z", "#1a0f0c")
    if hair == "topknot":
        return cap(i, d, f"M{-R-10},{-30} Q0,{-R*0.92} {R+10},{-30} L{R+10},{T} L{-R-10},{T} Z", "#2a1610")
    if hair == "long":
        return cap(i, d, f"M{-R-10},{20} L{-R*0.78},{-R*0.55} Q{-R*0.3},{-R*0.74} {-R*0.05},{-R*0.8} Q{R*0.25},{-R*0.72} {R*0.55},{-R*0.74} L{R*0.8},{-R*0.55} L{R+10},20 L{R+10},{T} L{-R-10},{T} Z", "#140b0a")
    if hair == "pigtails":
        return cap(i, d, f"M{-R-10},{-28} Q0,{-R*0.9} {R+10},{-28} L{R+10},{T} L{-R-10},{T} Z", "#3a2016")
    if hair == "beanie_red":
        return beanie(-R*0.78, "#c8322f")
    if hair == "beanie_green":
        return beanie(-R*0.8, "#3f8a4f") + f'<circle cx="0" cy="{-R-22}" r="17" fill="#e9e2d6"/><circle cx="-5" cy="{-R-27}" r="5" fill="#fff" opacity=".6"/>'
    if hair == "cap_navy":
        return (f'<path d="M{-R*0.86},{-R*0.52} A{R+3} {R+3} 0 0 1 {R*0.86},{-R*0.52} Q0,{-R*0.66} {-R*0.86},{-R*0.52} Z" fill="#26355e"/>'
                f'<path d="M{-R*0.2},{-R*0.72} Q{R*0.75},{-R*0.9} {R*1.3},{-R*0.6} Q{R*0.7},{-R*0.55} {-R*0.2},{-R*0.62} Z" fill="#1b2747"/>'
                f'<circle cx="0" cy="{-R-2}" r="5" fill="#1b2747"/>')
    if hair == "cap_back":
        return (f'<path d="M{-R*0.86},{-R*0.52} A{R+3} {R+3} 0 0 1 {R*0.86},{-R*0.52} Q0,{-R*0.66} {-R*0.86},{-R*0.52} Z" fill="#e07a24"/>'
                f'<path d="M{-R*0.85},{-R*0.72} Q{-R*1.35},{-R*0.8} {-R*1.4},{-R*0.55} Q{-R*1.1},{-R*0.52} {-R*0.8},{-R*0.6} Z" fill="#b85e17"/>'
                f'<rect x="-14" y="{-R*0.74}" width="28" height="9" rx="4" fill="#b85e17"/>')
    if hair == "hardhat":
        return (f'<path d="M{-R*0.9},{-R*0.5} A{R+5} {R+5} 0 0 1 {R*0.9},{-R*0.5} Z" fill="#f2c021"/>'
                f'<rect x="{-R*1.1}" y="{-R*0.72}" width="{R*2.2}" height="11" rx="5.5" fill="#d9a514"/>'
                f'<rect x="-7" y="{-R-6}" width="14" height="{R*0.5}" rx="7" fill="#d9a514"/>')
    if hair == "suit":
        return (cap(i, d, f"M{-R-10},{-20} Q{-R*0.7},{-R*0.8} {-R*0.25},{-R*0.84} L{-R*0.18},{-R*0.72} Q{R*0.5},{-R*0.88} {R+10},{-22} L{R+10},{T} L{-R-10},{T} Z", "#8f8b88")
                + GLASSES + TIE)
    if hair == "bald":
        return (f'<g fill="#bdb6b1"><path d="M{-R-4},{-6} q-10,-22 6,-34 q4,14 4,34 Z"/><path d="M{R+4},{-6} q10,-22 -6,-34 q-4,14 -4,34 Z"/></g>')
    if hair == "granbun":
        return cap(i, d, f"M{-R-10},{-26} Q0,{-R*0.9} {R+10},{-26} L{R+10},{T} L{-R-10},{T} Z", "#b9b2ad") + GLASSES_ROUND
    if hair == "headphones":
        return (beanie(-R*0.78, "#2e2a33")
                + f'<path d="M{-R-8},{-4} A{R+10} {R+16} 0 0 1 {R+8},{-4}" stroke="#3a3a3f" stroke-width="9" fill="none"/>'
                f'<rect x="{-R-20}" y="-22" width="24" height="44" rx="11" fill="#55555c"/><rect x="{R-4}" y="-22" width="24" height="44" rx="11" fill="#55555c"/>')
    if hair == "spiky":
        pts = " ".join(f"{-R-10+k*((2*R+20)/12):.1f},{(-R*0.7 if k%2==0 else -R*0.86):.1f}" for k in range(13))
        sp = f'<polygon fill="#7a4a26" points="{-R+6},{-R*0.55} {-R*0.6},{-R-26} {-R*0.25},{-R*0.92} 0,{-R-34} {R*0.25},{-R*0.92} {R*0.6},{-R-26} {R-6},{-R*0.55}"/>'
        return sp + cap(i, d, f"M{-R-10},{-26} L{pts.split(' ')[0]} " + " ".join("L"+p for p in pts.split(" ")[1:]) + f" L{R+10},-26 L{R+10},{T} L{-R-10},{T} Z", "#7a4a26")
    if hair == "janitor":
        return (f'<path d="M{-R*0.92},{-R*0.38} A{R+3} {R+3} 0 0 1 {R*0.92},{-R*0.38} Q0,{-R*0.55} {-R*0.92},{-R*0.38} Z" fill="#2c3550"/>'
                f'<path d="M{-R*1.02},{-R*0.42} Q0,{-R*0.6} {R*1.02},{-R*0.42} L{R*0.98},{-R*0.33} Q0,{-R*0.48} {-R*0.98},{-R*0.33} Z" fill="#232a40"/>'
                f'<circle cx="0" cy="{-R*0.86}" r="5" fill="#a9d68c"/>' + BEARD)
    if hair == "beard":
        return cap(i, d, f"M{-R-10},{-28} Q0,{-R*0.92} {R+10},{-28} L{R+10},{T} L{-R-10},{T} Z", "#1c1210") + BEARD.replace("#8e8e93", "#2a1a14")
    if hair == "short":
        return cap(i, d, f"M{-R-10},{-34} Q{-R*0.5},{-R*0.86} 0,{-R*0.9} Q{R*0.5},{-R*0.86} {R+10},{-34} L{R+10},{T} L{-R-10},{T} Z", "#120a08")
    if hair == "ponytail":
        return cap(i, d, f"M{-R-10},{-28} Q0,{-R*0.9} {R+10},{-28} L{R+10},{T} L{-R-10},{T} Z", "#6e3a1c")
    if hair == "bob_red":
        return cap(i, d, f"M{-R-10},{10} L{-R*0.8},{-R*0.6} Q0,{-R*0.82} {R*0.8},{-R*0.6} L{R+10},10 L{R+10},{T} L{-R-10},{T} Z", "#b5532a")
    if hair == "police":
        return (f'<path d="M{-R*0.9},{-R*0.45} L{-R*1.05},{-R*1.1} Q0,{-R*1.35} {R*1.05},{-R*1.1} L{R*0.9},{-R*0.45} Z" fill="#1f2b4a"/>'
                f'<rect x="{-R*0.95}" y="{-R*0.6}" width="{R*1.9}" height="14" rx="5" fill="#141c33"/>'
                f'<path d="M{-R*0.6},{-R*0.48} Q0,{-R*0.3} {R*0.6},{-R*0.48} Z" fill="#0d1222"/>'
                f'<circle cx="0" cy="{-R*0.85}" r="9" fill="#e2b93b"/>')
    if hair == "chef":
        return (f'<rect x="{-R*0.75}" y="{-R*1.05}" width="{R*1.5}" height="{R*0.45}" rx="6" fill="#f3f1ee"/>'
                f'<g fill="#fbfaf8"><circle cx="{-R*0.45}" cy="{-R*1.25}" r="{R*0.38}"/><circle cx="0" cy="{-R*1.42}" r="{R*0.45}"/><circle cx="{R*0.45}" cy="{-R*1.25}" r="{R*0.38}"/></g>')
    return ""


BEARD = (f'<path d="M{-R*0.84},{R*0.52} Q{-R*0.5},{R*0.6} 0,{R*0.6} Q{R*0.5},{R*0.6} {R*0.84},{R*0.52} '
         f'Q{R*0.6},{R*0.95} 0,{R} Q{-R*0.6},{R*0.95} {-R*0.86},{R*0.42} Z" fill="#8e8e93"/>')


def beanie(edge, color):
    dk = shade(color, 0.75)
    return (f'<path d="M{-R*0.82},{edge} A{R*0.99} {R*1.02} 0 0 1 {R*0.82},{edge} Z" fill="{color}" transform="translate(0,-4)"/>'
            f'<rect x="{-R*0.86}" y="{edge-12}" width="{R*1.72}" height="22" rx="10" fill="{dk}"/>'
            + "".join(f'<line x1="{-R*0.8+k*R*0.133:.1f}" y1="{edge-9}" x2="{-R*0.8+k*R*0.133:.1f}" y2="{edge+6}" stroke="{shade(color,0.6)}" stroke-width="2"/>' for k in range(13)))


GLASSES = ('<g fill="none" stroke="#c9c4c0" stroke-width="3"><rect x="-52" y="-30" width="46" height="34" rx="8"/>'
           '<rect x="6" y="-32" width="44" height="34" rx="8"/><line x1="-6" y1="-14" x2="6" y2="-14"/></g>')
GLASSES_ROUND = ('<g fill="none" stroke="#d6b26a" stroke-width="3"><circle cx="-27" cy="-6" r="27"/>'
                 '<circle cx="27" cy="-8" r="25"/><line x1="0" y1="-8" x2="2" y2="-8"/></g>')
TIE = (f'<path d="M-20,{R*0.95} L0,{R*1.08} L20,{R*0.95} L22,{R*1.35} L-22,{R*1.35} Z" fill="#f1efec"/>'
       f'<path d="M-6,{R*1.05} L6,{R*1.05} L9,{R*1.35} L-9,{R*1.35} Z" fill="#c22b2b"/>')

PINK = "#ff6f8e"
MOUTH = {
    "smirk": '<path d="M-10,38 Q6,44 18,32" stroke="#f4efeb" stroke-width="4" fill="none" stroke-linecap="round"/>',
    "o": f'<ellipse cx="2" cy="42" rx="7" ry="9" fill="{PINK}"/><ellipse cx="2" cy="44" rx="4" ry="5" fill="#a8243f"/>',
    "flat": '<line x1="-9" y1="40" x2="11" y2="40" stroke="#f4efeb" stroke-width="4" stroke-linecap="round"/>',
    "tight": '<path d="M-10,42 Q1,38 12,42" stroke="#f4efeb" stroke-width="4" fill="none" stroke-linecap="round"/>',
    "smile": f'<path d="M-18,34 Q2,58 22,34 Q2,42 -18,34 Z" fill="{PINK}"/>',
    "shy": '<path d="M-8,38 Q2,45 12,38" stroke="#f4efeb" stroke-width="4" fill="none" stroke-linecap="round"/>',
    "laugh": f'<path d="M-22,30 Q2,70 26,30 Z" fill="#a8243f"/><path d="M-10,48 Q2,58 14,48 Q2,44 -10,48 Z" fill="{PINK}"/><path d="M-20,31 L24,31 L22,36 L-18,36 Z" fill="#fff"/>',
    "wobbly": '<path d="M-14,42 q5,-6 9,0 q5,6 9,0 q5,-6 9,0" stroke="#f4efeb" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    "frown": '<path d="M-12,44 Q2,34 16,44" stroke="#f4efeb" stroke-width="4" fill="none" stroke-linecap="round"/>',
    "grin": f'<path d="M-16,34 Q6,52 24,30 Q4,40 -16,34 Z" fill="{PINK}"/><path d="M-14,34 Q4,40 22,31 L20,36 Q4,43 -12,38 Z" fill="#fff"/>',
    "small": f'<ellipse cx="2" cy="40" rx="5" ry="3.5" fill="{PINK}"/>',
    "teeth": '<rect x="-20" y="32" width="42" height="18" rx="6" fill="#fff"/><g stroke="#9c8f8a" stroke-width="2"><line x1="-20" y1="41" x2="22" y2="41"/><line x1="-6" y1="32" x2="-6" y2="50"/><line x1="8" y1="32" x2="8" y2="50"/></g>',
    "cry": '<path d="M-20,46 Q2,22 24,46 Q2,38 -20,46 Z" fill="#a8243f"/>',
    "weak": '<path d="M-10,40 Q2,46 14,40" stroke="#f4efeb" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    "kind": f'<path d="M-14,36 Q2,50 18,36 Q2,42 -14,36 Z" fill="{PINK}"/>',
    "sob": f'<ellipse cx="2" cy="44" rx="18" ry="14" fill="#a8243f"/><ellipse cx="2" cy="52" rx="10" ry="5" fill="{PINK}"/>',
}
FX = {
    "blush": '<g fill="#9a3038" opacity=".45" filter="url(#soft)"><circle cx="-44" cy="22" r="11"/><circle cx="44" cy="20" r="11"/></g>',
    "tears": '<g fill="#6cc3ff"><path d="M-40,18 q-6,14 0,22 q6,-8 0,-22 Z"/><path d="M38,16 q-6,14 0,22 q6,-8 0,-22 Z"/><path d="M-44,44 q-5,10 0,16 q5,-6 0,-16 Z" opacity=".8"/></g>',
    "bigtears": '<g fill="#6cc3ff"><path d="M-46,10 q-12,30 -4,52 q10,-22 4,-52 Z"/><path d="M44,8 q12,30 4,52 q-10,-22 -4,-52 Z"/></g>',
    "sweat": '<path d="M58,-34 q-10,16 0,24 q10,-8 0,-24 Z" fill="#8fd3ff"/>',
    "sweat2": '<path d="M58,-34 q-10,16 0,24 q10,-8 0,-24 Z" fill="#8fd3ff"/><path d="M-62,-20 q-8,12 0,18 q8,-6 0,-18 Z" fill="#8fd3ff"/>',
    "zzz": '<g font-family="DejaVu Sans" font-weight="700" fill="#6c7aa8"><text x="62" y="-58" font-size="20">Z</text><text x="78" y="-76" font-size="14">z</text></g>',
    "steam": '<g fill="#e9e4e0" opacity=".9"><circle cx="-70" cy="-70" r="10"/><circle cx="-82" cy="-82" r="7"/><circle cx="72" cy="-70" r="10"/><circle cx="84" cy="-82" r="7"/></g>',
    "vein": '<path d="M46,-52 l8,-6 m-4,-4 l6,8 m-14,-2 l6,8" stroke="#ff5a5a" stroke-width="3" stroke-linecap="round"/>',
}
EMO = {
    "smug":       dict(lid=.45, lidtilt=3, look=(9, 3), brow=-6, browy=6, mouth="smirk"),
    "shocked":    dict(pupil=6, look=(0, 0), brow=8, browy=-8, browcurve=-9, mouth="o"),
    "determined": dict(lid=.3, lidtilt=-5, look=(0, 2), brow=18, browy=6, browcurve=-2, mouth="tight"),
    "crying":     dict(look=(0, 6), brow=-16, browy=-2, botlid=.15, mouth="cry", fx=["tears"]),
    "happy":      dict(closed=True, brow=-4, browy=-4, mouth="smile", fx=["blush"]),
    "blushing":   dict(look=(-6, 6), lid=.18, brow=-10, mouth="shy", fx=["blush"]),
    "laughing":   dict(closed=True, brow=-8, browy=-6, mouth="laugh", fx=["blush"]),
    "annoyed":    dict(lid=.52, lidtilt=0, look=(0, 4), brow=6, browy=10, browcurve=0, mouth="flat"),
    "worried":    dict(look=(-4, 2), brow=-18, browy=-4, mouth="wobbly", fx=["sweat"]),
    "sleepy":     dict(lid=.62, lidtilt=-2, look=(0, 6), brow=-6, browy=6, mouth="small", fx=["zzz"]),
    "suspicious": dict(lid=.42, lidtilt=-4, look=(-9, 2), brow=14, browy=4, browcurve=-1, mouth="flat"),
    "mischief":   dict(lid=.35, lidtilt=4, look=(8, 2), brow=12, browy=2, mouth="grin"),
    "scared":     dict(pupil=5, look=(0, 0), brow=-14, browy=-10, mouth="wobbly", fx=["sweat2"]),
    "angry":      dict(lid=.25, lidtilt=-6, look=(0, 2), brow=26, browy=8, browcurve=0, mouth="frown", fx=["vein"]),
    "tired":      dict(lid=.5, look=(0, 6), botlid=.12, brow=-10, browy=4, mouth="weak"),
    "kind":       dict(closed=True, brow=-8, browy=-2, mouth="kind", fx=["blush"]),
    "sobbing":    dict(closed=True, brow=-20, browy=-2, mouth="sob", fx=["bigtears"]),
    "focused":    dict(lid=.36, lidtilt=-2, look=(0, 6), brow=10, browy=6, browcurve=-1, mouth="tight"),
    "furious":    dict(lid=.2, lidtilt=-8, pupil=6, brow=30, browy=10, browcurve=1, mouth="teeth", fx=["steam", "vein"]),
    "inlove":     dict(heart=True, look=(0, 2), brow=-8, browy=-4, mouth="smile", fx=["blush"]),
}
CAST = [
    ("#6b2fd6", "curl", "smug", "1 ZERO · SMUG"),
    ("#6b2fd6", "curl", "shocked", "2 ZERO · SHOCKED"),
    ("#6b2fd6", "curl", "determined", "3 ZERO · DETERMINED"),
    ("#6b2fd6", "curl", "crying", "4 ZERO · CRYING"),
    ("#3f9b5a", "bowl", "happy", "5 FRIEND · HAPPY"),
    ("#e86f62", "buns", "blushing", "6 GIRL · BLUSHING"),
    ("#e8892e", "afro", "laughing", "7 LAUGHING"),
    ("#2a9d9a", "topknot", "annoyed", "8 ANNOYED"),
    ("#7fb6e0", "long", "worried", "9 WORRIED"),
    ("#8d8f96", "beanie_red", "sleepy", "10 SLEEPY"),
    ("#26355e", "cap_navy", "suspicious", "11 SUSPICIOUS"),
    ("#a6c53a", "cap_back", "mischief", "12 MISCHIEF"),
    ("#3a6db5", "hardhat", "scared", "13 WORKER · SCARED"),
    ("#55585e", "suit", "angry", "14 BOSS · ANGRY"),
    ("#8a5a3c", "bald", "tired", "15 GRANDPA · TIRED"),
    ("#b19ad8", "granbun", "kind", "16 GRANDMA · KIND"),
    ("#f08cb4", "pigtails", "sobbing", "17 SISTER · SOBBING"),
    ("#6d7a3a", "headphones", "focused", "18 FOCUSED"),
    ("#d23a35", "spiky", "furious", "19 BULLY · FURIOUS"),
    ("#c9547a", "beanie_green", "inlove", "20 IN LOVE"),
]

def build():
    W, H, cw, ch = 1500, 1300, 300, 320
    defs = ['<radialGradient id="skin" gradientUnits="userSpaceOnUse" cx="-30" cy="-38" r="118"><stop offset="0" stop-color="#4a2a26"/>'
            '<stop offset=".55" stop-color="#261616"/><stop offset="1" stop-color="#140b0b"/></radialGradient>',
            '<filter id="soft"><feGaussianBlur stdDeviation="4"/></filter>',
            '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>'
            '<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .09 0"/></filter>',
            '<radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/>'
            '<stop offset="1" stop-color="#3a2a1a" stop-opacity=".28"/></radialGradient>']
    body = []
    for n, (hood, hair, emo, cap_) in enumerate(CAST):
        x = 150 + (n % 5) * cw
        y = 150 + (n // 5) * ch
        dd, gg = head(n, x, y, hood, hair, emo, cap_)
        defs.append(dd); body.append(gg)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
           f'<defs>{"".join(defs)}</defs><rect width="{W}" height="{H}" fill="#efe4d0"/>'
           f'<rect y="{H-60}" width="{W}" height="60" fill="#cfe2d2"/>{"".join(body)}'
           f'<rect width="{W}" height="{H}" filter="url(#grain)"/><rect width="{W}" height="{H}" fill="url(#vig)"/></svg>')
    open("heads_20.svg", "w").write(svg)

if __name__ == "__main__":
    build()
