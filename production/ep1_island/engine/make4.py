"""Эпизод 1 — ПОЛНОЕ видео (v4, 10:16) под озвучку пользователя (vo13).
0–53.3 с: первая минута v2/v3 (переснятые тайминги, без жёлтой вспышки, реалистичный остров сверху,
карточка «IQ: ∞»). 53.3 с–конец: раскадровка по сценарию, ~2.5 с на план, прямые склейки (как IFNation)."""
import json, math, os, re, sys
import make as M
import rig
import make2 as V2
import make3 as V3                     # «живые» персонажи (патчит rig.figure / head_only)
import assets2 as A
import island3 as I
import scenes4 as S4
from make import W, H, FPS, clamp, ease, eout, lerp, rnd, shake, kf, cam

HERE = os.path.dirname(os.path.abspath(__file__))
SCR = "/tmp/claude-0/s/274430776234/scratchpad"
TR = json.load(open(os.environ.get("VO_TR", os.path.join(HERE, "../v4/audio/transcript.json"))))
WORDS = [w for s in TR for w in s["words"]]           # [word, start, end]
DUR = 616.4
SPLIT = 53.3

# ================= ЧАСТЬ A: первая минута (переиспользуем v2 через выравнивание слов) =================
def _norm(w): return re.sub(r"[^a-z0-9]", "", w.lower())
def build_warp():
    kw = json.load(open(os.path.join(HERE, "../v2/audio/words.json")))          # [start, end, word]
    u = [(_norm(w), s) for w, s, e in WORDS if s < SPLIT]
    k = [(_norm(w), s) for s, e, w in kw]
    anchors = [(0.0, 0.0)]; j = 0
    for w, s in u:
        if w in ("212", "two"):
            for jj in range(j, min(j + 8, len(k))):
                if k[jj][0] == "two":
                    if s > anchors[-1][0] + 0.05 and k[jj][1] > anchors[-1][1] + 0.05: anchors.append((s, k[jj][1]))
                    j = jj + 1; break
            continue
        for jj in range(j, min(j + 6, len(k))):
            if k[jj][0] == w:
                if s > anchors[-1][0] + 0.05 and k[jj][1] > anchors[-1][1] + 0.05:
                    anchors.append((s, k[jj][1]))
                j = jj + 1; break
    thin = [anchors[0]]
    for a in anchors[1:]:
        if a[0] - thin[-1][0] >= 0.9: thin.append(a)
    thin.append((SPLIT, V2.DUR))
    return thin
ANCH = build_warp()
def warp(t):
    for (a0, b0), (a1, b1) in zip(ANCH, ANCH[1:]):
        if t <= a1: return b0 + (b1 - b0) * (t - a0) / max(1e-6, a1 - a0)
    return ANCH[-1][1]

def word_t(word, after=0.0):
    for w, s, e in WORDS:
        if s >= after and _norm(w) == word: return s
    return after

# 1) убираем жёлтую/оранжевую вспышку в начале
_flash = V2.flash
V2.flash = lambda t, t0, dur=0.2, col="#fff", k=0.85: "" if col == "#ffb347" else _flash(t, t0, dur, col, k)

# 2) реалистичный остров сверху вместо стилизованного (v2-время 42.30–48.90)
def m_aerial_real(t):
    lt = t - 42.30
    world = I.island_real(t, plane=True, plane_sink=clamp((lt - 2) / 10) * 0.4, people=True)
    z = kf(lt, [(0, 2.6), (6.6, 0.62)])
    cx = kf(lt, [(0, 620), (6.6, 80)]); cy = kf(lt, [(0, 420), (6.6, 60)])
    o = cam(world, z, cx, cy)
    o += M.big_title([("212 ", "#ffd23f"), ("STRANGERS", "#ffffff")], 960, 200, t, 43.2, size=110)
    o += M.hand_text("one tiny island", 1280, 930, t, 45.4, size=80, color="#ffffff", rot=-3)
    if t > 47.4: o += M.hand_text("sinks in 9 hrs", 230, 860, t, 47.6, size=76, color="#ffffff")
    return I.DEFS, o
V2.SHOTS = [(t0, (m_aerial_real if f is V2.m_aerial else f)) for t0, f in V2.SHOTS]

def stat_card(t, t0, x=1500, y=300, label="IQ", v0=100, final="∞", dur=3.2):
    """Карточка-характеристика как «CHARISMA 10 → 500» у конкурента."""
    if t < t0 or t > t0 + dur: return ""
    lt = t - t0
    s = M.back(clamp(lt / 0.35)) if lt < 0.35 else 1.0
    out_k = clamp((t0 + dur - t) / 0.25)
    val = str(int(lerp(v0, 999, clamp((lt - 0.5) / 0.7)))) if lt < 1.2 else final
    pop = 1 + 0.25 * max(0, 1 - abs(lt - 1.25) / 0.2)
    return (f'<g transform="translate({x},{y}) scale({s*out_k:.3f})"><rect x="-230" y="-95" width="460" height="190" rx="22" fill="#1b1730" stroke="#8e6cf0" stroke-width="6"/>'
            f'<rect x="-230" y="-95" width="460" height="190" rx="22" fill="none" stroke="#c9b6ff" stroke-width="16" opacity=".25" filter="url(#blur8)"/>'
            f'<text x="-190" y="25" font-family="Luckiest Guy" font-size="70" fill="#c9b6ff">{label}</text>'
            f'<g transform="translate(110,30) scale({pop:.2f})"><text text-anchor="middle" font-family="Luckiest Guy" font-size="{120 if val==final else 92}" fill="#ffffff">{val}</text></g></g>')

def iq_aura(x, y, rr, t, t0, dur=1.6):
    """Аура суперсилы: фиолетово-голубое кольцо (наш аналог золотого кольца конкурента)."""
    return V3.glow_ring(x, y, rr, t, t0, dur).replace("#fff1c4", "#e4dcff").replace("#ffd36b", "#9b7bff").replace("#ffe9a8", "#cdbbff").replace("#fff6c8", "#ffffff")

T_EXCEPT = word_t("except")
T_INF = word_t("infinite")
T_PULL = word_t("pull", 30)
PART_A_OV = [lambda t: iq_aura(960, 470, 330, t, T_EXCEPT), lambda t: iq_aura(960, 560, 420, t, T_INF),
             lambda t: stat_card(t, T_INF + 0.3), lambda t: iq_aura(1180, 520, 300, t, T_PULL)]

def frame_a(t):
    V3.NOW[0] = t
    svg = V2.frame(warp(t))
    if "</defs>" in svg and 'id="r_deep"' not in svg:
        svg = svg.replace("</defs>", I.DEFS + "</defs>", 1)
    extra = "".join(f(t) for f in PART_A_OV)
    return svg.replace('<rect width="1920" height="1080" fill="url(#vig)"/></svg>', extra + '<rect width="1920" height="1080" fill="url(#vig)"/></svg>')

# ================= ЧАСТЬ B: раскадровка =================
SH = []
def S(t0, scene, ov=(), push=0.05, cx=960, cy=540, shk=0, **p):
    SH.append(dict(t0=t0, scene=scene, p=p, ov=list(ov), push=push, cx=cx, cy=cy, shk=shk))

# --- оверлеи (функции от (t, T0) — T0 начало шота) ---
def DAY(n, d=0.1): return lambda t, T0: M.plate_dark(f"DAY {n}", 1690, 110, t, T0 + d, size=50)
def HT(txt, x, y, d=0.25, size=84, color="#ffffff", rot=-3, anchor="start"):
    return lambda t, T0: M.hand_text(txt, x, y, t, T0 + d, size=size, color=color, anchor=anchor, rot=rot)
def BT(parts, x=960, y=200, d=0.1, size=120):
    if isinstance(parts, str): parts = [(parts, "#ffffff")]
    return lambda t, T0: M.big_title(parts, x, y, t, T0 + d, size=size)
def PL(txt, x, y, d=0.2, size=46): return lambda t, T0: M.plate_dark(txt, x, y, t, T0 + d, size=size)
def PK(txt, x, y, d=0.3, size=44, arrow=None): return lambda t, T0: M.pink_label(txt, x, y, t, T0 + d, size=size, arrow=arrow)
def BU(txt, x, y, d=0.15, size=46, tail=(-80, 90)): return lambda t, T0: M.bubble(txt, x, y, t, T0 + d, size=size, tail=tail)
def BURST(txt, x, y, d=0.1, size=110, fill="#ffd23f"): return lambda t, T0: M.comic_burst(txt, x, y, t, T0 + d, dur=1.0, size=size, fill=fill)
def AURA(x, y, r, d=0.1): return lambda t, T0: iq_aura(x, y, r, t, T0 + d)
def MATH(cx=960, cy=400, d=0.0): return lambda t, T0: M.math_float(t, T0 + d, cx, cy)

Z = "zero"
def C(c, x, y=None, s=None, act="idle", emo="happy", **k):
    d = dict(c=c, x=x, act=act, emo=emo); d.update(k)
    if y is not None: d["y"] = y
    if s is not None: d["s"] = s
    return d
def close(t0, who, emo, act="talk", x=800, bg="beach", tod="day", bgp=None, ov=(), **k):
    p = dict(bg=bg, tod=tod, bgp=dict(bgp or {}, tod=tod), chars=[C(who, x, emo=emo, act=act, **k)])
    S(t0, "close", ov=ov, push=0.06, **p)
def two(t0, a, b, ea, eb, acta="talk", actb="idle", tod="day", props=(), ov=(), **k):
    S(t0, "beach", tod=tod, props=props, ov=ov, chars=[C(a, 760, 1010, 105, acta, ea, look=(6, 2)), C(b, 1180, 1010, 105, actb, eb, look=(-6, 2), flip=True)], **k)
CRW = lambda n=16, emos=("happy", "kind", "worried"), act=None, seed=3, y0=None, y1=None: dict(n=n, emos=emos, act=act, seed=seed, **({"y0": y0} if y0 else {}), **({"y1": y1} if y1 else {}))

# ---- 53.3  лагуна, 9 часов
S(53.3, "beach", plane_float=True, crowd=CRW(14, ("worried", "scared", "tired")), chars=[C(Z, 560, 980, 100, "point", "determined")],
  ov=[PL("9 HOURS", 1480, 400)])
close(55.6, Z, "determined", "shout", ov=[HT("no crying.", 1180, 900)])
S(57.3, "beach", crowd=CRW(18, ("crying", "sobbing", "tired"), seed=8), chars=[C(Z, -100, 990, 100, "walk", "determined", x1=760, tw=1.6)])
S(59.8, "beach", plane_float=True, crowd=CRW(12, ("determined", "focused"), act=lambda i: "carry", seed=5),
  chars=[C("attendant", 300, 1000, 95, "carry", "determined", x1=1500, tw=3.5)], ov=[HT("seat cushions", 1250, 860, 0.4)])
close(62.0, "captain", "determined", "carry", ov=[HT("first aid kits", 1200, 900)])
S(63.6, "beach", crowd=CRW(10, ("focused",), act=lambda i: "walk", seed=11), chars=[C("vance", 1700, 1000, 100, "carry", "annoyed", x1=500, tw=3.2, flip=True)],
  ov=[HT("coffee pots", 260, 860, 0.3)])
close(65.5, "pip", "worried", "carry", x=980, ov=[HT("the megaphone", 1150, 900, 0.3)])
S(67.3, "jungle", chars=[C(Z, 960, 1000, 120, "hold", "focused")], ov=[BT([("200 M ", "#ffd23f"), ("OF WIRE", "#ffffff")], 960, 220)])
S(70.2, "aerial", z=(1.6, 1.1), acx=(640, 600), acy=(430, 420), plane=True, sink=0.6, people=True, ov=[PL("9:04 PM", 1650, 120)])
S(72.1, "aerial", z=(1.9, 1.9), acx=(640, 640), acy=(430, 430), plane=True, sink=1.0, people=False, ov=[BURST("BLUB", 1300, 420, 0.4, 90, "#7df9ff")])
S(73.7, "beach", tod="sunset", crowd=CRW(20, ("tired", "kind", "worried"), seed=13), props=("wing",), chars=[C(Z, 760, 1000, 100, "cross", "smug")],
  ov=[HT("everything you need", 1100, 220, 0.3, 76)])
# ---- Пип и воздушный змей
close(76.0, "pip", "crying", "cry", tod="sunset", ov=[PK("PIP, 6", 1350, 300)])
two(79.0, Z, "pip", "kind", "sobbing", "talk", "cry", tod="sunset", props=("kite",), kite_xy=(1230, 760), kite_hand=(1180, 900))
close(81.0, Z, "smug", "talk", tod="sunset", ov=[AURA(800, 560, 380), HT("you'll need that kite.", 1150, 950, 0.5, 70)])
close(82.7, "pip", "kind", "hold", tod="sunset", ov=[PK("1 CHOCOLATE BAR", 1350, 280, 0.4)])
close(85.5, "pip", "happy", "talk", tod="sunset", ov=[BU("It's for Mom!", 1350, 330, 0.3, 54)])
S(88.1, "beach", tod="dusk" if False else "sunset", chars=[C("pip", 820, 1000, 95, "hold", "kind"), C(Z, 1150, 1000, 100, "idle", "kind", flip=True)],
  ov=[HT("he doesn't eat it.", 1040, 240, 0.4, 72)])
# ---- огонь
S(89.5, "beach", tod="sunset", crowd=CRW(14, ("annoyed", "tired"), seed=17), chars=[C("vance", 960, 1000, 105, "shout", "furious")],
  ov=[HT("every lighter: soaked", 1060, 260, 0.6, 66)])
S(92.7, "beach", tod="day", chars=[C("captain", 760, 1010, 110, "hold", "focused"), C("vance", 1180, 1010, 110, "cross", "annoyed", flip=True)],
  ov=[PK("MR. VANCE'S GLASSES", 760, 320, 0.4, arrow=(0, 160))])
close(95.5, "vance", "annoyed", "shrug", ov=[HT("nothing.", 1260, 900, 0.2, 90)])
S(96.6, "card", title=[("NEARSIGHTED ", "#ffffff"), ("LENS", "#ff6b6b")], sub="spreads light out", size=110)
close(99.0, "rosa", "kind", "hold", ov=[PK("GRANDMA ROSA", 1350, 300), HT("reading glasses", 1150, 940, 0.6, 72)])
close(102.0, Z, "focused", "hold", ov=[AURA(800, 560, 380), PL("4 SECONDS", 1600, 140, 0.6)])
S(104.7, "beach", props=("fire",), crowd=CRW(16, ("happy", "laughing", "shocked"), act=lambda i: "cheer" if i % 2 else "idle", seed=21),
  ov=[BURST("SMOKE!", 1420, 300)], shk=1)
close(107.0, "vance", "worried", "talk", ov=[HT("no fresh water.", 1200, 920)])
S(108.6, "beach", props=("fire",), fire_x=900, chars=[C(Z, 1200, 1010, 110, "hold", "focused", flip=True)], ov=[HT("boil seawater", 300, 260, 0.3)])
S(111.6, "card", title=[("STEAM ", "#ffffff"), ("= FRESH WATER", "#7df9ff")], sub="salt stays behind", size=100)
# ---- кокосы
S(115.4, "beach", crowd=CRW(14, ("angry", "tired", "annoyed"), act=lambda i: "dig", seed=25), ov=[HT("smash. smash. smash.", 1120, 230, 0.3, 70)])
close(117.6, Z, "focused", "hold", ov=[PK("WEAKEST FIBERS", 1350, 300, 0.6, arrow=(-200, 120))])
close(119.9, Z, "smug", "hold", ov=[BURST("CRACK!", 1400, 330), AURA(800, 560, 380)], shk=0)
S(121.6, "beach", crowd=CRW(18, ("shocked", "laughing"), seed=27), chars=[C("vance", 960, 1010, 105, "idle", "shocked")])
close(122.8, "vance", "suspicious", "hold", ov=[PK("FIRST CLASS FLOSS", 1350, 300, 0.4)])
S(125.6, "card", title=[("FLOSS ", "#ffffff"), ("> ", "#ffd23f"), ("FISHING LINE", "#ffffff")], sub="hooks from soda tabs", size=96)
close(128.0, Z, "focused", "hold", ov=[MATH(960, 300)])
S(129.9, "beach", tod="night", props=("fire",), crowd=CRW(20, ("happy", "laughing"), act=lambda i: "cheer" if i % 3 == 0 else "idle", seed=29),
  ov=[BT([("41 ", "#ffd23f"), ("FISH", "#ffffff")], 960, 220, 0.2, 140)])
close(132.4, "vance", "smug", "talk", tod="night", bgp=dict(props=("fire",)), ov=[BT([("$1,000", "#7be07b")], 1350, 260, 0.6, 110), HT("for one coconut", 1150, 940, 0.9, 70)])
S(135.4, "beach", tod="night", props=("fire",), crowd=CRW(18, ("laughing", "suspicious"), act=lambda i: "laugh" if i % 2 else "cross", seed=31),
  ov=[HT("nobody takes it.", 1080, 230, 0.2, 76)])
close(137.2, Z, "smug", "talk", tod="night", bgp=dict(props=("fire",)), ov=[HT("coconuts = money", 1150, 930, 0.4, 76, "#ffd23f")])
S(139.2, "beach", tod="night", crowd=CRW(18, ("scared", "annoyed"), act=lambda i: "scared", seed=33), ov=[HT("bzzzzz", 1300, 300, 0.3, 90)])
S(141.3, "beach", tod="night", props=("fire",), fire_x=1100, chars=[C(Z, 760, 1010, 105, "hold", "focused")], crowd=CRW(14, ("sleepy", "kind"), seed=35),
  ov=[HT("coconut husk smoke", 240, 240, 0.4, 70)])
S(144.5, "beach", crowd=CRW(10, ("happy",), seed=37), chars=[C(Z, 200, 1000, 100, "carry", "determined", x1=1300, tw=3.5)], ov=[BT([("212 ", "#ffd23f"), ("SEAT BELTS", "#ffffff")], 960, 220)])
S(148.0, "beach", props=("hammocks",), crowd=CRW(12, ("happy", "sleepy", "kind"), seed=39), ov=[HT("a hammock for everyone", 1000, 230, 0.4, 70)])
S(150.6, "beach", tod="night", props=("hammocks",), crowd=CRW(8, ("sleepy",), seed=41), ov=[PL("MIDNIGHT", 1650, 110)])
close(152.6, "vance", "shocked", "scared", tod="night", ov=[BURST("MY SHOE!", 1400, 320, 0.4, 100, "#ff6b6b")])
S(154.6, "card", title=[("COCONUT ", "#ffffff"), ("CRAB", "#ff8a4a")], sub="up to 4 kg", size=120)
S(156.6, "beach", tod="dawn", crowd=CRW(14, ("happy", "shocked"), seed=43), chars=[C(Z, 960, 1010, 110, "cheer", "happy")], ov=[BT([("11 ", "#ffd23f"), ("CRABS", "#ffffff")], 960, 220)])
S(159.5, "beach", tod="night", props=("fire",), crowd=CRW(18, ("laughing", "happy"), act=lambda i: "laugh" if i % 2 else "idle", seed=45),
  ov=[HT("tastes like lobster", 1050, 230, 0.2, 76)])
close(161.0, "vance", "happy", "hold", tod="night", bgp=dict(props=("fire",)))
S(162.3, "aerial", z=(4.2, 3.4), acx=(-155, -155), acy=(330, 330), sos=True, people=True, ov=[BT([("S.O.S.", "#ffffff")], 960, 200, 0.3)])
S(165.0, "aerial", z=(2.6, 0.9), acx=(-155, -40), acy=(330, 150), sos=True, people=True, ov=[PL("EACH LETTER: 30 M", 960, 1000, 0.4)])
# ---- горка, змей, полдень
S(167.9, "beach", props=("slide",), crowd=CRW(10, ("happy", "shocked"), seed=47), chars=[C(Z, 700, 1010, 105, "point", "smug")], ov=[DAY(3)])
S(170.3, "beach", props=("slide",), chars=[C("pip", 300, 1000, 90, "run", "laughing", x1=1000, tw=1.8, then="cheer")], crowd=CRW(10, ("laughing", "happy"), seed=49))
close(172.5, "pip", "laughing", "cheer", bgp=dict(props=("slide",)), ov=[BT([("x40", "#ffd23f")], 1400, 260, 0.3, 140), HT("before lunch", 1150, 940, 0.8)])
S(176.0, "beach", props=("slide",), chars=[C("rosa", 1250, 900, 95, "scared", "scared")], crowd=CRW(14, ("laughing",), act=lambda i: "laugh", seed=51), shk=1)
close(178.6, "rosa", "scared", "scared", bgp=dict(props=("slide",)), ov=[BURST("AAAAH!", 1400, 300, 0.2, 110, "#ff6b6b")], shk=1)
S(181.0, "beach", tod="sunset", props=("kite",), kite_xy=(1380, 280), kite_hand=(820, 880),
  chars=[C("pip", 820, 1000, 90, "hold", "happy"), C(Z, 1060, 1000, 100, "point", "kind")])
close(183.8, "pip", "kind", "talk", tod="sunset", bgp=dict(props=("kite",)), ov=[BU("Can Mom see it?", 1350, 330, 0.4, 52)])
close(186.4, Z, "kind", "idle", tod="sunset")
S(187.6, "beach", props=("stick",), stick_len=260, chars=[C(Z, 1300, 1000, 105, "point", "focused", flip=True)], ov=[DAY(6)])
S(190.0, "beach", props=("stick",), stick_len=40, ov=[BT([("12:00 ", "#ffd23f"), ("NOON", "#ffffff")], 960, 220), PK("SHORTEST SHADOW", 1250, 760, 0.6, arrow=(-250, 80))])
close(192.1, Z, "focused", "hold", ov=[PL("WATCH (LA): 2:47 PM", 1450, 200, 0.4)])
S(196.7, "card", title=[("15° ", "#ffd23f"), ("EVERY HOUR", "#ffffff")], sub="earth turns", size=120)
S(199.4, "map", ov=[AURA(1020, 760, 120, 0.5)])
S(201.9, "map", search=True, dist="300 km")
# ---- радио
close(204.2, "captain", "worried", "talk", ov=[HT("radio died in 2 hrs", 1180, 920, 0.4, 70)])
S(206.4, "radio", glow=0.0, ov=[BT([("140 ", "#ffd23f"), ("COCONUTS", "#ffffff")], 960, 200, 0.4)])
S(209.4, "radio", glow=0.0, chars=[C(Z, 1700, 1250, 120, "hold", "focused")], ov=[PK("SEAWATER + WING ALUMINUM", 700, 600, 0.3)])
S(211.6, "radio", glow=1.0, ov=[BURST("KSSHH!", 1500, 300, 0.1, 100, "#7df9ff")])
S(214.2, "beach", crowd=CRW(16, ("happy", "shocked"), act=lambda i: "wave", seed=53), ov=[DAY(11), HT("a search plane!", 1100, 240, 0.4)])
close(216.4, Z, "angry", "shout", bg="beach", ov=[BU("WE'RE HERE!", 1400, 300, 0.2, 56)])
S(218.4, "card", title=[("RADIO RANGE: ", "#ffffff"), ("8 KM", "#ff6b6b")], sub="they can't hear you", size=100)
S(222.3, "map", search=True, ov=[HT("wrong square.", 1000, 980, 0.6, 80, "#b0412e")])
# ---- черепахи, вода
S(224.8, "beach", chars=[C("pip", 960, 1010, 100, "dig", "shocked")], props=("turtles",), ov=[BT([("112 ", "#ffd23f"), ("EGGS", "#ffffff")], 960, 220)])
close(227.6, "vance", "happy", "talk", ov=[BU("Breakfast!", 1350, 330, 0.2, 56)])
close(229.2, Z, "annoyed", "talk", ov=[HT("no.", 1260, 900, 0.1, 110)])
close(230.6, "pip", "happy", "hold", ov=[PK("HATCH: DAY 66", 1350, 300, 0.6)])
S(235.2, "jungle", chars=[C(Z, 100, 1000, 110, "walk", "focused", x1=900, tw=2.2)], ov=[HT("the exact middle", 1050, 230, 0.3)])
S(237.4, "jungle", hole=True, chars=[C(Z, 760, 1000, 115, "dig", "determined"), C("captain", 1220, 1000, 115, "dig", "focused", flip=True)])
S(239.9, "jungle", hole=True, hole_depth=1.0, water=True, chars=[C(Z, 760, 1000, 115, "point", "shocked")], ov=[PL("1.5 M DOWN", 1550, 140, 0.3)])
S(243.6, "jungle", hole=True, hole_depth=1.0, water=True, chars=[C(Z, 700, 1000, 115, "cheer", "happy"), C("captain", 1240, 1000, 115, "cheer", "happy")],
  ov=[BURST("WATER!", 1400, 300, 0.2, 110, "#7df9ff")])
# ---- акула, ловушка
S(245.6, "beach", props=("shark",), crowd=CRW(16, ("scared", "shocked"), act=lambda i: "scared", seed=55), ov=[DAY(13)], shk=1)
S(248.6, "card", title=[("NO SWIMMING ", "#ffffff"), ("4–6 PM", "#ff6b6b")], sub="when sharks feed", size=100)
S(251.0, "beach", crowd=CRW(16, ("happy", "laughing"), seed=57), ov=[HT("never seen again.", 1050, 230, 0.2)])
close(252.6, Z, "suspicious", "think", ov=[HT("the fish are getting smart", 1050, 940, 0.3, 64)])
S(254.6, "beach", chars=[C(Z, 300, 1000, 100, "carry", "determined", x1=1300, tw=3), C("captain", 0, 1000, 100, "carry", "focused", x1=1000, tw=3)],
  ov=[HT("a stone fish trap", 1050, 230, 0.2)])
S(257.4, "card", title=[("HIGH TIDE: ", "#7df9ff"), ("IN", "#ffffff")], sub="low tide: can't get out", size=110)
S(261.2, "card", title=[("HAWAII, ", "#ffffff"), ("800 YEARS AGO", "#ffd23f")], size=100)
# ---- Ния
S(263.5, "beach", chars=[C("nia", 300, 1000, 95, "run", "happy", x1=900, tw=1.5, then="idle")], ov=[PK("NIA, 13", 1200, 300, 0.4)])
close(266.0, "nia", "crying", "cry", ov=[PK("INFECTED", 1350, 300, 0.4)])
close(268.0, Z, "focused", "hold", ov=[HT("sugar.", 1250, 900, 0.3, 100)])
S(270.0, "card", title=[("BACTERIA ", "#ffffff"), ("CAN'T LIVE IN SUGAR", "#ffd23f")], size=84)
S(272.6, "beach", chars=[C("nia", 100, 1000, 95, "run", "laughing", x1=1800, tw=2.0)], crowd=CRW(8, ("happy",), seed=59), ov=[HT("3 days later", 220, 240, 0.1)])
two(274.6, "nia", Z, "inlove", "shocked", "talk", "idle", ov=[HT("best friend.", 1050, 240, 0.5)])
# ---- миссис Окафор
close(276.3, "okafor", "scared", "scared", ov=[DAY(19), PK("MRS. OKAFOR, ROW 40", 1350, 300, 0.4)])
close(279.8, "okafor", "worried", "talk", ov=[HT("heart pills: gone", 1150, 940, 0.3, 70)])
close(283.1, Z, "focused", "hold", ov=[MATH(960, 300), AURA(800, 560, 380, 0.4)])
S(286.0, "card", title=[("DOSE: ", "#ffffff"), ("TO THE MILLIGRAM", "#ffd23f")], sub="lasts until day 120", size=90)
# ---- дождь
S(289.3, "beach", tod="storm", props=("rain", "slide"), crowd=CRW(12, ("shocked", "happy"), seed=61), ov=[DAY(18)])
S(292.4, "beach", tod="storm", props=("rain",), crowd=CRW(16, ("happy", "laughing"), act=lambda i: "cheer", seed=63),
  ov=[BT([("2,000 ", "#7df9ff"), ("LITERS", "#ffffff")], 960, 220, 0.6)])
S(296.0, "beach", tod="night", props=("fire", "radio"), crowd=CRW(22, ("kind", "happy"), seed=65), ov=[BT([("212 ", "#ffd23f"), ("LISTENERS", "#ffffff")], 960, 200, 0.4, 100)])
S(299.6, "beach", tod="night", props=("fire", "radio"), crowd=CRW(22, ("laughing", "happy"), act=lambda i: "laugh" if i % 2 else "idle", seed=67),
  ov=[HT("best show on the island", 1000, 230, 0.4, 70)])
# ---- день 21: поиски прекращены
S(302.7, "radio", glow=0.7, chars=[C(Z, 380, 1250, 120, "idle", "sleepy")], ov=[DAY(21)])
S(305.4, "radio", glow=1.0, text="SEARCH FOR FLIGHT 418 IS SUSPENDED.")
close(309.0, Z, "shocked", "idle", tod="night")
S(310.8, "beach", tod="night", props=("radio",), radio_x=1060, chars=[C(Z, 900, 1000, 80, "idle", "worried")], ov=[HT("nobody's looking anymore.", 1000, 230, 0.3, 64)], push=0.08)
S(312.8, "card", title=[("REEF FEEDS: ", "#ffffff"), ("130", "#7be07b")], sub="forever", size=120)
S(315.8, "card", title=[("YOU ARE: ", "#ffffff"), ("212", "#ff6b6b")], size=130)
S(317.7, "card", title=[("EMPTY BY ", "#ffffff"), ("DAY 95", "#ff6b6b")], size=120)
S(320.3, "map", ship=True, dist="400 km")
S(323.3, "card", title=[("YOUR RADIO: ", "#ffffff"), ("8 KM", "#ff6b6b")], size=110)
S(325.3, "beach", tod="storm", crowd=CRW(10, ("worried",), seed=69), ov=[BT([("CYCLONE ", "#ff6b6b"), ("SEASON", "#ffffff")], 960, 220, 0.3), PL("IN 4 MONTHS", 960, 360, 0.8)])
# ---- ложь
two(327.6, "captain", Z, "kind", "worried", "talk", "idle", tod="dawn")
close(330.3, "captain", "kind", "talk", tod="dawn", ov=[BU("Anything on the radio, kid?", 1300, 320, 0.3, 46)])
close(332.1, Z, "worried", "idle", tod="dawn", ov=[MATH(960, 300)])
S(334.2, "beach", tod="gray", chars=[C("vance", 300, 1000, 100, "carry", "suspicious", x1=1500, tw=2.2)], ov=[HT("he hides the food", 1050, 230, 0.2)])
S(336.3, "beach", tod="gray", crowd=CRW(16, ("angry", "furious"), act=lambda i: "shout" if i % 2 else "point", seed=71), ov=[HT("fights over fish", 1050, 230, 0.2)], shk=1)
S(338.6, "beach", tod="gray", chars=[C(CHAR_X := S4.CROWD[5], 960, 760, 50, "walk", "tired", x1=1100, tw=4.0)], push=0.08)
close(341.0, Z, "worried", "talk", tod="dawn", ov=[BU("They're still looking.", 1330, 320, 0.2, 50)])
close(342.6, Z, "sobbing", "idle", tod="gray", ov=[HT("your first lie.", 1150, 930, 0.4, 76)])
# ---- секрет Вэнса, крылья капитана
S(344.6, "jungle", chars=[C(Z, 960, 1000, 120, "hold", "shocked")], ov=[DAY(30), PK("MR. VANCE'S SECRET BAG", 960, 300, 0.4)])
S(347.0, "card", title=[("80 ", "#ffd23f"), ("PRETZELS · ", "#ffffff"), ("30 ", "#ffd23f"), ("CANDY BARS", "#ffffff")], size=80)
close(349.4, "vance", "smug", "talk", ov=[BU("Smart men plan ahead.", 1330, 320, 0.2, 48)])
two(351.3, Z, "captain", "worried", "worried", "talk", "idle", ov=[DAY(34)])
close(353.8, "captain", "kind", "hold", ov=[PK("CAPTAIN'S WINGS", 1350, 300, 0.6)])
close(357.0, "captain", "kind", "talk", ov=[BU("I fly planes. I don't fly this.", 1300, 320, 0.2, 44)])
close(359.6, "captain", "determined", "point", ov=[BU("You do it.", 1350, 330, 0.2, 56)])
# ---- остров живёт по формуле
S(361.5, "beach", crowd=CRW(20, ("focused", "tired"), seed=73), chars=[C(Z, 960, 1010, 110, "point", "determined")], ov=[DAY(35), BT([("THE MATH ", "#ffd23f"), ("RULES", "#ffffff")], 960, 220, 0.5)])
S(364.6, "card", title=[("FISH TRAP: ", "#ffffff"), ("EVEN DAYS", "#7df9ff")], sub="every fish weighed", size=100)
S(366.6, "beach", crowd=CRW(14, ("tired",), act=lambda i: "walk", seed=75), chars=[C(Z, 1500, 1010, 100, "cross", "focused", flip=True)], ov=[PL("#147", 700, 600, 0.4)])
S(370.4, "beach", props=("hammocks",), crowd=CRW(10, ("tired", "annoyed"), seed=77), ov=[HT("2 per hammock", 1050, 230, 0.2)])
S(372.4, "beach", props=("slide",), chars=[C(Z, 760, 1010, 105, "cross", "focused"), C("pip", 1180, 1010, 90, "idle", "crying", flip=True)], ov=[PK("CLOSED", 1350, 420, 0.3)])
S(374.4, "beach", tod="night", props=("fire",), crowd=CRW(18, ("tired", "worried"), seed=79), ov=[HT("nobody laughs anymore", 1050, 230, 0.3, 70)])
S(376.6, "beach", tod="night", props=("fire",), chars=[C(Z, 700, 1010, 105, "point", "angry"), C("vance", 1250, 1010, 110, "idle", "annoyed", flip=True)], crowd=CRW(12, ("shocked",), seed=81))
close(379.8, "vance", "annoyed", "talk", tod="night", bgp=dict(props=("fire",)), ov=[BU("You're not a kid.", 1350, 320, 0.2, 50)])
close(382.0, "vance", "furious", "talk", tod="night", bgp=dict(props=("fire",)), ov=[BU("You're a MACHINE.", 1350, 320, 0.2, 54)])
S(383.8, "card", title=[("THE ", "#ffffff"), ("MACHINE", "#ff6b6b")], size=170)
S(385.6, "beach", crowd=CRW(18, ("suspicious", "worried"), seed=83), chars=[C(Z, 960, 1000, 100, "walk", "tired", x1=1300, tw=3.4)], ov=[HT("just not to your face.", 1050, 230, 0.8, 70)])
# ---- плот Ортиса
S(389.0, "beach", props=("raft",), chars=[C("ortiz", 900, 1000, 105, "hold", "determined")], ov=[DAY(56), PK("MR. ORTIZ", 900, 300, 0.4)])
close(392.3, Z, "focused", "talk", ov=[HT("every coconut drifts one way", 1000, 940, 0.3, 60)])
S(394.6, "map", dist="2,000 km", ov=[HT("nothing.", 1250, 920, 1.2, 90, "#b0412e")])
S(400.2, "beach", tod="gray", props=("raft",), chars=[C("ortiz", 900, 1000, 105, "idle", "tired")], ov=[HT("he takes it apart.", 1050, 230, 0.2)])
# ---- день 60: вопросы
S(402.2, "beach", crowd=CRW(20, ("angry", "worried"), act=lambda i: "shout" if i % 3 == 0 else "point", seed=85), ov=[DAY(60), BU("When are they coming?!", 960, 300, 0.4, 50)], shk=1)
close(404.8, Z, "worried", "talk", ov=[BU("Day 100. A ship.", 1340, 320, 0.4, 52)])
S(406.6, "beach", crowd=CRW(22, ("happy", "laughing"), act=lambda i: "cheer", seed=87), ov=[BURST("YAAAY!", 1400, 280)])
S(408.4, "beach", tod="sunset", chars=[C(Z, 1000, 1000, 100, "walk", "sobbing", x1=1900, tw=2.0)], crowd=CRW(14, ("happy",), act=lambda i: "cheer", seed=89))
# ---- черепахи вылупились
S(410.0, "beach", props=("turtles",), chars=[C("pip", 200, 1000, 90, "run", "happy", x1=1500, tw=2.2)], ov=[DAY(66)])
S(412.6, "radio", glow=1.0, chars=[C(Z, 1700, 1250, 120, "talk", "focused"), C("pip", 380, 1250, 100, "talk", "happy")])
close(415.4, Z, "focused", "talk", tod="night", ov=[BU("In a minute.", 1340, 320, 0.2, 52)])
S(417.1, "beach", tod="sunset", chars=[C(Z, 960, 1000, 100, "idle", "worried")], ov=[HT("the beach is empty.", 1050, 230, 0.5)], push=0.1)
close(419.4, "pip", "crying", "idle", tod="sunset")
S(421.2, "beach", tod="sunset", props=("kite",), kite_xy=(1250, 330), kite_hand=(960, 880), chars=[C("pip", 960, 1000, 90, "hold", "tired")], ov=[HT("Pip flies it alone.", 1050, 230, 0.6)])
S(424.0, "card", title=[("DAY 73", "#ffffff")], sub="a drawing on your radio", size=110)
S(427.0, "card", title=[("\"YOU'RE A ", "#ffffff"), ("ROBOT\"", "#ff6b6b")], sub="- Pip", size=140)
# ---- Ния, бабушка
S(430.0, "beach", tod="night", props=("fire",), chars=[C(Z, 900, 1010, 100, "idle", "tired"), C("nia", 1150, 1010, 95, "idle", "worried", flip=True)], ov=[DAY(80)])
close(431.6, "nia", "worried", "talk", tod="night", ov=[BU("How long have we got? For real.", 1300, 320, 0.2, 44)])
close(434.2, Z, "sobbing", "idle", tod="night")
S(435.6, "beach", tod="night", chars=[C("nia", 900, 1000, 95, "carry", "crying", x1=1800, tw=2.2)], ov=[HT("other end of the beach", 1000, 230, 0.4, 66)])
close(437.9, "rosa", "kind", "hold", ov=[DAY(85), HT("half her food → Pip", 1150, 930, 0.6, 70)])
close(441.0, "pip", "happy", "talk")
close(443.7, "rosa", "tired", "hold", ov=[PK("WEDDING RING", 1350, 300, 0.3)])
close(446.6, Z, "sobbing", "hold", ov=[HT("into your pocket", 1150, 930, 0.3, 70)])
# ---- циклон и корабль
S(447.9, "radio", glow=1.0, text="CYCLONE WARNING", ov=[DAY(97)])
S(451.4, "map", ship=True, ov=[PL("DAY 101 · 35 KM AWAY", 960, 980, 0.6, 48)])
S(455.6, "card", title=[("ANTENNA NEEDED: ", "#ffffff"), ("80 M", "#ffd23f")], size=100)
S(459.0, "beach", palms=[(760, 1.6, 1)], chars=[C(Z, 1250, 1000, 95, "point", "worried", flip=True)], ov=[PK("TALLEST PALM: 20 M", 640, 260, 0.3)])
close(461.6, Z, "smug", "think", ov=[AURA(800, 560, 380, 0.5), HT("you know what flies 80 m", 1050, 940, 0.4, 60)])
S(464.0, "beach", tod="sunset", props=("kite",), kite_xy=(1300, 230), kite_hand=(900, 880), chars=[C("pip", 900, 1000, 90, "hold", "kind")], push=0.1)
# ---- день 100
S(465.9, "beach", tod="gray", crowd=CRW(24, ("happy", "worried"), seed=91), ov=[DAY(100), HT("bags packed", 1050, 230, 0.6)])
S(469.0, "beach", tod="gray", crowd=CRW(20, ("worried",), seed=93), chars=[C("pip", 960, 1020, 100, "idle", "happy")], ov=[PK("PIP, FRONT ROW", 960, 320, 0.6)])
close(471.4, "pip", "worried", "idle", tod="gray", ov=[PL("12:00", 1600, 160, 0.4)])
S(473.0, "beach", tod="gray", crowd=CRW(20, ("worried", "tired"), seed=93), ov=[HT("nothing.", 1250, 230, 0.2, 100)])
S(474.4, "beach", tod="storm", crowd=CRW(20, ("tired", "angry"), seed=93), ov=[PL("6:00 PM", 1600, 160, 0.2), HT("nothing.", 1250, 300, 0.6, 100)])
S(476.1, "beach", tod="storm", crowd=CRW(20, ("scared", "angry"), seed=95), ov=[HT("the sky goes green", 1050, 230, 0.2)], push=0.08)
close(478.0, "vance", "furious", "shout", tod="storm", ov=[BU("You said day 100!", 1340, 320, 0.2, 50)], shk=1)
close(480.0, "vance", "angry", "point", tod="storm", ov=[BU("You don't get to decide for us!", 1300, 320, 0.2, 42)])
S(482.7, "beach", tod="storm", crowd=CRW(22, ("angry", "tired"), act=lambda i: "cross", seed=97), ov=[HT("sleeping on the beach", 1050, 230, 0.3, 66)])
S(485.4, "card", title=[("WAVES: ", "#ffffff"), ("3 M", "#ff6b6b")], sub="beach: 1 m · cave: 14 m", size=130)
close(492.2, Z, "determined", "talk", tod="storm", ov=[BU("I lied.", 1360, 330, 0.2, 60)])
S(494.2, "beach", tod="storm", crowd=CRW(22, ("shocked",), seed=99), chars=[C(Z, 960, 1020, 105, "talk", "crying")], ov=[HT("search stopped on day 21", 1050, 230, 0.4, 64)])
close(497.5, Z, "determined", "talk", tod="storm", ov=[BU("Nobody's coming. But a ship is.", 1300, 320, 0.2, 44)])
close(501.4, Z, "furious", "point", tod="storm", ov=[BU("The water will be up to HERE.", 1300, 320, 0.2, 44)], shk=1)
S(505.1, "beach", tod="storm", crowd=CRW(22, ("worried", "scared"), seed=99), push=0.1, ov=[HT("silence.", 1250, 230, 0.6, 80)])
S(507.0, "beach", tod="storm", chars=[C("rosa", 800, 1000, 100, "walk", "determined", x1=1700, tw=3)], crowd=CRW(14, ("shocked",), seed=101), ov=[HT("Grandma moves first.", 220, 240, 0.2, 70)])
S(509.2, "beach", tod="storm", chars=[C("pip", 500, 1000, 90, "walk", "determined", x1=1600, tw=2), C("nia", 200, 1000, 95, "walk", "determined", x1=1300, tw=2.2)])
S(511.2, "beach", tod="storm", crowd=CRW(20, ("determined", "scared"), act=lambda i: "walk", seed=103), ov=[HT("then everybody.", 220, 240, 0.2, 70)])
# ---- пещера, буря
S(512.8, "cave", storm=True, n=34, ov=[BT([("212 ", "#ffd23f"), ("IN A CAVE FOR 60", "#ffffff")], 960, 200, 0.6, 90)])
S(516.3, "cave", storm=True, n=22, emos=("happy", "kind", "tired"), chars=[C("vance", 960, 960, 105, "hold", "kind")], ov=[PL("MIDNIGHT", 1650, 110), HT("pretzels for everyone", 1050, 260, 0.6, 66)])
close(519.4, "vance", "kind", "hold", bg="cave", bgp=dict(storm=True))
S(521.5, "cave", storm=True, water_in=True, n=26, emos=("scared",), ov=[PL("2:00 AM", 1650, 110)], shk=1)
S(524.6, "aerial", z=(1.4, 1.3), acx=(-340, -360), acy=(300, 300), storm=0.8, people=False, wing=False, ov=[HT("it takes the wing.", 1050, 950, 0.4, 70)])
close(527.2, "pip", "sleepy", "hold", bg="cave", bgp=dict(storm=True, n=10), ov=[HT("holding his kite", 1150, 930, 0.6, 70)])
S(530.4, "cave", storm=False, n=26, emos=("happy",), ov=[PL("4:00 AM", 1650, 110), HT("the wind stops", 1050, 260, 0.3, 70)])
close(532.6, Z, "furious", "shout", bg="cave", ov=[BU("STAY INSIDE!", 1360, 330, 0.2, 56)], shk=1)
S(535.0, "aerial", z=(0.9, 0.75), acx=(0, 0), acy=(0, 0), storm=0.7, people=False, ov=[BT([("THE EYE ", "#ffffff"), ("OF THE STORM", "#ff6b6b")], 960, 200, 0.2, 100)])
# ---- день 101: змей-антенна
S(538.0, "beach", tod="day", props=("wing",) and (), crowd=CRW(18, ("tired", "happy"), seed=105), ov=[DAY(101), PL("WIND: 40 KM/H", 1450, 220, 0.6)])
close(540.4, Z, "determined", "idle", ov=[HT("perfect kite weather.", 1100, 940, 0.4, 70), AURA(800, 560, 380, 0.3)])
S(542.9, "beach", chars=[C(Z, 760, 1010, 105, "hold", "focused"), C("pip", 1150, 1010, 95, "hold", "determined", flip=True)], ov=[PK("80 M OF WIRE", 960, 300, 0.4)])
close(545.4, "pip", "determined", "hold", ov=[HT("Pip holds the string.", 1100, 940, 0.3, 66)])
S(547.7, "beach", props=("kite",), kite_xy=(1300, 600), kite_hand=(900, 880), chars=[C("pip", 900, 1000, 90, "hold", "determined")], ov=[PL("20 M", 1450, 520, 0.0)])
S(549.0, "beach", props=("kite",), kite_xy=(1350, 330), kite_hand=(900, 880), chars=[C("pip", 900, 1000, 90, "hold", "determined")], ov=[PL("50 M", 1500, 260, 0.0)])
S(550.2, "beach", props=("kite",), kite_xy=(1420, 110), kite_hand=(900, 880), chars=[C("pip", 900, 1000, 90, "hold", "determined")], ov=[PL("80 M", 1560, 90, 0.0)])
S(551.4, "radio", glow=1.0, chars=[C(Z, 1700, 1250, 120, "shout", "determined")], ov=[BU("Any ship! Any ship!", 600, 300, 0.2, 52)])
S(553.6, "radio", glow=1.0, chars=[C(Z, 1700, 1250, 120, "talk", "worried")], ov=[BU("This is Flight 418.", 600, 300, 0.1, 52)])
S(555.2, "radio", glow=0.4, ov=[HT("static...", 1250, 900, 0.1, 90)])
S(557.1, "radio", glow=1.0, text="Son... the news said you were all dead.")
close(559.6, Z, "happy", "talk", ov=[PL("4° S · 159° W", 1450, 200, 0.3, 56)])
S(563.0, "map", ship=True, ov=[HT("the ship turns.", 1000, 980, 0.3, 80, "#2a5a8a")])
S(564.9, "beach", ship=(2100, 1500), crowd=CRW(22, ("happy", "laughing", "crying"), act=lambda i: "cheer", seed=107), ov=[BURST("SHIP!", 1400, 300)])
close(566.6, "pip", "determined", "hold", ov=[PL("3 HOURS", 1600, 160, 0.3), HT("he never lets go.", 1100, 940, 0.6, 66)])
# ---- корабль
S(568.6, "ship", chars=[C(Z, 760, 1010, 105, "hold", "kind"), C("rosa", 1180, 1010, 105, "idle", "happy", flip=True)], ov=[HT("it fits.", 1100, 240, 1.4, 80)])
S(571.4, "ship", chars=[C("captain", 760, 1010, 110, "hold", "kind"), C(Z, 1180, 1010, 105, "idle", "blushing", flip=True)], ov=[PK("PINNED ON YOUR HOODIE", 1180, 320, 0.8)])
close(574.0, "captain", "kind", "talk", bg="ship", ov=[BU("Keep them. You landed us.", 1320, 320, 0.2, 46)])
close(576.6, Z, "blushing", "idle", bg="ship")
S(578.6, "ship", island_x=500, island_s=0.35, crowd=10, chars=[C("ortiz", 1200, 1010, 110, "idle", "kind", flip=True)], ov=[HT("2,000 km...", 260, 240, 0.8)])
close(581.4, "ortiz", "laughing", "laugh", bg="ship", ov=[BU("I'd still be paddling.", 1330, 320, 0.2, 48)])
two(585.2, "nia", Z, "suspicious", "happy", "talk", "idle", ov=[BU("You still a machine?", 700, 320, 0.2, 46)])
close(587.4, Z, "happy", "talk", bg="ship", ov=[BU("Yeah.", 1360, 330, 0.1, 56)])
close(588.4, "nia", "laughing", "talk", bg="ship", ov=[BU("Cool. How fast can I swim to the snack bar?", 1250, 300, 0.2, 38)])
S(592.4, "ship", tod="sunset", props=("kite",), kite_hand=(900, 900), chars=[C(Z, 760, 1010, 105, "point", "happy"), C("pip", 980, 1010, 92, "hold", "laughing", flip=True)])
# ---- Лос-Анджелес
S(595.4, "airport", crowd=14, ov=[BT([("LOS ANGELES", "#ffffff")], 960, 200, 0.2, 110), PL("4 DAYS LATER", 1600, 330, 0.5)])
close(597.8, Z, "happy", "hold", bg="airport", ov=[PL("3:15", 1550, 180, 0.3, 70), HT("right. after 105 days.", 1050, 940, 1.4, 64)])
S(601.6, "airport", crowd=10, chars=[C("pip", 300, 1000, 95, "run", "happy", x1=1150, tw=1.6, then="cheer"), C("mom", 1400, 1000, 110, "idle", "crying", flip=True)])
close(603.8, "mom", "crying", "hold", bg="airport", ov=[PK("MELTED. SQUASHED.", 1350, 300, 0.6), HT("since day one", 1150, 930, 1.6, 70)])
close(607.2, "mom", "kind", "hold", bg="airport", ov=[HT("4 pieces", 1200, 930, 0.6, 76)])
close(609.0, Z, "happy", "idle", bg="airport", ov=[HT("the first one is yours.", 1050, 940, 0.4, 66)])
S(611.2, "card", title=[("INFINITE ", "#ffffff"), ("IQ", "#b49bff")], sub="would you want it?", size=170)
S(194.4, "beach", tod="day", chars=[C(Z, 960, 1010, 110, "point", "focused")], ov=[HT("noon here = 2:47 in L.A.", 1000, 230, 0.3, 66)])
S(233.0, "beach", tod="sunset", props=("turtles",), chars=[C("pip", 760, 1010, 95, "hold", "happy"), C(Z, 1150, 1010, 100, "talk", "kind", flip=True)])
S(397.4, "beach", tod="gray", chars=[C(Z, 760, 1010, 105, "talk", "worried"), C("ortiz", 1180, 1010, 105, "idle", "sobbing", flip=True)], props=("raft",))
S(488.6, "beach", tod="storm", crowd=CRW(16, ("shocked", "worried"), seed=109), chars=[C(Z, 960, 1010, 110, "point", "determined")], ov=[HT("the cave: 14 m up", 1050, 230, 0.3, 70)])
SH.sort(key=lambda s: s["t0"])
STARTS = [s["t0"] for s in SH]

def frame_b(t):
    import bisect
    i = max(0, bisect.bisect_right(STARTS, t) - 1)
    s = SH[i]; T0 = s["t0"]; T1 = SH[i + 1]["t0"] if i + 1 < len(SH) else DUR
    dur = T1 - T0; lt = t - T0
    S4.NOW[0] = t; V3.NOW[0] = t
    rig._uid[0] = 0
    defs, body = S4.SCENES[s["scene"]](lt, dur, s["p"])
    if s["scene"] != "aerial":
        q = ease(clamp(lt / max(0.5, dur)))
        z = 1.02 + s["push"] * q
        sx, sy = shake(t, T0, 14, decay=5, freq=34) if s["shk"] else (0, 0)
        body = cam(body, z, s["cx"], s["cy"], sx, sy)
    ov = "".join(f(t, T0) for f in s["ov"])
    dx = 5 * math.sin(t * 0.9) + 2 * math.sin(t * 2.3); dy = 4 * math.sin(t * 1.1 + 1) + 2 * math.sin(t * 2.9)
    vig = ('<radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset=".6" stop-color="#000" stop-opacity="0"/>'
           '<stop offset="1" stop-color="#0a0d18" stop-opacity=".42"/></radialGradient>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<defs>{rig.DEFS}{A.AIR_DEFS}{A.ISLAND_DEFS}{I.DEFS}{vig}{defs}</defs><rect width="{W}" height="{H}" fill="#000"/>'
            f'<g transform="translate({W/2+dx:.1f},{H/2+dy:.1f}) scale(1.015) translate({-W/2},{-H/2})">{body}</g>'
            f'{ov}<rect width="{W}" height="{H}" fill="url(#vig)"/></svg>')

def frame(t):
    return frame_a(t) if t < SPLIT else frame_b(t)

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    n = int(DUR * FPS)
    a = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    b = int(sys.argv[4]) if len(sys.argv) > 4 else n - 1
    step = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    k = 0
    for i in range(a, min(b, n - 1) + 1, step):
        open(os.path.join(out, f"{k:05d}.svg"), "w").write(frame(i / FPS)); k += 1
