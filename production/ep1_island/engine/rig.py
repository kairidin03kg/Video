"""Риг персонажа для анимации: тело из bodies_gen + голова из heads_gen,
но с суставами (руки, ноги, наклон головы), морганием, речью и эмоциями.
Все функции возвращают SVG-строки. Координаты — пиксели кадра 1920x1080."""
import math, os, sys, random, re

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../../ifnation-analysis/characters"))
import heads_gen as H
from heads_gen import shade

BASE_R = 46.0                 # радиус головы, под который считано тело
S_HEAD = BASE_R / H.R

PINK = H.PINK
# рты для речи и смеха (добавляем в словарь генератора голов)
H.MOUTH["talkA"] = f'<ellipse cx="2" cy="40" rx="11" ry="8" fill="#a8243f"/><ellipse cx="2" cy="45" rx="7" ry="3.5" fill="{PINK}"/>'
H.MOUTH["talkB"] = f'<ellipse cx="2" cy="40" rx="9" ry="4" fill="#a8243f"/>'
H.MOUTH["shout"] = (f'<path d="M-20,28 Q2,74 24,28 Q2,22 -20,28 Z" fill="#a8243f"/>'
                    f'<path d="M-8,52 Q2,62 12,52 Q2,48 -8,52 Z" fill="{PINK}"/>'
                    '<path d="M-17,29 L21,29 L19,34 L-15,34 Z" fill="#fff"/>')
H.MOUTH["laugh2"] = f'<path d="M-20,32 Q2,60 24,32 Z" fill="#a8243f"/><path d="M-18,33 L22,33 L20,37 L-16,37 Z" fill="#fff"/>'
H.MOUTH["bigsmile"] = f'<path d="M-22,30 Q2,64 26,30 Q2,40 -22,30 Z" fill="{PINK}"/><path d="M-20,31 Q2,38 24,31 L22,35 Q2,42 -18,35 Z" fill="#fff"/>'

DEFS = ('<radialGradient id="skin" gradientUnits="userSpaceOnUse" cx="-30" cy="-38" r="118"><stop offset="0" stop-color="#4a2a26"/>'
        '<stop offset=".55" stop-color="#261616"/><stop offset="1" stop-color="#140b0b"/></radialGradient>'
        '<radialGradient id="ball" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#4a3a3a"/><stop offset=".6" stop-color="#1a1414"/><stop offset="1" stop-color="#0b0808"/></radialGradient>'
        '<filter id="soft"><feGaussianBlur stdDeviation="4"/></filter>'
        '<filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter>'
        '<filter id="blur20"><feGaussianBlur stdDeviation="20"/></filter>'
        '<filter id="tshadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="4" flood-color="#000" flood-opacity=".55"/></filter>')

# ---------------- персонажи ----------------
CHAR = {
    "zero":  dict(top="#6b2fd6", pants="#2a2c3d", shoes="#d0383a", hair="curl", star=True),
    "vance": dict(top="#2f3a56", pants="#262d42", outfit="suit", tie="#d4a72c", hair="suit", build="wide"),
    "attendant": dict(top="#1f8a8f", pants="#23303a", outfit="dress", hair="topknot", scarf="#e0453a"),
    "pip":   dict(top="#e8892e", pants="#2f3a55", hair="bowl", kid=True),
    "rosa":  dict(top="#9c7fc4", pants="#3a3546", outfit="sweater", hair="granbun"),
    "captain": dict(top="#1f2b4a", pants="#1a2238", outfit="uniform", badge=True, hair="cap_navy"),
}
CROWD = [
    dict(top="#3f9b5a", pants="#2b3248", hair="bowl"),
    dict(top="#e86f62", pants="#33354a", outfit="dress", hair="buns"),
    dict(top="#c9547a", pants="#2d2a35", hair="long"),
    dict(top="#e8892e", pants="#3a3a46", outfit="sweater", hair="ponytail"),
    dict(top="#4d6a8f", pants="#2d3140", outfit="shirt_tie", tie="#2f4f7f", hair="beard"),
    dict(top="#d23a35", pants="#2a2a33", hair="spiky", build="wide"),
    dict(top="#8a5a3c", pants="#3b3330", outfit="sweater", hair="bald"),
    dict(top="#2a9d9a", pants="#262b36", hair="topknot"),
    dict(top="#8d8f96", pants="#2b2e38", hair="beanie_red"),
    dict(top="#a6c53a", pants="#2e3326", hair="cap_back"),
    dict(top="#ffffff", pants="#2f2f36", outfit="labcoat", hair="short"),
    dict(top="#6d7a3a", pants="#2e3326", hair="headphones"),
    dict(top="#b5532a", pants="#2e2a2a", outfit="sweater", hair="bob_red"),
    dict(top="#5aa3c9", pants="#2b3140", hair="afro"),
    dict(top="#f08cb4", pants="#3a2f40", outfit="dress", hair="pigtails", kid=True),
    dict(top="#3fb3a6", pants="#2b3248", hair="beanie_green", kid=True),
    dict(top="#f2c94c", pants="#2f3a55", outfit="overalls", hair="bowl", kid=True),
    dict(top="#7fb6e0", pants="#2d3140", hair="short"),
    dict(top="#e0a43a", pants="#33304a", outfit="dress", hair="long"),
    dict(top="#9b7fd8", pants="#33304a", hair="buns"),
]

_uid = [0]
def uid():
    _uid[0] += 1
    return _uid[0]


def blink_amount(t, seed):
    """0..1 — моргание раз в 2.5–4.5 с, длительность 0.14 с."""
    rnd = random.Random(seed)
    tt = rnd.uniform(0, 3)
    while tt < t + 1:
        d = t - tt
        if 0 <= d < 0.14:
            return 1.0 if d < 0.1 else 0.5
        tt += rnd.uniform(2.4, 4.6)
    return 0.0


def face_svg(c, emo, talk=0, blink=0, look=None, overrides=None, collar=False):
    """Голова в координатах головы (R=78). Возвращает (defs, g)."""
    E = dict(H.EMO[emo])
    if overrides: E.update(overrides)
    if look is not None: E["look"] = look
    if blink and not E.get("closed") and not E.get("heart"):
        E["lid"] = 1.0 if blink >= 1 else max(E.get("lid", 0), 0.6)
        E["lidtilt"] = 0
    if talk:
        E["mouth"] = {1: "talkA", 2: "talkB", 3: "shout", 4: "laugh2"}.get(talk, "talkA")
    key = f"_t{uid()}"
    H.EMO[key] = E
    i = uid()
    d, g = H.head(i, 0, 0, c["top"], c["hair"], key, "", collar=collar, blush=True)
    del H.EMO[key]
    if c.get("outfit") not in ("suit",):
        g = g.replace(H.TIE, "")
    g = re.sub(r'<text[^>]*></text>', '', g)
    return d, g


def capsule(x, y, w, h, fill, stroke, sw=2.2):
    return f'<rect x="{x-w/2:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{w/2:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'


def ball_hand(x, y, r):
    return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="url(#ball)"/>'
            f'<ellipse cx="{x-r*0.35:.1f}" cy="{y-r*0.4:.1f}" rx="{r*0.32:.1f}" ry="{r*0.18:.1f}" fill="#fff" opacity=".45"/>')


def boot(cx, yb, a, h, sgn, color):
    t = sgn * a * 0.15
    x0 = cx - a + t
    return (f'<rect x="{x0:.1f}" y="{yb-h:.1f}" width="{2*a:.1f}" height="{h:.1f}" rx="{a*0.95:.1f}" ry="{h*0.75:.1f}" fill="{color}"/>'
            f'<rect x="{x0:.1f}" y="{yb-h*0.5:.1f}" width="{2*a:.1f}" height="{h*0.5:.1f}" rx="{h*0.18:.1f}" fill="{color}"/>'
            f'<ellipse cx="{cx+t-a*0.25:.1f}" cy="{yb-h*0.72:.1f}" rx="{a*0.45:.1f}" ry="{h*0.14:.1f}" fill="#fff" opacity=".1"/>')


def rot(px, py, cx, cy, deg):
    a = math.radians(deg)
    dx, dy = px - cx, py - cy
    return cx + dx * math.cos(a) - dy * math.sin(a), cy + dx * math.sin(a) + dy * math.cos(a)


def figure(c, x, ground, size, emo="happy", armL=0, armR=0, tilt=0, bob=0, lean=0,
           walk=None, talk=0, blink=0, look=None, flip=False, propR="", propL="",
           overrides=None, shadow=True, head_extra="", squash=1.0, elbowL=0, elbowR=0, breath=0.0, sway=0.0, turn=0.0):
    """Персонаж в полный рост. size — радиус головы в пикселях кадра.
    armL/armR — угол подъёма руки наружу (градусы, 0 = вниз; >90 = вверх; <0 = к центру).
    walk — фаза шага (рад) или None. propR/propL — SVG в координатах кисти (центр кисти 0,0, r=1 = размер головы 46)."""
    r = BASE_R * (0.88 if c.get("kid") else 1.0)
    kid = c.get("kid", False)
    build = c.get("build", "normal")
    tw = {"normal": 1.25, "slim": 1.12, "wide": 1.65}[build] * r * (1 if not kid else 0.95)
    th = (1.85 if not kid else 1.3) * r
    leg = (2.55 if not kid else 1.3) * r
    arm = th * 0.98
    top, pants, shoes = c["top"], c["pants"], c.get("shoes", "#2b2127")
    ot = shade(top, 0.62); op = shade(pants, 0.6)
    X = 0.0                         # строим вокруг x=0, ground=0
    foot_y = -r * 0.17
    hip_y = foot_y - leg
    sh_y = hip_y - th + r * 0.12
    head_y = sh_y - r * 0.9
    g = []
    # ноги
    lx = r * 0.26 * (tw / (1.25 * r)) ** 0.5
    lw = r * (0.33 if not kid else 0.3)
    piv = hip_y - r * 0.3
    L = foot_y - piv
    legs = []
    for sgn in (-1, 1):
        ang = (5.0 if sgn < 0 else 3.6) * sgn
        lift = 0
        if walk is not None:
            ang = 24 * math.sin(walk + (0 if sgn < 0 else math.pi))
            lift = max(0, -math.cos(walk + (0 if sgn < 0 else math.pi))) * r * 0.25
        legs.append((sgn, ang, lift))
        g.append(f'<g transform="translate(0,{-lift:.1f}) rotate({-ang:.2f} {X + sgn*lx:.1f} {piv:.1f})">'
                 + capsule(X + sgn * lx, piv, lw, L + r * 0.02, pants, op) + '</g>')
    for sgn, ang, lift in legs:
        fx = X + sgn * lx + L * math.sin(math.radians(ang))
        fy = foot_y + r * 0.14 - lift - (L * (1 - math.cos(math.radians(ang))))
        g.append(boot(fx + sgn * r * 0.05, fy, r * (0.33 if not kid else 0.28), r * (0.44 if not kid else 0.36), sgn, shoes))
    # торс
    body = []
    outfit = c.get("outfit", "hoodie")
    tx0, tx1 = X - tw / 2, X + tw / 2
    if outfit == "dress":
        flare = tw * 0.22
        body.append(f'<path d="M{tx0+4:.1f},{sh_y:.1f} Q{X:.1f},{sh_y-6:.1f} {tx1-4:.1f},{sh_y:.1f} L{tx1+flare:.1f},{hip_y+r*0.25:.1f} '
                    f'Q{X:.1f},{hip_y+r*0.4:.1f} {tx0-flare:.1f},{hip_y+r*0.25:.1f} Z" fill="{top}" stroke="{ot}" stroke-width="2.2" stroke-linejoin="round"/>')
    elif outfit == "labcoat":
        body.append(f'<rect x="{tx0:.1f}" y="{sh_y:.1f}" width="{tw:.1f}" height="{th+r*0.5:.1f}" rx="{r*0.35:.1f}" fill="#f1efea" stroke="#b9b4ac" stroke-width="2.2"/>')
        body.append(f'<rect x="{X-tw*0.22:.1f}" y="{sh_y+2:.1f}" width="{tw*0.44:.1f}" height="{th*0.95:.1f}" fill="{top}"/>')
    else:
        body.append(f'<rect x="{tx0:.1f}" y="{sh_y:.1f}" width="{tw:.1f}" height="{th:.1f}" rx="{r*0.22:.1f}" fill="{top}" stroke="{ot}" stroke-width="2.2"/>')
    body.append(f'<rect x="{tx0+tw*0.55:.1f}" y="{sh_y+4:.1f}" width="{tw*0.4:.1f}" height="{th*0.92:.1f}" rx="{r*0.3:.1f}" fill="#000" opacity=".07"/>')
    if outfit == "hoodie":
        body.append(f'<rect x="{X-tw*0.3:.1f}" y="{sh_y+th*0.58:.1f}" width="{tw*0.6:.1f}" height="{th*0.26:.1f}" rx="6" fill="{shade(top,0.86)}"/>')
        for sgn in (-1, 1):
            body.append(f'<line x1="{X+sgn*r*0.13:.1f}" y1="{sh_y+r*0.1:.1f}" x2="{X+sgn*r*0.14:.1f}" y2="{sh_y+r*0.55:.1f}" stroke="#f3efe9" stroke-width="2.4" stroke-linecap="round"/>')
        if c.get("star"):
            body.append(f'<path transform="translate({X+tw*0.25:.1f},{sh_y+th*0.3:.1f}) scale({r/34*0.55:.2f})" d="M0,-10 L3,-3 L10,-3 L4,2 L6,10 L0,5 L-6,10 L-4,2 L-10,-3 L-3,-3 Z" fill="#fff"/>')
    elif outfit in ("suit", "shirt_tie"):
        body.append(f'<path d="M{X-r*0.42:.1f},{sh_y:.1f} L{X:.1f},{sh_y+th*0.45:.1f} L{X+r*0.42:.1f},{sh_y:.1f} Z" fill="#f4f2ee"/>')
        body.append(f'<path d="M{X-5:.1f},{sh_y+4:.1f} L{X+5:.1f},{sh_y+4:.1f} L{X+7:.1f},{sh_y+th*0.42:.1f} L{X:.1f},{sh_y+th*0.5:.1f} L{X-7:.1f},{sh_y+th*0.42:.1f} Z" fill="{c.get("tie","#c22b2b")}"/>')
        if outfit == "suit":
            for sgn in (-1, 1):
                body.append(f'<line x1="{X+sgn*r*0.42:.1f}" y1="{sh_y:.1f}" x2="{X+sgn*r*0.08:.1f}" y2="{sh_y+th*0.62:.1f}" stroke="{ot}" stroke-width="2.2"/>')
    elif outfit == "uniform":
        body.append(f'<line x1="{X:.1f}" y1="{sh_y+4:.1f}" x2="{X:.1f}" y2="{sh_y+th-4:.1f}" stroke="{ot}" stroke-width="2"/>')
        for k in range(3):
            body.append(f'<circle cx="{X+4:.1f}" cy="{sh_y+th*(0.25+k*0.25):.1f}" r="2.4" fill="#e2b93b"/>')
        if c.get("badge"):
            body.append(f'<path transform="translate({X+tw*0.25:.1f},{sh_y+th*0.27:.1f})" d="M-9,0 L-3,-3 L0,-6 L3,-3 L9,0 L3,1 L0,3 L-3,1 Z" fill="#e2b93b"/>')
    elif outfit == "sweater":
        for k in range(1, 4):
            body.append(f'<line x1="{tx0+3:.1f}" y1="{sh_y+th*k/4:.1f}" x2="{tx1-3:.1f}" y2="{sh_y+th*k/4:.1f}" stroke="{shade(top,0.8)}" stroke-width="3" stroke-dasharray="7 5"/>')
    elif outfit == "overalls":
        body.append(f'<rect x="{X-tw*0.32:.1f}" y="{sh_y+th*0.35:.1f}" width="{tw*0.64:.1f}" height="{th*0.65:.1f}" rx="6" fill="{pants}" stroke="{op}" stroke-width="2"/>')
    if c.get("scarf"):
        body.append(f'<path d="M{X-r*0.4:.1f},{sh_y+2:.1f} Q{X:.1f},{sh_y+r*0.35:.1f} {X+r*0.4:.1f},{sh_y+2:.1f} L{X+r*0.15:.1f},{sh_y+r*0.5:.1f} L{X+r*0.3:.1f},{sh_y+r*0.75:.1f} L{X:.1f},{sh_y+r*0.45:.1f} Z" fill="{c["scarf"]}"/>')
    if outfit == "hoodie":
        body.append(f'<ellipse cx="{X:.1f}" cy="{sh_y+2:.1f}" rx="{r*0.55:.1f}" ry="{r*0.16:.1f}" fill="{shade(top,0.9)}" stroke="{ot}" stroke-width="2"/>')
    # руки
    aw = r * (0.33 if not kid else 0.3)
    arms_back, arms_front = [], []
    hands = {}
    for sgn, a_up, prop in ((-1, armL, propL), (1, armR, propR)):
        ax = X + sgn * (tw / 2 + aw * 0.18)
        sleeve = "#f1efea" if outfit == "labcoat" else top
        so = "#b9b4ac" if outfit == "labcoat" else ot
        pvx, pvy = ax, sh_y + r * 0.3
        deg = -sgn * (6 + a_up)
        hx0, hy0 = ax + sgn * r * 0.03, sh_y + r * 0.1 + arm + r * 0.08
        hx, hy = rot(hx0, hy0, pvx, pvy, deg)
        hands[sgn] = (hx, hy)
        el = elbowL if sgn < 0 else elbowR
        ex, ey = ax, sh_y + r * 0.1 + arm * 0.5
        edeg = sgn * el
        part = [f'<g transform="rotate({deg:.2f} {pvx:.1f} {pvy:.1f})">',
                capsule(ax, sh_y + r * 0.1, aw, arm * 0.56, sleeve, so),
                f'<g transform="rotate({edeg:.2f} {ex:.1f} {ey:.1f})">',
                capsule(ax, ey - aw * 0.1, aw, arm * 0.5 + aw * 0.1, sleeve, so)]
        cy = sh_y + r * 0.1 + arm - aw * 0.75
        part.append(f'<line x1="{ax-aw/2+1.5:.1f}" y1="{cy:.1f}" x2="{ax+aw/2-1.5:.1f}" y2="{cy:.1f}" stroke="{so}" stroke-width="2.4"/>')
        part.append(ball_hand(hx0, hy0, r * 0.25))
        if prop:
            part.append(f'<g transform="translate({hx0:.1f},{hy0:.1f}) rotate({-(deg+edeg):.2f}) scale({r/46:.3f})">{prop}</g>')
        part.append('</g></g>')
        arms_front.append("".join(part))
    # голова
    d, hg = face_svg(c, emo, talk=talk, blink=blink, look=look, overrides=overrides)
    hs = S_HEAD * (1 if not kid else 0.92)
    head = (f'<g transform="translate({X:.1f},{head_y - bob*0.3:.1f}) rotate({tilt:.2f} 0 {r*0.8:.1f}) scale({hs:.4f})">{hg}{head_extra}</g>')
    inner = ("".join(g) + f'<g transform="translate({sway:.1f},{-bob*0.15:.1f}) rotate({sway*0.15:.2f} 0 {hip_y:.1f}) translate(0,{hip_y:.1f}) scale({1+breath*0.3:.4f},{1+breath:.4f}) translate(0,{-hip_y:.1f})">'
             + "".join(body) + "".join(arms_front) + head + '</g>')
    k = size / BASE_R
    flipT = " scale(-1,1)" if flip else ""
    sq = f" scale({1/squash**0.5:.3f},{squash:.3f})" if squash != 1.0 else ""
    sh = (f'<ellipse cx="{x:.1f}" cy="{ground:.1f}" rx="{tw*0.75*k:.1f}" ry="{r*0.18*k:.1f}" fill="#000" opacity=".16"/>' if shadow else "")
    out = sh + f'<g transform="translate({x:.1f},{ground:.1f}) rotate({lean:.2f}){flipT} scale({k:.4f}){sq}">{inner}</g>'
    return d, out


def head_only(c, x, y, size, emo="happy", tilt=0, talk=0, blink=0, look=None, overrides=None, collar=True):
    """Голова с воротником худи (для сидящих в креслах). size — радиус головы."""
    d, hg = face_svg(c, emo, talk=talk, blink=blink, look=look, overrides=overrides, collar=collar)
    k = size / H.R
    return d, f'<g transform="translate({x:.1f},{y:.1f}) rotate({tilt:.2f}) scale({k:.4f})">{hg}</g>'


# ---------------- реквизит (координаты кисти, масштаб под голову 46) ----------------
PHONE = ('<g transform="rotate(-15)"><rect x="-9" y="-30" width="18" height="34" rx="4" fill="#1d1f26" stroke="#555a66" stroke-width="2"/>'
         '<rect x="-6" y="-26" width="12" height="24" rx="2" fill="#4fa3ff" opacity=".85"/></g>')
SAFETY_CARD = ('<g transform="translate(-6,-62) rotate(-4)"><rect x="-44" y="-30" width="88" height="62" rx="4" fill="#fdfaf2" stroke="#c9c0ae" stroke-width="2"/>'
               '<rect x="-44" y="-30" width="88" height="12" rx="3" fill="#e0453a"/>'
               '<text x="0" y="-21" text-anchor="middle" font-family="DejaVu Sans" font-weight="700" font-size="8" fill="#fff">SAFETY</text>'
               '<g stroke="#3b302b" stroke-width="2" fill="none"><rect x="-38" y="-12" width="22" height="18" rx="2"/><path d="M-34,0 l6,-8 l6,8"/>'
               '<rect x="-10" y="-12" width="22" height="18" rx="2"/><circle cx="1" cy="-3" r="5"/>'
               '<rect x="18" y="-12" width="22" height="18" rx="2"/><path d="M22,2 l14,-10"/></g>'
               '<g stroke="#9c8f8a" stroke-width="2"><line x1="-38" y1="14" x2="38" y2="14"/><line x1="-38" y1="22" x2="20" y2="22"/></g></g>')
MEGAPHONE = ('<g transform="rotate(-20)"><path d="M0,-8 L46,-26 L46,26 L0,8 Z" fill="#e8e3da" stroke="#9c958a" stroke-width="2.5"/>'
             '<ellipse cx="46" cy="0" rx="7" ry="26" fill="#cfc9bd" stroke="#9c958a" stroke-width="2.5"/>'
             '<rect x="-14" y="-9" width="16" height="18" rx="4" fill="#e0453a"/></g>')
COCONUT = ('<g transform="translate(4,-14)"><circle r="17" fill="#7a4a26"/><circle cx="-5" cy="-6" r="5" fill="#a06a3a" opacity=".6"/>'
           '<line x1="6" y1="-12" x2="16" y2="-40" stroke="#ff5a8a" stroke-width="4" stroke-linecap="round"/>'
           '<path d="M-14,-6 q14,-10 28,0" stroke="#3f9b5a" stroke-width="4" fill="none"/></g>')
SUNGLASSES = ('<g><rect x="-58" y="-26" width="50" height="34" rx="12" fill="#121214"/>'
              '<rect x="6" y="-28" width="50" height="34" rx="12" fill="#121214"/>'
              '<line x1="-8" y1="-12" x2="6" y2="-12" stroke="#121214" stroke-width="5"/>'
              '<path d="M-50,-20 l14,0" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/>'
              '<path d="M14,-22 l14,0" stroke="#fff" stroke-width="4" opacity=".5" stroke-linecap="round"/></g>')
