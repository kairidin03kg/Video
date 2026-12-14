"""Эпизод 3 «Infinite IQ but Raised by Gorillas» — гориллы (риг), джунгли, река, пещера, лагеря.
Стиль IFNation: глянцевые тёмные головы, мягкий свет, перспектива, живые позы."""
import math
import rig
from rig import CHAR, CROWD, H as HG
import scenes4 as S4
import scenes5 as S5
from scenes4 import TOD
from make import W, H, clamp, ease, lerp, rnd, bl, talk_state

NOW = S4.NOW

# ---------------- голова гориллы ----------------
_front = HG.front_hair
def _front2(i, hair, d):
    R = HG.R
    if hair == "gcrest":   # меховой гребень
        pts = []
        for k in range(9):
            a = math.pi * (1.1 + 0.8 * k / 8)
            rr = R + (14 if k % 2 else 4)
            pts.append(f"{math.cos(a)*rr:.1f},{math.sin(a)*rr - 4:.1f}")
        return (f'<polygon points="{" ".join(pts)}" fill="#1a1416"/>'
                f'<path d="M{-R*0.75},{-R*0.62} Q0,{-R*0.95} {R*0.75},{-R*0.62} Q0,{-R*0.8} {-R*0.75},{-R*0.62} Z" fill="#100c0e" opacity=".55"/>')
    if hair == "safari":   # панама исследователя
        return (f'<path d="M{-R*0.82},{-R*0.5} A{R+4} {R+4} 0 0 1 {R*0.82},{-R*0.5} Z" fill="#5f7d3a"/>'
                f'<ellipse cx="0" cy="{-R*0.52}" rx="{R*1.35}" ry="13" fill="#4d6a2e"/>'
                f'<rect x="{-R*0.8}" y="{-R*0.66}" width="{R*1.6}" height="10" fill="#3a2a1a"/>')
    if hair == "safari_w":  # белая шляпа браконьера
        return (f'<path d="M{-R*0.82},{-R*0.5} A{R+4} {R+4} 0 0 1 {R*0.82},{-R*0.5} Z" fill="#f2efe6"/>'
                f'<ellipse cx="0" cy="{-R*0.52}" rx="{R*1.4}" ry="13" fill="#dcd8cc"/>'
                f'<rect x="{-R*0.8}" y="{-R*0.66}" width="{R*1.6}" height="10" fill="#1d1d22"/>')
    return _front(i, hair, d)
HG.front_hair = _front2

FUR = dict(adult="#2c2a31", juv="#34313a", kid="#3a3640")
GDEFS = ('<radialGradient id="gfur" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#58545f"/><stop offset=".5" stop-color="#2a282f"/>'
         '<stop offset="1" stop-color="#161519"/></radialGradient>'
         '<linearGradient id="gsilver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe2e7"/><stop offset="1" stop-color="#8d929b"/></linearGradient>'
         '<radialGradient id="gchest" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#4a4650"/><stop offset="1" stop-color="#2d2b33"/></radialGradient>')

def g_head(emo, talk=0, blink=0, look=None):
    """Голова гориллы в координатах головы R=78: шар + уши + гребень + морда + рот поверх."""
    c2 = dict(top="#2c2a31", hair="gcrest")
    d, hg = rig.face_svg(c2, emo, talk=talk, blink=blink, look=look, collar=False)
    R = HG.R
    ears = (f'<circle cx="{-R*0.98}" cy="0" r="15" fill="#241818"/><circle cx="{-R*0.98}" cy="0" r="8" fill="#3a2424"/>'
            f'<circle cx="{R*0.98}" cy="0" r="15" fill="#241818"/><circle cx="{R*0.98}" cy="0" r="8" fill="#3a2424"/>')
    E = HG.EMO.get(emo, HG.EMO["happy"])
    mk = {1: "talkA", 2: "talkB", 3: "shout", 4: "laugh2"}.get(talk, E["mouth"]) if talk else E["mouth"]
    muzzle = (f'<ellipse cx="3" cy="40" rx="44" ry="30" fill="#5d4c48"/>'
              f'<ellipse cx="-6" cy="30" rx="22" ry="9" fill="#7a6863" opacity=".45"/>'
              f'<path d="M-14,20 Q3,8 20,20 Q14,28 3,26 Q-8,28 -14,20 Z" fill="#3a2a28"/>'
              f'<ellipse cx="-5" cy="21" rx="4.5" ry="3" fill="#120a0a"/><ellipse cx="11" cy="21" rx="4.5" ry="3" fill="#120a0a"/>'
              f'<path d="M-50,-20 Q-28,-38 -4,-24 Q3,-28 10,-24 Q34,-38 56,-20" stroke="#120c0e" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>')
    mouth = f'<g transform="translate(3,8) scale(0.95)">{HG.MOUTH[mk]}</g>'
    return d, ears + hg + muzzle + mouth


def _limb(x0, y0, x1, y1, w0, w1, fill):
    a = math.atan2(y1 - y0, x1 - x0); nx, ny = -math.sin(a), math.cos(a)
    p = [(x0 + nx * w0 / 2, y0 + ny * w0 / 2), (x1 + nx * w1 / 2, y1 + ny * w1 / 2), (x1 - nx * w1 / 2, y1 - ny * w1 / 2), (x0 - nx * w0 / 2, y0 - ny * w0 / 2)]
    return (f'<polygon points="{" ".join(f"{px:.1f},{py:.1f}" for px, py in p)}" fill="{fill}" stroke="{fill}" stroke-width="{w1*0.5:.1f}" stroke-linejoin="round"/>'
            f'<circle cx="{x0:.1f}" cy="{y0:.1f}" r="{w0/2:.1f}" fill="{fill}"/>')


def _hand(x, y, s=1.0, ground=True):
    if ground:
        return (f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{34*s:.1f}" ry="{20*s:.1f}" fill="#1b1a1f"/>'
                + "".join(f'<ellipse cx="{x+dx*s:.1f}" cy="{y-8*s:.1f}" rx="{8*s:.1f}" ry="{6*s:.1f}" fill="#35323a"/>' for dx in (-18, -6, 6, 18)))
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{24*s:.1f}" fill="#1b1a1f"/><ellipse cx="{x-7*s:.1f}" cy="{y-8*s:.1f}" rx="{8*s:.1f}" ry="{5*s:.1f}" fill="#fff" opacity=".12"/>'


def gorilla(c, x, ground, size, emo="happy", act="idle", lt=0.0, i=0, flip=False, look=None, blink=0, baby=False):
    """Горилла в полный рост. size — радиус головы в пикселях (как у людей: 90 ≈ взрослый средний план)."""
    kid = c.get("kid"); silver = c.get("silver")
    bs = 0.62 if kid else (1.08 if silver else 0.95)       # масштаб тела
    hs = 1.15 if kid else 1.3                                 # масштаб головы
    fur = "url(#gfur)"
    t = lt + i * 0.37
    talk = 0; tilt = 0; bob = 0; lean = 0
    pose = "quad"
    hl = hr = None                    # позиции кистей (None → по умолчанию)
    legph = None
    breath = 0.015 * math.sin(NOW[0] * 2.2 + i)
    if act in ("walk", "run", "carry"):
        sp = 6.5 if act == "walk" else 11.0
        ph = t * sp
        bob = (8 if act == "walk" else 16) * abs(math.sin(ph))
        lean = 4 * math.sin(ph) if act == "walk" else 8
        legph = ph
        f = 40 if act == "walk" else 70
        hl = (-150 + f * math.sin(ph), -8 - 30 * max(0, math.sin(ph)))
        hr = (150 + f * math.sin(ph + math.pi), -8 - 30 * max(0, math.sin(ph + math.pi)))
    elif act in ("beat", "roar"):
        pose = "up"
        if act == "beat":
            q = math.sin(t * 16)
            hl = (-48, -262 + (14 if q > 0 else -10)); hr = (48, -262 + (14 if q < 0 else -10))
            talk = 3; bob = 3 * abs(q)
            if emo == "happy": emo = "furious"
        else:
            hl = (-190, -360 - 10 * math.sin(t * 9)); hr = (190, -360 + 10 * math.sin(t * 9))
            talk = 3; bob = 4 * abs(math.sin(t * 9))
    elif act in ("stand", "grunt_up"):
        pose = "up"; hl = (-120, -150); hr = (120, -150)
    elif act == "sit":
        pose = "sit"
    elif act in ("hold", "hug"):
        pose = "sit" if act == "hold" else "up"
        hl = (-40, -175 if act == "hold" else -235); hr = (40, -170 if act == "hold" else -230)
        tilt = 6 * math.sin(t * 1.3)
    elif act == "throw":
        pose = "up"
        q = (t * 1.4) % 1.0
        ang = -150 + 260 * ease(clamp((q - 0.3) / 0.25))
        hr = (60 + 150 * math.cos(math.radians(ang)), -290 + 150 * math.sin(math.radians(ang)))
        hl = (-110, -160)
    elif act == "laugh":
        pose = "sit"; emo = "laughing"; talk = 4 if abs(math.sin(t * 9)) > 0.5 else 0; bob = 10 * abs(math.sin(t * 9))
        hl = (-70, -200 - 12 * abs(math.sin(t * 9))); hr = (70, -200 - 12 * abs(math.sin(t * 9 + 1)))
    elif act == "talk":
        talk = talk_state(lt, 5.5, i)
        hr = (175 + 20 * math.sin(t * 2.6), -60 - 40 * (0.5 + 0.5 * math.sin(t * 2.6)))
    elif act == "point":
        pose = "up"; hr = (235, -300); hl = (-120, -150)
    elif act == "stomp":
        emo = emo if emo != "happy" else "furious"
        q = abs(math.sin(t * 7)); bob = 12 * q
        hl = (-150, -8 - 40 * q); hr = (150, -8 - 40 * (1 - q)); talk = 3
    elif act == "sad":
        tilt = 10; lean = 3
    elif act == "scared":
        pose = "up"; hl = (-60, -280); hr = (60, -280); bob = 2 * math.sin(lt * 25)
    elif act == "sleep":
        pose = "sit"; emo = "sleepy"; tilt = 14
    # --- геометрия по позе ---
    if pose == "quad":
        leg_top = -120; torso_y = 0; head_y = -282; sh_y = -238
    elif pose == "up":
        leg_top = -175; torso_y = -70; head_y = -352; sh_y = -308
    else:  # sit
        leg_top = -60; torso_y = 40; head_y = -242; sh_y = -198
    head_y += 26
    if hl is None: hl = (-150, -8) if pose == "quad" else ((-110, -150) if pose == "up" else (-95, -40))
    if hr is None: hr = (150, -8) if pose == "quad" else ((110, -150) if pose == "up" else (95, -40))
    g = []
    # ноги
    if pose == "sit":
        for sx in (-1, 1):
            g.append(f'<ellipse cx="{sx*58}" cy="-34" rx="66" ry="36" fill="{fur}"/>'
                     f'<ellipse cx="{sx*96}" cy="-12" rx="30" ry="16" fill="#1b1a1f"/>')
    else:
        for k, sx in enumerate((-1, 1)):
            off = 0 if legph is None else 10 * math.sin(legph + k * math.pi)
            lift = 0 if legph is None else 8 * max(0, math.sin(legph + k * math.pi))
            g.append(_limb(sx * 52, leg_top, sx * 58 + off, -14 - lift, 60, 48, fur))
            g.append(f'<ellipse cx="{sx*62+off:.1f}" cy="{-8-lift:.1f}" rx="38" ry="15" fill="#1b1a1f"/>')
    # руки сзади (плечо → кисть), рисуем до торса чтобы плечи прикрывали
    arms = []
    for sx, hp in ((-1, hl), (1, hr)):
        sxp, syp = sx * 108, sh_y + 10
        arms.append(_limb(sxp, syp, hp[0], hp[1], 64, 46, fur))
        arms.append(_hand(hp[0], hp[1], 1.0, ground=(hp[1] > -30)))
    front_arms = act in ("beat", "hold", "hug", "laugh", "scared") or (pose == "up" and act != "roar")
    if not front_arms: g.extend(arms)
    # торс
    ty = torso_y
    g.append(f'<path d="M-112,{-250+ty} Q-140,{-150+ty} -88,{-78+ty} Q0,{-46+ty} 88,{-78+ty} Q140,{-150+ty} 112,{-250+ty} Q0,{-305+ty} -112,{-250+ty} Z" fill="{fur}"/>')
    g.append(f'<ellipse cx="0" cy="{-168+ty}" rx="66" ry="54" fill="url(#gchest)"/>'
             f'<path d="M-46,{-196+ty} Q-20,{-178+ty} 0,{-188+ty} Q20,{-178+ty} 46,{-196+ty}" stroke="#1e1c22" stroke-width="4" fill="none" opacity=".7"/>')
    if silver:
        g.append(f'<path d="M-112,{-250+ty} Q0,{-312+ty} 112,{-250+ty} Q100,{-232+ty} 80,{-238+ty} Q0,{-270+ty} -80,{-238+ty} Q-100,{-232+ty} -112,{-250+ty} Z" fill="url(#gsilver)" opacity=".9"/>')
    g.append(f'<ellipse cx="-62" cy="{-236+ty}" rx="38" ry="14" fill="#fff" opacity=".08" transform="rotate(-20 -62 {-236+ty})"/>')
    if front_arms: g.extend(arms)
    if baby:
        dz, gz = rig.head_only(CHAR["zero"], 0, -190 + ty + (40 if pose == "sit" else 0), 26, emo="happy", blink=bl(NOW[0], 5), collar=False)
        g.append(gz)
    # голова
    d, hg = g_head(emo, talk=talk, blink=blink, look=look)
    hk = 46 / HG.R * hs / bs
    g.append(f'<g transform="translate(0,{head_y:.1f}) rotate({tilt:.2f}) scale({hk:.4f})">{hg}</g>')
    k = size / 46 * bs
    flipT = " scale(-1,1)" if flip else ""
    sh = f'<ellipse cx="{x:.1f}" cy="{ground:.1f}" rx="{190*k:.1f}" ry="{26*k:.1f}" fill="#000" opacity=".2"/>'
    body = (f'<g transform="translate({x:.1f},{ground - bob*k:.1f}) rotate({lean:.2f}){flipT} scale({k:.4f})">'
            f'<g transform="translate(0,0) scale({1+breath*0.5:.4f},{1+breath:.4f})">{"".join(g)}</g></g>')
    return d, sh + body


# ---------------- персонажи ----------------
CHAR.update({
    "koko":   dict(gorilla=True),
    "titan":  dict(gorilla=True, silver=True),
    "brutus": dict(gorilla=True),
    "bibi":   dict(gorilla=True, kid=True),
    "gkid":   dict(gorilla=True, kid=True),
    "amara":  dict(top="#8a7a52", pants="#4a4234", hair="safari"),
    "vance2": dict(top="#3c3a2e", pants="#2a2a26", hair="safari_w", build="wide"),
    "poach":  dict(top="#4d5a3a", pants="#2e3326", hair="beanie_green"),
    "poach2": dict(top="#3f4a32", pants="#2a2e24", hair="cap_back", build="wide"),
    "ranger": dict(top="#5a6b3a", pants="#3a4030", outfit="uniform", badge=True, hair="cap_navy"),
    "zbaby":  dict(top="#6b2fd6", pants="#2a2c3d", hair="curl", star=True, kid=True),
})
TROOP = ["koko", "brutus", "gkid", "titan"]


def draw_chars6(chars, lt, dur):
    defs, out = "", ""
    for i, ch in enumerate(sorted(chars, key=lambda c: c.get("y", 1000))):
        c = CHAR[ch["c"]] if isinstance(ch["c"], str) else ch["c"]
        act = ch.get("act", "idle")
        x = ch.get("x", 960)
        if "x1" in ch:
            q = clamp((lt - ch.get("t0", 0)) / max(0.1, ch.get("tw", dur)))
            x = lerp(x, ch["x1"], q if act in ("walk", "run", "carry") else ease(q))
            if q >= 1 and act in ("walk", "run", "carry"): act = ch.get("then", "idle")
        if c.get("gorilla"):
            d, g = gorilla(c, x, ch.get("y", 1000), ch.get("s", 90), emo=ch.get("emo", "happy"), act=act, lt=lt, i=i,
                           flip=ch.get("flip", False), look=ch.get("look"), blink=bl(NOW[0], i * 17 + int(x) % 5), baby=ch.get("baby", False))
            defs += d; out += g; continue
        kw = dict(emo=ch.get("emo", "happy"), blink=bl(NOW[0], i * 13 + int(x) % 7), look=ch.get("look", (0, 2)))
        kw.update(S4.act_kw(act, lt, i))
        for key in ("emo", "propR", "propL", "head_extra", "flip", "overrides"):
            if key in ch: kw[key] = ch[key]
        d, g = rig.figure(c, x, ch.get("y", 1000), ch.get("s", 90), **kw)
        defs += d; out += g
    return defs, out
S4.draw_chars = draw_chars6
S5.draw_chars = draw_chars6


def troop(lt, n, y0, y1, seed, emos=("happy", "kind"), xs=(80, 1840), s0=30, s1=46, act=None, dx=0.0):
    r = rnd(seed); items = []
    for i in range(n):
        x = r.uniform(*xs) + dx * lt * r.uniform(0.7, 1.2); y = r.uniform(y0, y1)
        kind = ["koko", "brutus", "gkid", "koko", "gkid"][r.randrange(5)]
        items.append(dict(c=kind, x=x, y=y, s=lerp(s0, s1, (y - y0) / max(1, y1 - y0)), emo=emos[r.randrange(len(emos))],
                          act=(act(i) if callable(act) else (act or ["idle", "sit", "idle"][r.randrange(3)])), flip=r.random() < 0.5))
    return draw_chars6(items, lt + seed, 10)


def groups6(lt, p, defs, out):
    for z in p.get("troop", []) or []:
        d, g = troop(lt, **z); defs += d; out.append(g)
    for z in p.get("people", []) or []:
        d, g = S5.people(lt, **z); defs += d; out.append(g)
    d, g = draw_chars6(p.get("chars", []), lt, p.get("_dur", 3)); defs += d; out.append(g)
    return defs


# ---------------- окружение ----------------
JT = {  # палитры джунглей
    "day":   dict(sky=("#8fc8e8", "#d8f0e0"), far="#7fb08a", mid="#3f7d48", near="#24552c", ground=("#6a5a36", "#4f4428"), light="#fff6c8", tint=None),
    "dawn":  dict(sky=("#a8b8e0", "#f8dcc0"), far="#8fae96", mid="#4a7a52", near="#2a5432", ground=("#6e5a3e", "#54462e"), light="#ffe2c0", tint=None),
    "sunset": dict(sky=("#e8905f", "#f8d29a"), far="#8a8a5e", mid="#4e6a3a", near="#2e4a26", ground=("#6a5232", "#4e3e26"), light="#ffd29a", tint=("#ff8a40", .10)),
    "night": dict(sky=("#0b1430", "#1f2d55"), far="#1f3346", mid="#16283a", near="#0e1c28", ground=("#2a2a34", "#1e1e28"), light="#a8c0ff", tint=("#203070", .22)),
    "rain":  dict(sky=("#6a7c78", "#a8b8b0"), far="#5c7a66", mid="#34583c", near="#1f3c26", ground=("#4e4632", "#3a3426"), light="#d0e0d8", tint=("#30483e", .15)),
}

def leaf_cluster(x, y, s, col, r, n=7):
    out = []
    for k in range(n):
        a = r.uniform(0, 6.28); d = r.uniform(0.2, 1.0)
        out.append(f'<ellipse cx="{x+math.cos(a)*130*s*d:.0f}" cy="{y+math.sin(a)*70*s*d:.0f}" rx="{r.uniform(70,120)*s:.0f}" ry="{r.uniform(45,75)*s:.0f}" fill="{col}"/>')
    return "".join(out)

def fern(x, y, s, col, flip=1, sway=0.0):
    out = [f'<g transform="translate({x},{y}) scale({flip*s:.2f},{s:.2f}) rotate({sway:.1f})">']
    for k in range(7):
        a = -150 + k * 18
        out.append(f'<path d="M0,0 Q{math.cos(math.radians(a))*140:.0f},{math.sin(math.radians(a))*140 - 40:.0f} {math.cos(math.radians(a))*260:.0f},{math.sin(math.radians(a))*200:.0f} '
                   f'Q{math.cos(math.radians(a))*120:.0f},{math.sin(math.radians(a))*90:.0f} 0,0 Z" fill="{col}"/>')
    out.append('</g>')
    return "".join(out)

def vine(x, y0, L, t, ph, col="#2e5a2a"):
    sw = 18 * math.sin(t * 0.9 + ph)
    leaves = "".join(f'<ellipse cx="{x + sw*(k/6):.0f}" cy="{y0 + L*k/6:.0f}" rx="12" ry="7" fill="#3f7d3a" transform="rotate({30*(1 if k%2 else -1)} {x + sw*(k/6):.0f} {y0 + L*k/6:.0f})"/>' for k in range(1, 7))
    return f'<path d="M{x},{y0} Q{x+sw*0.5:.0f},{y0+L*0.5:.0f} {x+sw:.0f},{y0+L:.0f}" stroke="{col}" stroke-width="6" fill="none"/>' + leaves

def hollow_log(x, y, s=1.0, hit=0.0):
    rings = f'<ellipse cx="{x+150*s:.0f}" cy="{y-35*s:.0f}" rx="{30*s:.0f}" ry="{38*s:.0f}" fill="#2a1a0e"/>'
    wave = "".join(f'<circle cx="{x+60*s:.0f}" cy="{y-60*s:.0f}" r="{(60+90*k)*s*hit:.0f}" fill="none" stroke="#fff" stroke-width="4" opacity="{(0.6-0.18*k)*(1-hit*0.6):.2f}"/>' for k in range(3)) if hit > 0 else ""
    return (f'<rect x="{x-150*s:.0f}" y="{y-75*s:.0f}" width="{300*s:.0f}" height="{78*s:.0f}" rx="{38*s:.0f}" fill="#6a4628"/>'
            f'<rect x="{x-150*s:.0f}" y="{y-75*s:.0f}" width="{300*s:.0f}" height="{22*s:.0f}" rx="{11*s:.0f}" fill="#8a5e36" opacity=".6"/>' + rings + wave)

def fig_tree(x, y, s=1.0, fruit=True, r=None):
    r = r or rnd(int(x))
    out = [f'<path d="M{x-40*s},{y} Q{x-20*s},{y-300*s} {x-60*s},{y-520*s} L{x+60*s},{y-520*s} Q{x+20*s},{y-300*s} {x+40*s},{y} Z" fill="#5a3e26"/>',
           leaf_cluster(x, y - 560 * s, 2.0 * s, "#2f6a34", r, 9)]
    if fruit:
        out.append("".join(f'<circle cx="{x + r.uniform(-220,220)*s:.0f}" cy="{y - r.uniform(480,640)*s:.0f}" r="{12*s:.0f}" fill="#8a3a6a"/>' for _ in range(16)))
    return "".join(out)

def nest(x, y, s=1.0):
    return f'<ellipse cx="{x}" cy="{y}" rx="{110*s:.0f}" ry="{34*s:.0f}" fill="#5a4a26"/><ellipse cx="{x}" cy="{y-8*s:.0f}" rx="{90*s:.0f}" ry="{20*s:.0f}" fill="#3f5a2a"/>'

def pulley(x, y, t, q):
    by = y + 520 - 480 * q
    return (f'<circle cx="{x}" cy="{y}" r="22" fill="#6a4628" stroke="#3a2614" stroke-width="5"/>'
            f'<line x1="{x-18}" y1="{y}" x2="{x-18}" y2="{by:.0f}" stroke="#4a6a2a" stroke-width="5"/><line x1="{x+18}" y1="{y}" x2="{x+18}" y2="{y+560}" stroke="#4a6a2a" stroke-width="5"/>'
            f'<path d="M{x-70},{by:.0f} L{x+34},{by:.0f} L{x+20},{by+60:.0f} L{x-56},{by+60:.0f} Z" fill="#a07a3a"/>'
            + "".join(f'<path d="M{x-50+k*18},{by-4:.0f} q10,-26 22,-6" stroke="#f2cf3a" stroke-width="10" fill="none" stroke-linecap="round"/>' for k in range(4)))

def drone(x, y, t, s=1.0):
    a = t * 60
    return (f'<g transform="translate({x:.0f},{y:.0f}) scale({s})"><rect x="-40" y="-10" width="80" height="20" rx="8" fill="#2a2d36"/>'
            f'<line x1="-60" y1="-14" x2="60" y2="-14" stroke="#2a2d36" stroke-width="5"/>'
            + "".join(f'<ellipse cx="{sx}" cy="-18" rx="{26*abs(math.cos(a+sx)):.0f}" ry="4" fill="#9aa3b0" opacity=".7"/>' for sx in (-60, 60))
            + '<circle cx="0" cy="12" r="7" fill="#e23a3a"/></g>')

def rain(t, op=0.5, n=90):
    r = rnd(int(t * 20))
    return "".join(f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x-14:.0f}" y2="{y+46:.0f}" stroke="#d8e6ee" stroke-width="2.2" opacity="{op}"/>'
                   for x, y in [(r.uniform(-100, 2020), r.uniform(-50, 1080)) for _ in range(n)])

def fireflies(t, n=18):
    r = rnd(7)
    return "".join(f'<circle cx="{r.uniform(0,1920) + 30*math.sin(t*0.7+k):.0f}" cy="{r.uniform(300,900) + 20*math.cos(t*0.9+k):.0f}" r="4" fill="#fff6a0" opacity="{0.4+0.5*abs(math.sin(t*2+k)):.2f}" filter="url(#soft)"/>' for k in range(n))


def jungle6(lt, dur, p):
    t = NOW[0]; P = JT[p.get("tod", "day")]
    w = [f'<linearGradient id="jsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{P["sky"][0]}"/><stop offset="1" stop-color="{P["sky"][1]}"/></linearGradient>']
    defs = w[0]; w = [f'<rect x="-600" y="-600" width="3120" height="2280" fill="url(#jsky)"/>']
    if p.get("tod") == "night":
        w.append('<circle cx="1500" cy="180" r="70" fill="#f4f0dc"/><circle cx="1500" cy="180" r="160" fill="#f4f0dc" opacity=".12" filter="url(#blur20)"/>')
    r = rnd(p.get("seed", 21))
    # дальний ярус
    for i in range(12):
        x = r.uniform(-300, 2220)
        w.append(leaf_cluster(x, r.uniform(260, 420), 1.3, P["far"], r, 5))
    w.append(f'<rect x="-600" y="420" width="3120" height="500" fill="{P["far"]}"/>')
    # средний ярус: стволы и кроны
    for i in range(9):
        x = r.uniform(-200, 2120); s = r.uniform(0.8, 1.2)
        w.append(f'<rect x="{x-22*s:.0f}" y="{300:.0f}" width="{44*s:.0f}" height="600" fill="#4a3420"/>' + leaf_cluster(x, 300, 1.4 * s, P["mid"], r, 6))
    # лучи
    if p.get("tod") in ("day", "dawn", "sunset"):
        for i in range(5):
            x = 150 + i * 380 + 40 * math.sin(t * 0.2 + i)
            w.append(f'<polygon points="{x},-200 {x+90},-200 {x+330},950 {x+170},950" fill="{P["light"]}" opacity=".08"/>')
    # земля
    gy = p.get("ground", 860)
    w.append(f'<path d="M-600,{gy} Q960,{gy-50} 2520,{gy} L2520,1680 L-600,1680 Z" fill="{P["ground"][0]}"/>'
             f'<path d="M-600,{gy+90} Q960,{gy+40} 2520,{gy+90} L2520,1680 L-600,1680 Z" fill="{P["ground"][1]}" opacity=".7"/>')
    if p.get("figs"): w.append(fig_tree(p.get("figs_x", 1500), gy + 10, 1.0))
    if p.get("nests"):
        for k, (nx, ny) in enumerate([(300, gy + 40), (760, gy + 10), (1200, gy + 30), (1650, gy + 50)]):
            w.append(nest(nx, ny, 1.0))
    if p.get("eyes"):
        ex, ey = p["eyes"]; op = 0.0 if (t * 0.7) % 1 > 0.93 else 1.0
        w.append(f'<ellipse cx="{ex}" cy="{ey}" rx="150" ry="90" fill="#0c1a14" opacity=".8"/>'
                 + "".join(f'<ellipse cx="{ex+dx}" cy="{ey}" rx="16" ry="{9*op:.0f}" fill="#ffd23a"/><ellipse cx="{ex+dx}" cy="{ey}" rx="40" ry="26" fill="#ffd23a" opacity="{.18*op:.2f}" filter="url(#soft)"/>' for dx in (-34, 34)))
    if p.get("stream"):
        sy = p.get("stream_y", gy + 70)
        w.append(f'<path d="M-600,{sy} Q400,{sy-30} 960,{sy+10} Q1500,{sy+40} 2520,{sy} L2520,{sy+110} Q1500,{sy+150} 960,{sy+120} Q400,{sy+80} -600,{sy+110} Z" fill="#5fa8c8"/>')
        w.append("".join(f'<path d="M{x+30*math.sin(t*1.5+x):.0f},{sy+50+10*math.sin(x):.0f} q40,-8 80,0" stroke="#d8f0f8" stroke-width="4" fill="none" opacity=".6"/>' for x in range(-100, 2000, 220)))
        if p.get("bridge"):
            w.append(f'<g>' + "".join(f'<rect x="{700}" y="{sy+10+k*30}" width="520" height="26" rx="12" fill="#7a5432"/>' for k in range(3)) + '</g>')
    if p.get("pulley") is not None:
        w.append(pulley(p.get("pulley_x", 1450), 80, t, ease(clamp(lt / max(0.5, dur * 0.8))) if p["pulley"] == "anim" else p["pulley"]))
    if p.get("flood"):
        fl = p["flood"] if isinstance(p["flood"], (int, float)) else ease(clamp(lt / dur))
        wl = 1080 - 330 * fl
        w.append(f'<path d="M-600,{wl:.0f} Q960,{wl-20:.0f} 2520,{wl:.0f} L2520,1680 L-600,1680 Z" fill="#7a6a48" opacity=".92"/>'
                 + "".join(f'<path d="M{x+40*math.sin(t*2+x):.0f},{wl+20:.0f} q50,-10 100,0" stroke="#c8b890" stroke-width="5" fill="none"/>' for x in range(-100, 2000, 200)))
    if p.get("fall") is not None:     # падающее сухое дерево
        q = ease(clamp((lt - p["fall"]) / 0.7)) if isinstance(p["fall"], (int, float)) else 0
        ang = -4 - 82 * q
        w.append(f'<g transform="rotate({ang:.1f} {p.get("fall_x", 1500)} {gy+30})"><rect x="{p.get("fall_x",1500)-26}" y="{gy-640}" width="52" height="670" fill="#7a6a5a"/>'
                 + "".join(f'<line x1="{p.get("fall_x",1500)}" y1="{gy-600+k*120}" x2="{p.get("fall_x",1500)+(60 if k%2 else -60)}" y2="{gy-660+k*120}" stroke="#7a6a5a" stroke-width="12"/>' for k in range(4)) + '</g>')
    if p.get("log") is not None:
        hit = 0.0
        if p.get("drum"):
            hit = (lt * 3.2) % 1.0
        w.append(hollow_log(p.get("log_x", 1300), gy + 120, 1.0, hit))
    for k in range(5):
        w.append(vine(160 + k * 420, -40, 280 + 60 * (k % 3), t, k))
    if p.get("drone"):
        x0, x1 = p["drone"]
        w.append(drone(lerp(x0, x1, lt / max(0.1, dur)), 220 + 20 * math.sin(t * 2), t))
    d2 = groups6(lt, p, "", w)
    # передний план: папоротники
    sw = 3 * math.sin(t * 0.8)
    w.append(fern(-60, 1100, 1.3, P["near"], 1, sw) + fern(1980, 1100, 1.3, P["near"], -1, -sw))
    if p.get("tod") == "night": w.append(fireflies(t))
    if p.get("rain") or p.get("tod") == "rain": w.append(rain(t, 0.45))
    if P["tint"]: w.append(f'<rect x="-600" y="-600" width="3120" height="2280" fill="{P["tint"][0]}" opacity="{P["tint"][1]}"/>')
    return defs + d2, "".join(w)


def river6(lt, dur, p):
    """Широкая река: дальний берег, камни, «блинчики» по воде."""
    t = NOW[0]; P = JT[p.get("tod", "day")]
    w = [f'<rect x="-600" y="-600" width="3120" height="2280" fill="{P["sky"][1]}"/>']
    r = rnd(33)
    for i in range(14):
        w.append(leaf_cluster(r.uniform(-300, 2220), r.uniform(330, 470), 1.4, P["mid"], r, 6))
    w.append(f'<rect x="-600" y="470" width="3120" height="120" fill="{P["mid"]}"/>')
    w.append('<path d="M-600,560 Q960,540 2520,560 L2520,820 Q960,800 -600,830 Z" fill="#4f9ac0"/>')
    w.append("".join(f'<path d="M{(x + t*40) % 2600 - 300:.0f},{600+((x*7)%200):.0f} q40,-8 80,0" stroke="#d8f0f8" stroke-width="4" fill="none" opacity=".55"/>' for x in range(0, 2600, 130)))
    w.append(f'<path d="M-600,800 Q960,780 2520,810 L2520,1680 L-600,1680 Z" fill="{P["ground"][0]}"/>')
    for k in range(6):
        w.append(f'<ellipse cx="{150+k*330}" cy="{830+(k%2)*20}" rx="60" ry="22" fill="#8a8a86"/>')
    if p.get("skip"):          # (n_прыжков, t0, успешно?)
        n, t0, ok = p["skip"]
        q = clamp((lt - t0) / 1.8)
        xs, ys = 700, 790
        pts = []
        for j in range(n + 1):
            pts.append((lerp(xs, 1800, (j / n) ** 0.85), lerp(ys, 600, j / n)))
        seg = q * n; jj = min(n - 1, int(seg)); f = seg - jj
        if ok or q < 1:
            (ax, ay), (bx, by) = pts[jj], pts[jj + 1]
            hgt = 60 * (1 - jj / n)
            sx = lerp(ax, bx, f); sy = lerp(ay, by, f) - hgt * math.sin(math.pi * f)
            if not ok and seg > 1.2:      # тонет
                sy = pts[1][1] + 40 * (seg - 1.2)
            w.append(f'<ellipse cx="{sx:.0f}" cy="{sy:.0f}" rx="12" ry="6" fill="#5a5a56"/>')
        for j in range(1, (min(n, int(seg) + 1) if ok else 2)):
            age = seg - j
            if age > 0:
                w.append(f'<ellipse cx="{pts[j][0]:.0f}" cy="{pts[j][1]:.0f}" rx="{20+40*age:.0f}" ry="{6+12*age:.0f}" fill="none" stroke="#fff" stroke-width="3" opacity="{max(0,0.8-0.35*age):.2f}"/>')
    d2 = groups6(lt, p, "", w)
    return d2, "".join(w)


def hillcave(lt, dur, p):
    t = NOW[0]; P = JT[p.get("tod", "rain")]
    w = [f'<rect x="-600" y="-600" width="3120" height="2280" fill="{P["sky"][0]}"/>']
    r = rnd(44)
    for i in range(10): w.append(leaf_cluster(r.uniform(700, 2300), r.uniform(560, 700), 1.2, P["far"], r, 5))
    fl = p.get("flood", 0.0)
    if fl == "anim": fl = ease(clamp(lt / dur))
    wl = 900 - 260 * fl
    w.append(f'<rect x="600" y="{wl:.0f}" width="2000" height="900" fill="#7a6a48"/>'
             + "".join(f'<path d="M{x+40*math.sin(t*2+x):.0f},{wl+18:.0f} q50,-10 100,0" stroke="#c8b890" stroke-width="5" fill="none"/>' for x in range(620, 2000, 180)))
    w.append('<path d="M-600,1680 L-600,420 Q100,260 700,520 Q900,700 1000,1680 Z" fill="#5c5446"/>')
    w.append('<path d="M-60,700 Q120,440 330,700 Z" fill="#1a1612"/>')
    w.append(f'<circle cx="140" cy="660" r="{200+10*math.sin(t*9):.0f}" fill="#ff9a3a" opacity="{0.0 if not p.get("fire") else 0.18}" filter="url(#blur20)"/>')
    d2 = groups6(lt, p, "", w)
    if P is JT["rain"] or p.get("rain"): w.append(rain(t, 0.4))
    return d2, "".join(w)


def camp(lt, dur, p):
    t = NOW[0]; night = p.get("tod") == "night"
    sub = dict(p); sub["chars"] = []; sub["troop"] = []; sub["people"] = []
    d0, bg = jungle6(lt, dur, dict(tod=p.get("tod", "day"), seed=5))
    w = [bg]
    # палатка
    w.append('<path d="M1180,920 L1450,560 L1720,920 Z" fill="#5f7d3a"/><path d="M1450,560 L1520,920 L1380,920 Z" fill="#2f3e1e"/>')
    # стол, блокнот, рация, фонарь
    w.append('<rect x="520" y="800" width="380" height="24" rx="6" fill="#7a5432"/><rect x="545" y="824" width="18" height="120" fill="#5a3e26"/><rect x="860" y="824" width="18" height="120" fill="#5a3e26"/>'
             '<rect x="580" y="770" width="110" height="34" rx="4" fill="#efe6cf" transform="rotate(-6 635 787)"/>'
             '<rect x="760" y="730" width="54" height="74" rx="8" fill="#2a2d36"/><line x1="800" y1="732" x2="806" y2="680" stroke="#2a2d36" stroke-width="5"/>')
    lamp = 0.85 + 0.15 * math.sin(t * 11) * math.sin(t * 5)
    w.append(f'<circle cx="720" cy="760" r="14" fill="#ffd27a"/>' + (f'<circle cx="720" cy="760" r="{320*lamp:.0f}" fill="#ffb84a" opacity=".2" filter="url(#blur20)"/>' if night else ""))
    # фотоловушка на дереве
    w.append('<rect x="250" y="600" width="44" height="54" rx="6" fill="#3a4a2a"/><circle cx="272" cy="626" r="10" fill="#111"/><circle cx="272" cy="626" r="4" fill="#e23a3a" opacity=".8"/>')
    d2 = groups6(lt, p, "", w)
    return d0 + d2, "".join(w)


def truck(x, y, s=1.0, col="#3e4a32", flip=False):
    f = -1 if flip else 1
    return (f'<g transform="translate({x},{y}) scale({f*s},{s})"><rect x="-200" y="-150" width="270" height="120" rx="10" fill="{col}"/>'
            f'<path d="M70,-110 L150,-110 L190,-60 L190,-30 L70,-30 Z" fill="{col}"/><path d="M90,-100 L140,-100 L170,-64 L90,-64 Z" fill="#9fc0d0"/>'
            f'<circle cx="-130" cy="-20" r="34" fill="#1a1a1e"/><circle cx="130" cy="-20" r="34" fill="#1a1a1e"/>'
            f'<circle cx="-130" cy="-20" r="14" fill="#6a6a70"/><circle cx="130" cy="-20" r="14" fill="#6a6a70"/></g>')

def cage(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})"><rect x="-150" y="-260" width="300" height="260" fill="none" stroke="#6a6e76" stroke-width="10"/>'
            + "".join(f'<line x1="{-150+k*37.5}" y1="-260" x2="{-150+k*37.5}" y2="0" stroke="#7a7e86" stroke-width="7"/>' for k in range(9)) + '</g>')

def heli(x, y, t, s=1.0):
    a = t * 50
    return (f'<g transform="translate({x:.0f},{y:.0f}) scale({s})"><ellipse cx="0" cy="0" rx="150" ry="70" fill="#2b3340"/>'
            f'<path d="M100,-20 L330,-30 L340,10 L110,20 Z" fill="#2b3340"/><path d="M60,-40 Q110,-10 60,20 L20,20 L20,-40 Z" fill="#9fc0d0"/>'
            f'<rect x="-90" y="66" width="200" height="10" rx="5" fill="#1a1e26"/><line x1="-40" y1="70" x2="-50" y2="50" stroke="#1a1e26" stroke-width="7"/><line x1="60" y1="70" x2="50" y2="50" stroke="#1a1e26" stroke-width="7"/>'
            f'<rect x="-6" y="-90" width="12" height="24" fill="#1a1e26"/>'
            f'<ellipse cx="0" cy="-92" rx="{280*abs(math.cos(a)):.0f}" ry="8" fill="#9aa3b0" opacity=".55"/><ellipse cx="0" cy="-92" rx="{280*abs(math.sin(a)):.0f}" ry="8" fill="#9aa3b0" opacity=".35"/></g>')

def net(x, y, w_, h_):
    out = [f'<g opacity=".9">']
    for k in range(9):
        out.append(f'<line x1="{x+w_*k/8:.0f}" y1="{y:.0f}" x2="{x+w_*k/8+30:.0f}" y2="{y+h_:.0f}" stroke="#c8ccd2" stroke-width="4"/>')
        out.append(f'<line x1="{x:.0f}" y1="{y+h_*k/8:.0f}" x2="{x+w_:.0f}" y2="{y+h_*k/8+20:.0f}" stroke="#c8ccd2" stroke-width="4"/>')
    out.append('</g>')
    return "".join(out)


def poachers(lt, dur, p):
    t = NOW[0]
    d0, bg = jungle6(lt, dur, dict(tod=p.get("tod", "dawn"), seed=9, ground=820))
    w = [bg, '<path d="M-600,880 Q960,840 2520,880 L2520,1000 Q960,960 -600,1000 Z" fill="#8a7448" opacity=".85"/>']
    if p.get("trucks", True):
        w.append(truck(300, 960, 1.0) + truck(1620, 950, 0.9, flip=True))
    if p.get("cage"): w.append(cage(p.get("cage_x", 980), 960, 0.9))
    if p.get("tent"): w.append('<path d="M1100,900 L1300,640 L1500,900 Z" fill="#4a4a3a"/>')
    if p.get("heli") is not None:
        hq = p["heli"]
        hy = lerp(-200, 700, ease(clamp((lt - hq) / 2.5))) if isinstance(hq, (int, float)) else 700
        w.append(heli(p.get("heli_x", 1300), hy, t, 1.0))
    if p.get("fallen"):
        w.append('<g transform="rotate(-4 960 900)"><rect x="-200" y="880" width="2300" height="60" rx="28" fill="#7a6a5a"/></g>')
    d2 = groups6(lt, p, "", w)
    if p.get("net"):
        nx, ny, nw, nh = p["net"]; w.append(net(nx, ny, nw, nh))
    if p.get("bees"):
        r = rnd(int(t * 8))
        bx, by = p["bees"]
        w.append("".join(f'<circle cx="{bx + r.uniform(-140,140):.0f}" cy="{by + r.uniform(-120,80):.0f}" r="5" fill="#f2c12a" stroke="#1a1a1a" stroke-width="2"/>' for _ in range(40)))
    return d0 + d2, "".join(w)


def dirtmap(lt, dur, p):
    """Карта на земле, нарисованная палкой (вид сверху), рисуется по ходу шота."""
    t = NOW[0]
    q = ease(clamp(lt / max(0.5, dur * 0.75)))
    w = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#7a6040"/>']
    r = rnd(3)
    w.append("".join(f'<circle cx="{r.uniform(0,1920):.0f}" cy="{r.uniform(0,1080):.0f}" r="{r.uniform(3,9):.0f}" fill="#5e4a30" opacity=".6"/>' for _ in range(120)))
    L = 3000
    w.append(f'<path d="M-50,420 C300,380 520,620 900,560 S1500,380 1980,470" stroke="#3a2c1c" stroke-width="16" fill="none" stroke-dasharray="{L}" stroke-dashoffset="{L*(1-q):.0f}" stroke-linecap="round"/>')
    for k, (x, y) in enumerate([(300, 250), (520, 800), (1180, 260), (1500, 760), (820, 860), (1700, 240)]):
        if q > k / 7:
            w.append(f'<circle cx="{x}" cy="{y}" r="44" fill="none" stroke="#3a2c1c" stroke-width="9"/><circle cx="{x}" cy="{y}" r="8" fill="#3a2c1c"/>')
    if q > 0.75:
        w.append('<path d="M1580,540 l60,60 M1640,540 l-60,60" stroke="#8a2a1a" stroke-width="12" stroke-linecap="round"/>')
    if p.get("route"):
        w.append(f'<path d="M260,900 Q600,700 980,700 T1560,300" stroke="#e8d8a8" stroke-width="10" fill="none" stroke-dasharray="26 18" opacity="{q:.2f}"/>')
    w.append(f'<line x1="{1700-40*math.sin(t*3):.0f}" y1="{1000:.0f}" x2="{1500+60*q:.0f}" y2="{760:.0f}" stroke="#5a3e22" stroke-width="18" stroke-linecap="round"/>')
    return "", "".join(w)


def notebook(lt, dur, p):
    w = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#2a2418"/>',
         '<g transform="translate(960,560) rotate(-3)"><rect x="-640" y="-420" width="1280" height="860" rx="16" fill="#efe6cf"/>'
         + "".join(f'<line x1="-600" y1="{-300+k*70}" x2="600" y2="{-300+k*70}" stroke="#c9bfa4" stroke-width="3"/>' for k in range(11)) +
         '<line x1="-480" y1="-420" x2="-480" y2="440" stroke="#d88a8a" stroke-width="3"/>']
    if p.get("photo", True):
        d, hg = g_head("angry", look=(0, 2))
        w.append(f'<g transform="translate(-180,-60) rotate(4)"><rect x="-200" y="-230" width="400" height="430" fill="#fbfaf6" stroke="#ccc" stroke-width="2"/>'
                 f'<rect x="-175" y="-205" width="350" height="320" fill="#4f6a3a"/><g transform="translate(0,-40) scale(1.6)">{hg}</g></g>')
    q = clamp(lt / max(0.5, dur * 0.6))
    lines = p.get("lines", ["Silverback.", "Worth $2,000,000.", "Collect on the 14th."])
    n = int(sum(len(s) for s in lines) * q)
    y = -230
    for s in lines:
        shown = s[:max(0, n)]; n -= len(s)
        w.append(f'<text x="120" y="{y}" font-family="Caveat Brush" font-size="78" fill="#c0262b">{shown}</text>'); y += 120
    w.append('</g>')
    return "", "".join(w)


def phone_city(lt, dur, p):
    t = NOW[0]
    w = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#121a14"/>',
         '<g transform="translate(960,560) rotate(-4)"><rect x="-260" y="-470" width="520" height="940" rx="60" fill="#14161c"/>'
         '<rect x="-235" y="-430" width="470" height="860" rx="30" fill="#0d1430"/>']
    r = rnd(4)
    for k in range(26):
        x = -220 + k * 17; h = r.uniform(120, 420)
        w.append(f'<rect x="{x}" y="{360-h:.0f}" width="16" height="{h:.0f}" fill="#1c2650"/>')
        w.append("".join(f'<rect x="{x+4}" y="{360-h+12+j*22:.0f}" width="7" height="9" fill="#ffd27a" opacity="{0.5+0.5*abs(math.sin(t*2+k+j))*r.random():.2f}"/>' for j in range(int(h // 26))))
    w.append('</g>')
    d2 = groups6(lt, p, "", w)
    return d2, "".join(w)


def closeup6(lt, dur, p):
    """Крупный план: для горилл — свои размеры (голова ниже, тело шире)."""
    chars = []
    for ch in p.get("chars", []):
        ch = dict(ch); c = CHAR.get(ch["c"], {}) if isinstance(ch["c"], str) else ch["c"]
        if c.get("gorilla"):
            act = ch.get("act", "idle")
            up = act in ("beat", "roar", "stand", "grunt_up", "hug", "throw", "point", "scared")
            sit = act in ("sit", "hold", "laugh", "sleep")
            dy = -170 if up else (-470 if sit else -330)          # голова в верхней трети кадра
            ch.setdefault("s", 95 if c.get("kid") else 82); ch.setdefault("y", (1240 if c.get("kid") else 1330) + dy)
        chars.append(ch)
    return S5.closeup2(lt, dur, dict(p, chars=chars))
S4.SCENES["close"] = closeup6

S6_SCENES = dict(jungle=jungle6, river=river6, hill=hillcave, camp=camp, poachers=poachers, dirtmap=dirtmap, notebook=notebook, phone=phone_city)
S4.SCENES.update(S6_SCENES)
S5.S5_SCENES.update(S6_SCENES)
