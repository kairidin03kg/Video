"""30 персонажей в полный рост (25 взрослых/подростков + 5 детей) в стиле жанра.
Голова берётся из heads_gen.py (R=78) и масштабируется.
Детали по референсу: рука — отдельная трубка-капсула поверх тела с тонким тёмным контуром,
тёмная полоска-манжета у кисти, кисть — глянцевый чёрный шар; ноги — тёмные трубки с контуром;
обувь — матовые тёмные ботинки-«холмики»; румянец — маленькие приглушённые красные круги.
Запуск: python3 bodies_gen.py -> cast_30.svg"""
import heads_gen as H
from heads_gen import shade

HEAD_R = 46          # радиус головы на листе (px)
S = HEAD_R / H.R     # масштаб головы из heads_gen


def capsule(x, y, w, h, fill, stroke, sw=2.2):
    return f'<rect x="{x-w/2:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{w/2:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def hand(x, y, r):
    return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="url(#ball)"/>'
            f'<ellipse cx="{x-r*0.35:.1f}" cy="{y-r*0.4:.1f}" rx="{r*0.32:.1f}" ry="{r*0.18:.1f}" fill="#fff" opacity=".45"/>')


def boot(cx, yb, a, h, sgn, color):
    """Матовый ботинок-«холмик» как у референса: плоская подошва, купол сверху,
    шире ноги, носок чуть наружу, без блика и без контура."""
    t = sgn * a * 0.15            # носок чуть наружу
    x0 = cx - a + t
    return (f'<rect x="{x0:.1f}" y="{yb-h:.1f}" width="{2*a:.1f}" height="{h:.1f}" rx="{a*0.95:.1f}" ry="{h*0.75:.1f}" fill="{color}"/>'
            f'<rect x="{x0:.1f}" y="{yb-h*0.5:.1f}" width="{2*a:.1f}" height="{h*0.5:.1f}" rx="{h*0.18:.1f}" fill="{color}"/>'
            f'<ellipse cx="{cx+t-a*0.25:.1f}" cy="{yb-h*0.72:.1f}" rx="{a*0.45:.1f}" ry="{h*0.14:.1f}" fill="#fff" opacity=".07"/>')


def figure(i, x, ground, c):
    """c: dict(top, pants, shoes, outfit, hair, emo, kid, build, label)"""
    kid = c.get("kid", False)
    build = c.get("build", "normal")
    r = HEAD_R * (1.0 if not kid else 0.88)
    tw = {"normal": 1.25, "slim": 1.12, "wide": 1.65}[build] * r * (1 if not kid else 0.95)      # ширина торса
    th = (1.85 if not kid else 1.3) * r                               # высота торса
    leg = (2.55 if not kid else 1.3) * r                              # длина ног
    arm = th * 0.98
    top, pants, shoes = c["top"], c["pants"], c.get("shoes", "#2b2127")
    ot = shade(top, 0.62); op = shade(pants, 0.6)
    g = []
    foot_y = ground - r * 0.17
    hip_y = foot_y - leg
    sh_y = hip_y - th + r * 0.12          # верх торса
    head_y = sh_y - r * 0.9
    # --- ноги (за торсом) ---
    lx = r * 0.26 * (tw / (1.25 * r)) ** 0.5
    lw = r * (0.33 if not kid else 0.3)
    piv = hip_y - r * 0.3
    L = foot_y - piv
    import math
    for sgn in (-1, 1):
        ang = (5.0 if sgn < 0 else 3.6)          # ноги врозь, чуть неровно (как у референса)
        g.append(f'<g transform="rotate({-sgn*ang:.2f} {x + sgn*lx:.1f} {piv:.1f})">'
                 + capsule(x + sgn * lx, piv, lw, L + r * 0.02, pants, op) + '</g>')
    # обувь
    for sgn in (-1, 1):
        ang = (5.0 if sgn < 0 else 3.6)
        fx = x + sgn * (lx + L * math.sin(math.radians(ang)))
        g.append(boot(fx + sgn * r * 0.05, foot_y + r * 0.14, r * (0.33 if not kid else 0.28), r * (0.44 if not kid else 0.36), sgn, shoes))
    # --- торс ---
    outfit = c.get("outfit", "hoodie")
    tx0, tx1 = x - tw / 2, x + tw / 2
    if outfit == "dress":
        flare = tw * 0.22
        g.append(f'<path d="M{tx0+4:.1f},{sh_y:.1f} Q{x:.1f},{sh_y-6:.1f} {tx1-4:.1f},{sh_y:.1f} L{tx1+flare:.1f},{hip_y+r*0.25:.1f} '
                 f'Q{x:.1f},{hip_y+r*0.4:.1f} {tx0-flare:.1f},{hip_y+r*0.25:.1f} Z" fill="{top}" stroke="{ot}" stroke-width="2.2" stroke-linejoin="round"/>')
    elif outfit == "labcoat":
        g.append(f'<rect x="{tx0:.1f}" y="{sh_y:.1f}" width="{tw:.1f}" height="{th+r*0.5:.1f}" rx="{r*0.35:.1f}" fill="#f1efea" stroke="#b9b4ac" stroke-width="2.2"/>')
        g.append(f'<rect x="{x-tw*0.22:.1f}" y="{sh_y+2:.1f}" width="{tw*0.44:.1f}" height="{th*0.95:.1f}" fill="{top}"/>')
        g.append(f'<line x1="{x:.1f}" y1="{sh_y+r*0.3:.1f}" x2="{x:.1f}" y2="{sh_y+th+r*0.45:.1f}" stroke="#b9b4ac" stroke-width="2"/>')
    else:
        g.append(f'<rect x="{tx0:.1f}" y="{sh_y:.1f}" width="{tw:.1f}" height="{th:.1f}" rx="{r*0.22:.1f}" fill="{top}" stroke="{ot}" stroke-width="2.2"/>')
    # мягкая тень на торсе
    g.append(f'<rect x="{tx0+tw*0.55:.1f}" y="{sh_y+4:.1f}" width="{tw*0.4:.1f}" height="{th*0.92:.1f}" rx="{r*0.3:.1f}" fill="#000" opacity=".07"/>')
    if outfit == "hoodie":
        g.append(f'<rect x="{x-tw*0.3:.1f}" y="{sh_y+th*0.58:.1f}" width="{tw*0.6:.1f}" height="{th*0.26:.1f}" rx="6" fill="{shade(top,0.86)}"/>')
        for sgn in (-1, 1):
            g.append(f'<line x1="{x+sgn*r*0.13:.1f}" y1="{sh_y+r*0.1:.1f}" x2="{x+sgn*r*0.14:.1f}" y2="{sh_y+r*0.55:.1f}" stroke="#f3efe9" stroke-width="2.4" stroke-linecap="round"/>'
                     f'<rect x="{x+sgn*r*0.14-2.5:.1f}" y="{sh_y+r*0.53:.1f}" width="5" height="6" rx="1.5" fill="#f3efe9"/>')
        if c.get("star"):
            g.append(f'<path transform="translate({x+tw*0.25:.1f},{sh_y+th*0.3:.1f}) scale({r/34*0.55:.2f})" d="M0,-10 L3,-3 L10,-3 L4,2 L6,10 L0,5 L-6,10 L-4,2 L-10,-3 L-3,-3 Z" fill="#fff"/>')
    elif outfit in ("suit", "shirt_tie"):
        g.append(f'<path d="M{x-r*0.42:.1f},{sh_y:.1f} L{x:.1f},{sh_y+th*0.45:.1f} L{x+r*0.42:.1f},{sh_y:.1f} Z" fill="#f4f2ee"/>')
        g.append(f'<path d="M{x-5:.1f},{sh_y+4:.1f} L{x+5:.1f},{sh_y+4:.1f} L{x+7:.1f},{sh_y+th*0.42:.1f} L{x:.1f},{sh_y+th*0.5:.1f} L{x-7:.1f},{sh_y+th*0.42:.1f} Z" fill="{c.get("tie","#c22b2b")}"/>')
        if outfit == "suit":
            for sgn in (-1, 1):
                g.append(f'<line x1="{x+sgn*r*0.42:.1f}" y1="{sh_y:.1f}" x2="{x+sgn*r*0.08:.1f}" y2="{sh_y+th*0.62:.1f}" stroke="{ot}" stroke-width="2.2"/>')
    elif outfit == "uniform":
        g.append(f'<line x1="{x:.1f}" y1="{sh_y+4:.1f}" x2="{x:.1f}" y2="{sh_y+th-4:.1f}" stroke="{ot}" stroke-width="2"/>')
        for k in range(3):
            g.append(f'<circle cx="{x+4:.1f}" cy="{sh_y+th*(0.25+k*0.25):.1f}" r="2.4" fill="{shade(top,1.3) if top!="#ffffff" else "#ccc"}"/>')
        g.append(f'<rect x="{x-tw*0.38:.1f}" y="{sh_y+th*0.22:.1f}" width="{tw*0.22:.1f}" height="{th*0.16:.1f}" rx="3" fill="{shade(top,0.85)}"/>')
        if c.get("badge"):
            g.append(f'<path transform="translate({x+tw*0.25:.1f},{sh_y+th*0.27:.1f})" d="M0,-7 L6,-3 L5,5 L0,8 L-5,5 L-6,-3 Z" fill="#e2b93b"/>')
    elif outfit == "sweater":
        for k in range(1, 4):
            g.append(f'<line x1="{tx0+3:.1f}" y1="{sh_y+th*k/4:.1f}" x2="{tx1-3:.1f}" y2="{sh_y+th*k/4:.1f}" stroke="{shade(top,0.8)}" stroke-width="3" stroke-dasharray="7 5"/>')
        g.append(f'<rect x="{tx0:.1f}" y="{sh_y+th-9:.1f}" width="{tw:.1f}" height="9" rx="4" fill="{shade(top,0.85)}"/>')
    elif outfit == "overalls":
        g.append(f'<rect x="{x-tw*0.32:.1f}" y="{sh_y+th*0.35:.1f}" width="{tw*0.64:.1f}" height="{th*0.65:.1f}" rx="6" fill="{pants}" stroke="{op}" stroke-width="2"/>')
        for sgn in (-1, 1):
            g.append(f'<line x1="{x+sgn*tw*0.26:.1f}" y1="{sh_y+2:.1f}" x2="{x+sgn*tw*0.24:.1f}" y2="{sh_y+th*0.38:.1f}" stroke="{pants}" stroke-width="6"/>'
                     f'<circle cx="{x+sgn*tw*0.24:.1f}" cy="{sh_y+th*0.4:.1f}" r="3" fill="#e2b93b"/>')
    elif outfit == "vest":
        for sgn in (-1, 1):
            g.append(f'<path d="M{x+sgn*tw*0.5:.1f},{sh_y+2:.1f} L{x+sgn*tw*0.12:.1f},{sh_y+th*0.5:.1f} L{x+sgn*tw*0.12:.1f},{sh_y+th:.1f} L{x+sgn*tw*0.5:.1f},{sh_y+th:.1f} Z" fill="{c.get("vest","#f08a24")}"/>'
                     f'<rect x="{x+sgn*tw*0.31-tw*0.19*0.5*(1):.1f}" y="{sh_y+th*0.62:.1f}" width="{tw*0.19:.1f}" height="5" fill="#e9e6e0"/>')
    if c.get("lanyard"):
        g.append(f'<path d="M{x-r*0.3:.1f},{sh_y:.1f} L{x:.1f},{sh_y+th*0.42:.1f} L{x+r*0.3:.1f},{sh_y:.1f}" fill="none" stroke="#d6312f" stroke-width="2.5"/>'
                 f'<rect x="{x-6:.1f}" y="{sh_y+th*0.42:.1f}" width="12" height="8" rx="2" fill="#dcdcdc"/>')
    # --- голова (с волосами) ---
    dd, hg = H.head(1000 + i, 0, 0, top, c["hair"], c["emo"], "", collar=False, blush=True)
    hg = hg.replace(H.TIE, "")
    g_head = f'<g transform="translate({x:.1f},{head_y:.1f}) scale({S*(1 if not kid else 0.92):.4f})">{hg}</g>'
    # капюшон/воротник под головой
    if outfit == "hoodie":
        g.append(f'<ellipse cx="{x:.1f}" cy="{sh_y+2:.1f}" rx="{r*0.55:.1f}" ry="{r*0.16:.1f}" fill="{shade(top,0.9)}" stroke="{ot}" stroke-width="2"/>')
    # --- руки (отдельные капсулы поверх торса, с манжетой) ---
    aw = r * (0.33 if not kid else 0.3)
    for sgn in (-1, 1):
        ax = x + sgn * (tw / 2 + aw * 0.18)
        sleeve = "#f1efea" if outfit == "labcoat" else top
        so = "#b9b4ac" if outfit == "labcoat" else ot
        g.append(f'<g transform="rotate({-sgn*6} {ax:.1f} {sh_y + r*0.3:.1f})">')
        g.append(capsule(ax, sh_y + r * 0.1, aw, arm, sleeve, so))
        cy = sh_y + r * 0.1 + arm - aw * 0.75
        g.append(f'<line x1="{ax-aw/2+1.5:.1f}" y1="{cy:.1f}" x2="{ax+aw/2-1.5:.1f}" y2="{cy:.1f}" stroke="{so}" stroke-width="2.4"/>')
        g.append(hand(ax + sgn * r * 0.03, sh_y + r * 0.1 + arm + r * 0.08, r * 0.25))
        g.append('</g>')
    g.append(g_head)
    # тень на полу
    shadow = f'<ellipse cx="{x:.1f}" cy="{ground:.1f}" rx="{tw*0.75:.1f}" ry="{r*0.18:.1f}" fill="#000" opacity=".12"/>'
    label = f'<text x="{x:.1f}" y="{ground+34:.1f}" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="15" fill="#3b302b">{c["label"]}</text>'
    return dd, shadow + "".join(g) + label


CAST = [
    # --- главные ---
    dict(top="#6b2fd6", pants="#2a2c3d", hair="curl", emo="smug", star=True, label="1 ZERO (герой)"),
    dict(top="#6b2fd6", pants="#2a2c3d", hair="curl", emo="determined", star=True, lanyard=True, label="2 ZERO (лидер)"),
    dict(top="#3f9b5a", pants="#2b3248", hair="bowl", emo="happy", label="3 ЛУЧШИЙ ДРУГ"),
    dict(top="#e86f62", pants="#33354a", outfit="dress", hair="buns", emo="blushing", label="4 ПОДРУГА"),
    dict(top="#c9547a", pants="#2d2a35", hair="long", emo="inlove", label="5 КРАШ"),
    dict(top="#e8892e", pants="#3a3a46", outfit="sweater", hair="ponytail", emo="kind", label="6 МАМА"),
    dict(top="#4d6a8f", pants="#2d3140", outfit="shirt_tie", tie="#2f4f7f", hair="beard", emo="tired", label="7 ПАПА"),
    dict(top="#55585e", pants="#3b3d44", outfit="suit", hair="suit", emo="angry", build="wide", label="8 МЭР / БОСС"),
    dict(top="#2c3550", pants="#2c3550", outfit="uniform", hair="janitor", emo="smug", label="9 УБОРЩИК"),
    dict(top="#d23a35", pants="#2a2a33", hair="spiky", emo="furious", build="wide", label="10 ЗАДИРА"),
    # --- второстепенные ---
    dict(top="#7fb6e0", pants="#2d3140", outfit="labcoat", hair="granbun", emo="kind", label="11 УЧИТЕЛЬНИЦА"),
    dict(top="#8a5a3c", pants="#3b3330", outfit="sweater", hair="bald", emo="tired", label="12 ДЕДУШКА"),
    dict(top="#b19ad8", pants="#3a3546", outfit="dress", hair="granbun", emo="kind", label="13 БАБУШКА"),
    dict(top="#2a9d9a", pants="#262b36", hair="topknot", emo="annoyed", label="14 СТАРШАЯ СЕСТРА"),
    dict(top="#8d8f96", pants="#2b2e38", hair="beanie_red", emo="sleepy", label="15 СОНЯ"),
    dict(top="#a6c53a", pants="#2e3326", hair="cap_back", emo="mischief", label="16 ПРИКОЛИСТ"),
    dict(top="#26355e", pants="#232a40", outfit="uniform", hair="cap_navy", emo="suspicious", label="17 ОХРАННИК"),
    dict(top="#3a6db5", pants="#2b3a5c", outfit="vest", vest="#f08a24", hair="hardhat", emo="scared", label="18 РАБОЧИЙ"),
    dict(top="#1f2b4a", pants="#1a2238", outfit="uniform", badge=True, hair="police", emo="determined", label="19 ПОЛИЦЕЙСКИЙ"),
    dict(top="#ffffff", pants="#2f2f36", outfit="labcoat", hair="short", emo="focused", label="20 УЧЁНЫЙ"),
    dict(top="#f3f1ee", pants="#2b2b31", outfit="uniform", hair="chef", emo="happy", build="wide", label="21 ПОВАР"),
    dict(top="#6d7a3a", pants="#2e3326", hair="headphones", emo="focused", label="22 ГЕЙМЕР"),
    dict(top="#b5532a", pants="#2e2a2a", outfit="sweater", hair="bob_red", emo="worried", label="23 СОСЕДКА"),
    dict(top="#1d1f26", pants="#16171c", outfit="suit", tie="#16171c", hair="short", emo="suspicious", build="slim", label="24 АГЕНТ"),
    dict(top="#5aa3c9", pants="#2b3140", hair="afro", emo="laughing", label="25 ВЕСЕЛЬЧАК"),
    # --- дети (5) ---
    dict(top="#f08cb4", pants="#3a2f40", outfit="dress", hair="pigtails", emo="sobbing", kid=True, label="26 МЛАДШАЯ СЕСТРА"),
    dict(top="#f2c94c", pants="#2f3a55", outfit="overalls", hair="bowl", emo="shocked", kid=True, label="27 МАЛЫШ"),
    dict(top="#3fb3a6", pants="#2b3248", hair="beanie_green", emo="happy", kid=True, label="28 ДЕВОЧКА В ШАПКЕ"),
    dict(top="#e8892e", pants="#2d3140", hair="cap_navy", emo="mischief", kid=True, label="29 ХУЛИГАН"),
    dict(top="#9b7fd8", pants="#33304a", outfit="dress", hair="buns", emo="worried", kid=True, label="30 ТИХОНЯ"),
]


def build():
    cols, cw, rowh = 10, 200, 475
    rows = (len(CAST) + cols - 1) // cols
    W, Ht = cols * cw + 40, rows * rowh + 40
    defs = ['<radialGradient id="skin" gradientUnits="userSpaceOnUse" cx="-30" cy="-38" r="118"><stop offset="0" stop-color="#4a2a26"/>'
            '<stop offset=".55" stop-color="#261616"/><stop offset="1" stop-color="#140b0b"/></radialGradient>',
            '<radialGradient id="ball" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#4a3a3a"/><stop offset=".6" stop-color="#1a1414"/><stop offset="1" stop-color="#0b0808"/></radialGradient>',
            '<filter id="soft"><feGaussianBlur stdDeviation="4"/></filter>',
            '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>'
            '<feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .08 0"/></filter>',
            '<radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset=".6" stop-color="#000" stop-opacity="0"/>'
            '<stop offset="1" stop-color="#3a2a1a" stop-opacity=".22"/></radialGradient>']
    body = []
    for rr in range(rows):
        y0 = 20 + rr * rowh
        body.append(f'<rect x="0" y="{y0:.0f}" width="{W}" height="{rowh*0.62:.0f}" fill="#ece0c8"/>'
                    f'<rect x="0" y="{y0+rowh*0.62:.0f}" width="{W}" height="{rowh*0.2:.0f}" fill="#c9dccb"/>'
                    f'<rect x="0" y="{y0+rowh*0.6:.0f}" width="{W}" height="6" fill="#e3b53a"/>'
                    f'<rect x="0" y="{y0+rowh*0.82:.0f}" width="{W}" height="{rowh*0.18:.0f}" fill="#d9d6d0"/>')
    for n, c in enumerate(CAST):
        x = 20 + cw / 2 + (n % cols) * cw
        ground = 20 + (n // cols) * rowh + rowh * 0.86
        dd, gg = figure(n, x, ground, c)
        defs.append(dd); body.append(gg)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{Ht}" viewBox="0 0 {W} {Ht}">'
           f'<defs>{"".join(defs)}</defs><rect width="{W}" height="{Ht}" fill="#e6dcc8"/>{"".join(body)}'
           f'<rect width="{W}" height="{Ht}" filter="url(#grain)"/><rect width="{W}" height="{Ht}" fill="url(#vig)"/></svg>')
    open("cast_30.svg", "w").write(svg)
    return W, Ht


if __name__ == "__main__":
    print(*build())


def export_each(outdir="cast_png"):
    """Каждый персонаж — отдельный SVG без фона (для анимации)."""
    import os, re
    os.makedirs(outdir, exist_ok=True)
    full = open("cast_30.svg").read()
    defs = full[full.index("<defs>"):full.index("</defs>") + 7]
    files = []
    for n, c in enumerate(CAST):
        dd, gg = figure(n, 110, 355, c)
        gg = re.sub(r'<text.*?</text>', '', gg)
        name = f"{n+1:02d}"
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="220" height="375" viewBox="0 0 220 375">'
               f'{defs}{gg}</svg>')
        p = f"{outdir}/{name}.svg"; open(p, "w").write(svg); files.append(p)
    return files
