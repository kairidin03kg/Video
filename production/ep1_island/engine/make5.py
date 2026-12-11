"""Эпизод 2 — «What If You Had Infinite IQ in a Zombie Apocalypse?» (8:25) под озвучку пользователя.
Каждый план привязан к фразе озвучки (поиск по словам транскрипта). Хук: склейки 0.8–1.5 с."""
import json, math, os, re, sys, bisect
import make4 as K4                      # оверлеи, «живые» персонажи, stat_card, iq_aura
import rig
import scenes4 as S4
import scenes5 as S5
import assets2 as A
import island3 as I
from make import W, H, FPS, clamp, ease, lerp, shake, cam
from make4 import HT, BT, PL, PK, BU, BURST, AURA, MATH, DAY, stat_card, iq_aura

HERE = os.path.dirname(os.path.abspath(__file__))
TR = json.load(open(os.path.join(HERE, "../../ep2_zombie/audio/transcript.json")))
WORDS = [(re.sub(r"[^a-z0-9]", "", w.lower()), s, e) for seg in TR for w, s, e in seg["words"]]
DUR = 505.6
CUR = [0.0]
MISS = []
def _n(x): return re.sub(r"[^a-z0-9]", "", x.lower())
def at(phrase, after=None, back=0.08):
    """Время начала фразы: сравнение по склеенным буквам (устойчиво к разбиению слов whisper'ом)."""
    tgt = _n(phrase)
    a = CUR[0] if after is None else after
    for strict in (True, False):
        for i in range(len(WORDS)):
            if WORDS[i][1] < a - 0.01: continue
            if a and WORDS[i][1] > a + 120: break
            acc = ""; j = i
            while j < len(WORDS) and len(acc) < len(tgt):
                acc += WORDS[j][0]; j += 1
            key = tgt if strict else tgt[:max(6, len(tgt) * 2 // 3)]
            if acc.startswith(key):
                CUR[0] = WORDS[i][1]
                return max(0.0, WORDS[i][1] - back)
    MISS.append((phrase, a))
    CUR[0] = a + 1.5
    return CUR[0]


def citymap(lt, dur, p):
    """Бумажная карта города: торговый центр → стадион, река, 4 моста, маршрут рисуется."""
    w = ['<rect x="-600" y="-600" width="3120" height="2280" fill="#1a2a3a"/>',
         '<g transform="translate(960,540) rotate(-2)"><rect x="-760" y="-440" width="1520" height="880" rx="14" fill="#efe2c2" stroke="#c4ae82" stroke-width="10"/>']
    for x in range(-700, 760, 110):
        w.append(f'<line x1="{x}" y1="-420" x2="{x}" y2="420" stroke="#d6c39b" stroke-width="7"/>')
    for y in range(-380, 420, 110):
        w.append(f'<line x1="-740" y1="{y}" x2="740" y2="{y}" stroke="#d6c39b" stroke-width="7"/>')
    for (bx, by, bw, bh) in [(-640,-330,180,120),(-200,-300,220,90),(300,-340,160,150),(-560,120,140,200),(120,170,260,110),(480,60,170,160)]:
        w.append(f'<rect x="{bx}" y="{by}" width="{bw}" height="{bh}" fill="#dccca6" opacity=".8"/>')
    w.append('<path d="M-760,-40 C-400,-120 -200,60 60,-10 S500,-110 760,-30 L760,40 C500,-40 300,80 60,60 S-400,-50 -760,30 Z" fill="#8fc1dc"/>')
    for bx in (-470, -170, 180, 470):
        w.append(f'<rect x="{bx-14}" y="-110" width="28" height="200" fill="#8a7a5a"/>')
    w.append('<text x="-60" y="-370" text-anchor="middle" font-family="Caveat Brush" font-size="64" fill="#6b4a2a">THE CITY</text>')
    route = "M-560,300 L-470,240 L-470,-160 L-170,-160 L-170,200 L180,200 L180,-180 L470,-180 L470,-260 L560,-300"
    q = clamp(lt / max(0.1, dur * 0.7))
    w.append(f'<path d="{route}" stroke="#d7262b" stroke-width="10" fill="none" stroke-dasharray="3000" stroke-dashoffset="{3000*(1-q):.0f}" stroke-linecap="round"/>')
    w.append(f'<g transform="translate(-560,300)"><rect x="-70" y="-40" width="140" height="80" rx="10" fill="#7b5cff"/><text y="14" text-anchor="middle" font-family="Luckiest Guy" font-size="34" fill="#fff">MALL</text>'
             f'<circle cx="0" cy="-70" r="{16+5*math.sin(S4.NOW[0]*5):.0f}" fill="#2e8b57"/></g>')
    w.append('<g transform="translate(560,-300)"><ellipse rx="90" ry="55" fill="#3c8a4a" stroke="#2a5a33" stroke-width="6"/><text y="12" text-anchor="middle" font-family="Luckiest Guy" font-size="30" fill="#fff">STADIUM</text></g>')
    if p.get("dist"):
        w.append(f'<text x="0" y="380" text-anchor="middle" font-family="Luckiest Guy" font-size="56" fill="#b0412e" opacity="{q:.2f}">{p["dist"]} · 4 BRIDGES</text>')
    w.append('</g>')
    return "", "".join(w)
S4.SCENES["citymap"] = citymap

SH = []
def S(t0, scene, ov=(), push=0.05, fx=960, fy=540, shk=0, **p):
    if isinstance(t0, str): t0 = at(t0)
    SH.append(dict(t0=t0, scene=scene, p=p, ov=list(ov), push=push, cx=fx, cy=fy, shk=shk))
def C(c, x, y=None, s=None, act="idle", emo="happy", **k):
    d = dict(c=c, x=x, act=act, emo=emo); d.update(k)
    if y is not None: d["y"] = y
    if s is not None: d["s"] = s
    return d
def close(t0, who, emo, act="talk", x=800, bg="mall", bgp=None, ov=(), shk=0, **k):
    S(t0, "close", ov=ov, push=0.06, shk=shk, bg=bg, bgp=dict(bgp or {}), chars=[C(who, x, emo=emo, act=act, **k)])
def Z(n, y0, y1, seed, act="zombie", s0=34, s1=52, xs=(40, 1880), dx=0.0):
    return dict(n=n, y0=y0, y1=y1, seed=seed, act=act, s0=s0, s1=s1, xs=xs, dx=dx)
def P(n, y0, y1, seed, emos=("scared", "shocked"), act=None, s0=34, s1=48, xs=(60, 1860), dx=0.0):
    return dict(n=n, y0=y0, y1=y1, seed=seed, emos=emos, act=act, s0=s0, s1=s1, xs=xs, dx=dx)
ZZ = "zero"
PH = rig.PHONE
def STAT(label, v0, final, d=0.2, x=1450, y=300, dur=3.0):
    return lambda t, T0: stat_card(t, T0 + d, x, y, label, v0, final, dur)
RUN = lambda i: "run"

# ======================= ХУК 0:00–0:47 =======================
S(0.0, "hallway", zombies=[Z(10, 820, 1000, 1, s0=60, s1=110, xs=(300, 1620))], ov=[PL("FIRE ALARM", 1650, 110, 0.0)], push=0.10)
S("hallway is full", "hallway", zombies=[Z(14, 760, 980, 2, s0=40, s1=95)], push=0.08, shk=1)
S("the wrong way", "hallway", zombies=[Z(6, 900, 1020, 3, s0=110, s1=150, xs=(300, 1600))], ov=[HT("slowly...", 1250, 260, 0.3, 90)], push=0.12)
S("with their arms", "close", bg="hallway", chars=[C(S5.ZCROWD[2], 800, act="zombie", emo="zombie"), C(S5.ZCROWD[5], 1450, y=1500, s=180, act="zombie", emo="zombie")],
  ov=[HT("arms out.", 1250, 940, 0.2, 80)])
S("mr dale", "hallway", chars=[C("dale", 960, 1020, 150, "zstand", "zombie", flip=True)], ov=[PK("MR. DALE, GYM TEACHER", 960, 150, 0.2)], push=0.15)
close("his eyes are", "dale", "zombie", "zstand", bg="hallway", x=960, s=290, y=1700, shk=1, ov=[BURST("!!", 1450, 300, 0.1, 120, "#ff6b6b")])
close("he doesnt say", "dale", "zombie2", "zstand", bg="hallway", ov=[HT("\"no running in the hall\"?", 1100, 940, 0.2, 64)])
close("it just groans", "dale", "zombie", "zombie", bg="hallway", ov=[BURST("UUUURGH", 1420, 320, 0.0, 100, "#7be07b")], shk=1)
S("everybody screams", "hallway", people=[P(14, 820, 1000, 4, ("scared",), RUN, s0=60, s1=110, dx=-260)], shk=1)
S("everybody runs", "hallway", people=[P(10, 860, 1020, 5, ("scared", "crying"), RUN, s0=80, s1=130, dx=420)], zombies=[Z(6, 760, 820, 6, s0=40, s1=50)])
close("except you", ZZ, "smug", "idle", bg="hallway", ov=[AURA(800, 560, 380, 0.1)])
close("because you noticed", ZZ, "focused", "think", bg="hallway", ov=[MATH(800, 300)])
S("theyre not following", "hallway", zombies=[Z(12, 780, 980, 7, s0=50, s1=100, dx=150)], chars=[C("jess", 520, 1000, 110, "scared", "scared")],
  ov=[PK("NOT YOU", 520, 340, 0.3, arrow=(0, 150))])
S("theyre following the", "hallway", zombies=[Z(12, 780, 980, 8, s0=50, s1=100, dx=200)], ov=[PK("THE ALARM", 1500, 300, 0.2, arrow=(0, -150)), BURST("RIIING", 1500, 160, 0.4, 70, "#ff6b6b")])
close("you pull out", ZZ, "smug", "hold", bg="hallway", propR=PH)
S("you set off", "shop", kind="toys", bench=False, chars=[C(ZZ, 760, 1010, 120, "hold", "focused", propR=PH)], ov=[PK("LOST & FOUND", 1300, 150, 0.2)])
S("42 phones", "card", title=[("42 ", "#ffd23f"), ("PHONES", "#ffffff")], sub="every alarm. at once.", size=150)
S("you drop them", "pool", chars=[C(ZZ, 1450, 760, 95, "point", "smug", flip=True)], alarm=True, ov=[BURST("RING! RING!", 600, 760, 0.3, 90, "#ffd23f")])
S("300 of them", "pool", zombies=[Z(22, 560, 900, 9, s0=60, s1=100, xs=(100, 1500))], water_cut=820, ov=[BT([("300 ", "#7be07b"), ("ZOMBIES", "#ffffff")], 960, 200, 0.4)])
S("most people have", "card", title=[("IQ: ", "#ffffff"), ("100", "#ff6b6b")], sub="most people", size=170)
close("you have infinite", ZZ, "smug", "idle", bg="pool", ov=[STAT("IQ", 100, "∞", 0.1, 1450, 300, 2.6), AURA(800, 560, 380, 0.0)])
S("and this is day", "city", tod="sunset", zombies=[Z(26, 680, 900, 10, s0=30, s1=60)], ov=[BT([("ZOMBIE ", "#7be07b"), ("APOCALYPSE", "#ffffff")], 960, 200, 0.2, 110), DAY(1)])
# ======================= Мия, мама =======================
S("your little sister", "hallway", alarm=False, chars=[C("mia", 1000, 1010, 110, "hold", "scared"), C(ZZ, 1300, 1010, 120, "idle", "worried", flip=True)], ov=[PK("MIA, 7", 1000, 150, 0.3)])
close("holding her stuffed", "mia", "crying", "hold", bg="hallway", ov=[PK("MR. BUTTONS", 1350, 300, 0.4)])
close("she asks where", "mia", "sobbing", "talk", bg="hallway", ov=[BU("Where's Mom?", 1350, 330, 0.2, 56)])
S("mom is a nurse", "card", title=[("MOM: ", "#ffffff"), ("NURSE", "#7df9ff")], sub="hospital · other side of the city", size=130)
close("you tell mia", ZZ, "kind", "talk", bg="hallway", ov=[BU("I'll find her.", 1360, 330, 0.2, 54)])
close("you dont know how", ZZ, "worried", "idle", bg="hallway", ov=[HT("you don't know how.", 1100, 940, 0.2, 70)])
close("thats never happened", ZZ, "shocked", "idle", bg="hallway", ov=[HT("first time ever.", 1150, 940, 0.3, 70)])
# ======================= «Сначала круто» =======================
S("at first its amazing", "city", tod="day", people=[P(18, 700, 880, 11, ("happy", "determined"), RUN, s0=40, s1=60, dx=200)], chars=[C(ZZ, 400, 960, 90, "run", "determined", x1=1100, tw=2.0, then="point")],
  ov=[HT("at first, it's amazing.", 1050, 230, 0.2, 76)])
S("you get 40 kids", "city", tod="day", people=[P(20, 720, 900, 12, ("happy",), RUN, s0=40, s1=60, dx=260)], ov=[BT([("40 ", "#ffd23f"), ("KIDS", "#ffffff")], 960, 200, 0.2), PL("11 MINUTES", 1600, 360, 0.6)])
S("you know the route", "citymap", ov=[HT("every bus map. memorized.", 1000, 980, 0.3, 66, "#b0412e")])
S("just in case", "close", bg="city", bgp=dict(tod="day"), chars=[C(ZZ, 800, act="idle", emo="smug")], ov=[HT("just in case.", 1150, 940, 0.0, 76)])
S("the mall has three", "mall", people=[P(16, 820, 1000, 13, ("happy", "shocked"), s0=50, s1=70)], ov=[BT([("THE ", "#ffffff"), ("MEGAMALL", "#ffd23f")], 960, 160, 0.2)], push=0.08)
S("everybody wants to barricade", "shop", kind="dock", chars=[C("brody", 700, 1010, 130, "push", "determined"), C("jess", 1200, 1010, 120, "push", "worried")],
  ov=[HT("barricade!", 1300, 260, 0.2, 90)])
S("you walk to the control", "shop", kind="control", chars=[C(ZZ, 960, 1060, 140, "point", "focused")], ov=[PK("ESCALATORS: DOWN ONLY", 960, 150, 0.6)])
S("zombies can walk", "mall", escal="down", chars=[C(S5.ZCROWD[1], 860, 720, 60, "zombie", "zombie")], ov=[HT("they can walk...", 1300, 260, 0.2, 76)], push=0.10, fx=900, fy=640)
S("they just keep walking", "close", bg="mall", bgp=dict(escal="down"), chars=[C(S5.ZCROWD[3], 800, act="zombie", emo="zombie")], ov=[HT("...forever.", 1200, 940, 0.4, 84)])
S("coach brody watches", "mall", escal="down", chars=[C(S5.ZCROWD[1], 860, 720, 60, "zombie", "zombie"), C("brody", 1400, 1010, 130, "cross", "suspicious", flip=True)], ov=[PK("COACH BRODY", 1400, 330, 0.3), PL("10 MINUTES", 1600, 120, 0.8)])
close("then he looks at you", "brody", "shocked", "idle", look=(-8, 0))
close("then he looks at the", "brody", "suspicious", "idle", look=(8, 2))
S("you turn the toy store", "shop", kind="toys", chars=[C(ZZ, 960, 1060, 140, "hold", "focused")], ov=[PK("WORKSHOP", 960, 150, 0.3)])
S("by tuesday", "card", title=[("4 RC CARS ", "#ffffff"), ("+ 1 KARAOKE", "#ffd23f")], sub="= a drone", size=100)
S("it flies over", "city", tod="day", drone=(300, 1500), zombies=[Z(18, 700, 900, 14, s0=34, s1=56, dx=180)], ov=[HT("♪ ice cream truck song ♪", 980, 220, 0.3, 64)])
S("every zombie in a mile", "city", tod="sunset", river=True, drone=(900, 1700), zombies=[Z(24, 780, 900, 15, s0=34, s1=48, dx=220)], ov=[BURST("SPLASH", 1500, 680, 0.8, 90, "#7df9ff")])
S("the candy store", "shop", kind="candy", chars=[C(ZZ, 960, 1060, 130, "hold", "smug")], ov=[BT([("60 KG ", "#ffd23f"), ("HONEY", "#ffffff")], 960, 200, 0.2)])
S("honey never goes bad", "card", title=[("HONEY ", "#ffd23f"), ("NEVER SPOILS", "#ffffff")], sub="3,000-year-old honey from Egyptian tombs", size=100)
S("you put the honey", "shop", kind="candy", chars=[C(ZZ, 760, 1010, 120, "carry", "focused", x1=1300, tw=2.5)], ov=[PK("TOP FLOOR · LOCKED", 960, 150, 0.6)])
S("everybody else thinks", "mall", people=[P(16, 840, 1000, 16, ("laughing", "happy"), lambda i: "laugh" if i % 2 else "idle", s0=50, s1=72)], ov=[HT("they're eating the pizza.", 1000, 230, 0.6, 70)])
S("on day four", "close", bg="mall", chars=[C("pizza", 800, act="shrug", emo="worried")], ov=[DAY(4), PK("PIZZA: 0", 1350, 300, 0.3)])
S("on day five", "mall", people=[P(16, 840, 1000, 17, ("inlove", "happy"), lambda i: "cheer", s0=50, s1=72)], ov=[DAY(5), BT([("HONEY ", "#ffd23f"), ("❤", "#ff6b9a")], 960, 200, 0.3, 140)])
S("mias rabbit loses", "mall", escal="down", chars=[C("mia", 900, 1010, 110, "cry", "sobbing")], ov=[PK("MR. BUTTONS' EAR", 960, 150, 0.3)])
close("you sew it back", ZZ, "focused", "hold", bg="shop", bgp=dict(kind="toys"), ov=[PL("9 SECONDS", 1600, 140, 0.6)])
close("mia says its", "mia", "inlove", "hold", ov=[BU("Best thing you ever did!", 1300, 330, 0.3, 46)])
close("youve built a drone", ZZ, "shocked", "idle", ov=[HT("a drone. 40 lives.", 1100, 940, 0.2, 70)])
close("she means the rabbit", "mia", "happy", "hold", ov=[HT("she means the rabbit.", 1150, 940, 0.2, 70)])
# ======================= «Потом больше» =======================
S("then it gets bigger", "card", title=[("THEN IT GETS ", "#ffffff"), ("BIGGER", "#ffd23f")], size=130)
S("every night you listen", "radio", glow=0.7, chars=[C(ZZ, 1700, 1250, 120, "idle", "focused")], ov=[HT("every night.", 300, 230, 0.2, 76)])
S("on day eight", "radio", glow=1.0, text="HOSPITAL EVACUATED TO THE STADIUM.", ov=[DAY(8)])
S("survivors only", "stadium", tod="day", people=[P(14, 700, 860, 18, ("tired", "worried"), s0=36, s1=48)], ov=[HT("doctors & nurses on the field", 980, 960, 0.3, 64)])
close("mom is at the stadium", ZZ, "determined", "idle", bg="shop", bgp=dict(kind="control"), ov=[AURA(800, 560, 380, 0.2)])
S("12 kilometers", "citymap", dist="12 km")
S("about 9000", "city", tod="sunset", zombies=[Z(40, 660, 1000, 19, s0=26, s1=70)], ov=[BT([("9,000 ", "#7be07b"), ("ZOMBIES", "#ffffff")], 960, 200, 0.1)], push=0.08)
close("youll need more", ZZ, "focused", "think", bg="mall", ov=[HT("you need more than 40.", 1100, 940, 0.2, 66)])
S("so you make", "roof", tod="sunset", speaker=True, chars=[C(ZZ, 900, 1010, 120, "point", "determined")], ov=[HT("a lighthouse.", 1150, 260, 0.6, 84)])
S("you put the karaoke", "roof", tod="night", speaker=True, chars=[C(ZZ, 700, 1010, 120, "speaker", "determined")], ov=[BU("SAFE ZONE. MEGAMALL.", 1300, 300, 0.4, 50)])
S("they come", "shop", kind="dock", door_open=0.9, people=[P(16, 760, 980, 20, ("tired", "happy", "crying"), lambda i: "walk", s0=50, s1=80, dx=60)], ov=[HT("they come.", 1300, 240, 0.0, 90)])
S("a pizza delivery", "shop", kind="dock", door_open=0.9, chars=[C("pizza", 800, 1040, 130, "hold", "happy", propR=S4.A.juicebox() if False else "")], ov=[PK("STILL HOLDING A PIZZA", 800, 150, 0.3)])
S("a girl named jess", "mall", chars=[C("jess", 300, 1010, 120, "skate", "smug", x1=1400, tw=2.8)], ov=[PK("JESS · NO FEAR", 1200, 150, 0.4)])
S("a man in a suit", "close", bg="mall", chars=[C("fenwick", 800, act="talk", emo="smug")], ov=[PK("MR. FENWICK · \"LAWYER\"", 1350, 300, 0.3)])
close("where the wifi", "fenwick", "annoyed", "talk", ov=[BU("Where's the Wi-Fi?", 1350, 330, 0.0, 52)])
S("by day 20", "mall", people=[P(34, 820, 1020, 21, ("happy", "kind", "tired"), s0=40, s1=70)], ov=[DAY(20), BT([("400 ", "#ffd23f"), ("PEOPLE", "#ffffff")], 960, 160, 0.3)], push=0.08)
S("you give everybody", "mall", people=[P(20, 840, 1000, 22, ("focused",), lambda i: "carry" if i % 2 else "walk", s0=50, s1=72, dx=60)], chars=[C(ZZ, 960, 1040, 130, "point", "determined")])
S("the ice rink becomes", "rink", people=[P(6, 700, 900, 23, ("focused",), lambda i: "carry", s0=50, s1=70, dx=40)], ov=[PK("ICE RINK → FREEZER", 960, 150, 0.2)])
S("the fountain becomes", "mall", ov=[PK("FOUNTAIN → WATER TANK", 960, 150, 0.2)], people=[P(8, 860, 1000, 24, ("kind",), s0=56, s1=72)])
S("the movie theater", "theater", n=34, ov=[PK("CINEMA → BEDROOM", 960, 120, 0.3)])
S("and every night", "theater", n=34, emos=("sleepy", "kind"), ov=[HT("same movie. every night.", 1000, 980, 0.4, 66)])
S("by day 30", "theater", n=34, emos=("laughing", "happy"), act=lambda i: "laugh" if i % 2 else "talk", ov=[DAY(30), HT("everybody knows every word.", 1000, 980, 0.3, 62)])
two_t = at("coach brody stops")
S(two_t, "mall", chars=[C("brody", 760, 1010, 130, "talk", "kind", look=(6, 2)), C(ZZ, 1180, 1010, 120, "idle", "shocked", flip=True)], ov=[BU("...kid.", 760, 160, 0.2, 50)])
close("he calls you boss", "brody", "happy", "point", ov=[BU("Boss.", 1360, 330, 0.0, 64)])
S("you find out", "city", tod="cold", zombies=[Z(14, 700, 900, 25, act="zfrozen", s0=40, s1=64)], ov=[HT("cold slows them down", 1000, 230, 0.4, 70)])
S("below five degrees", "card", title=[("BELOW ", "#ffffff"), ("5°C", "#7df9ff")], sub="they barely move", size=150)
close("so you figure out", ZZ, "focused", "think", bg="shop", bgp=dict(kind="control"), ov=[PK("FIRST COLD NIGHT: 11 DAYS", 1300, 150, 0.4), MATH(800, 300)])
S("thats the night", "citymap", dist="12 km", ov=[HT("cross the city.", 1000, 980, 0.3, 80, "#b0412e")])
# ======================= Поворот: правила =======================
S("but 400 people", "mall", people=[P(30, 820, 1020, 26, ("annoyed", "angry", "tired"), lambda i: "shout" if i % 4 == 0 else "cross", s0=40, s1=70)], ov=[HT("400 people can't all be right.", 980, 230, 0.4, 62)])
S("somebody leaves the", "shop", kind="dock", door_open=0.5, zombies=[Z(2, 900, 1000, 27, s0=90, s1=110, xs=(700, 1200), dx=60)], shk=1, ov=[BURST("OPEN!", 1500, 300, 0.2, 100, "#ff6b6b")])
S("two zombies get in", "mall", zombies=[Z(2, 900, 980, 28, s0=70, s1=80, xs=(800, 1100))], people=[P(14, 840, 1000, 29, ("scared",), RUN, s0=50, s1=70, dx=-300)], shk=1)
S("nobody gets hurt", "mall", night=True, drone=None, chars=[C(ZZ, 400, 1010, 110, "speaker", "tired", x1=1300, tw=4.0), C(S5.ZCROWD[4], 150, 1000, 100, "zombie", "zombie", x1=1050, tw=4.0), C(S5.ZCROWD[7], 0, 1000, 100, "zombie", "zombie", x1=900, tw=4.0)],
  ov=[HT("all night.", 1100, 230, 0.4, 84)])
S("so you make rules", "card", title=[("RULES", "#ff6b6b")], size=200)
S("nobody goes out", "mall", people=[P(18, 840, 1000, 30, ("annoyed", "tired"), s0=50, s1=70)], chars=[C(ZZ, 960, 1040, 130, "point", "determined")], ov=[PL("1. NOBODY GOES OUT", 960, 160, 0.1, 50)])
S("everybody eats the same", "mall", people=[P(14, 860, 1000, 31, ("tired",), lambda i: "walk", s0=56, s1=72, dx=40)], ov=[PL("2. SAME FOOD, TO THE GRAM", 960, 160, 0.1, 50)])
S("every door gets locked", "shop", kind="dock", chars=[C(ZZ, 960, 1040, 130, "hold", "focused")], ov=[PL("3. LOCKED AT 6", 960, 160, 0.1, 50)])
close("you put the keys", ZZ, "determined", "hold", ov=[PK("KEYS", 1300, 400, 0.4, arrow=(-300, 150))])
S("the rules work", "mall", night=True, people=[P(16, 840, 1000, 32, ("sleepy", "tired"), s0=50, s1=70)], ov=[HT("the rules work.", 1050, 230, 0.2, 76)])
S("on day 32", "cctv", sub=dict(kind="dock", people=[P(6, 840, 960, 33, ("scared", "tired"), s0=70, s1=90, xs=(500, 1400))]), stamp="DAY 32  18:07", ov=[DAY(32)])
close("you look at them", ZZ, "focused", "idle", bg="shop", bgp=dict(kind="control"))
S("one of them is limping", "cctv", sub=dict(kind="dock", chars=[C(S4.CROWD[6], 960, 960, 100, "walk", "worried")]), stamp="DAY 32  18:08", ov=[PK("LIMPING", 960, 150, 0.3, arrow=(0, 200))], push=0.15)
S("you know the numbers", "card", title=[("1 BITE = ", "#ffffff"), ("20 MIN", "#ff6b6b")], sub="if you're wrong: 400 people", size=110)
close("you dont open the door", ZZ, "annoyed", "cross", bg="shop", bgp=dict(kind="control"), ov=[HT("you don't open the door.", 1100, 940, 0.3, 64)])
S("in the morning", "shop", kind="dock", door_open=0.9, ov=[HT("gone.", 1300, 260, 0.4, 100)], push=0.10)
close("youll never know", ZZ, "worried", "idle", bg="shop", bgp=dict(kind="dock"), ov=[HT("bite... or twisted ankle?", 1050, 940, 0.3, 62)])
S("mia doesnt talk", "mall", night=True, chars=[C("mia", 700, 1010, 110, "cross", "annoyed", flip=True), C(ZZ, 1250, 1010, 120, "idle", "worried", flip=True)], ov=[PL("2 DAYS", 1600, 120, 0.4)])
close("then she says it", "mia", "angry", "talk", bgp=dict(night=True), ov=[BU("You look at people like they're math.", 1250, 320, 0.6, 40)])
S("you start keeping", "card", title=[("THE ", "#ffffff"), ("LIST", "#ff6b6b")], sub="useful · eats too much · asks too many questions", size=150)
close("mr fenwick is on", "fenwick", "worried", "idle", ov=[PK("WRONG SIDE OF THE LIST", 1350, 300, 0.3)])
S("you stop watching", "theater", n=30, emos=("laughing", "happy"), act=lambda i: "laugh" if i % 2 else "idle", chars=[C(ZZ, 1700, 1040, 130, "walk", "tired", x1=2200, tw=2.5)])
S("jess asks you", "roof", tod="night", chars=[C("jess", 760, 1010, 120, "talk", "worried", look=(6, 2)), C(ZZ, 1180, 1010, 120, "idle", "annoyed", flip=True)], ov=[BU("Are you scared?", 760, 160, 0.3, 48)])
close("you tell her fear", ZZ, "annoyed", "talk", bg="roof", bgp=dict(tod="night"), ov=[BU("Fear is a slow calculation.", 1300, 320, 0.3, 44)])
close("she says that", "jess", "sobbing", "talk", bg="roof", bgp=dict(tod="night"), ov=[HT("the saddest thing she's ever heard.", 1000, 940, 0.3, 56)])
# ======================= Холодная ночь, план =======================
S("on day 41", "city", tod="cold", zombies=[Z(26, 680, 960, 34, act="zfrozen", s0=30, s1=70)], ov=[DAY(41), PL("3°C", 1600, 230, 0.4, 60)])
S("the zombies are standing", "city", tod="cold", bridge=True, zombies=[Z(14, 700, 820, 35, act="zfrozen", s0=40, s1=56)], ov=[HT("like statues.", 1100, 230, 0.6, 84)], push=0.08)
close("you have a plan", ZZ, "smug", "point", bg="shop", bgp=dict(kind="control"), ov=[AURA(800, 560, 380, 0.2), HT("the best plan ever made.", 1050, 940, 0.8, 62)])
S("12 kilometers four", "citymap", dist="12 km", ov=[PL("40 VOLUNTEERS · 4 HOURS", 960, 160, 0.3, 40)])
S("everybody else stays", "theater", n=30, emos=("worried", "sleepy"))
close("she says shes coming", "mia", "determined", "talk", bg="theater", ov=[BU("I'm coming!", 1350, 330, 0.0, 56)])
close("you say no", ZZ, "annoyed", "talk", bg="theater", ov=[BU("No.", 1380, 330, 0.0, 64)])
close("she says mom is", "mia", "crying", "talk", bg="theater", ov=[BU("She's my mom too!", 1340, 330, 0.0, 52)])
S("you lock the door", "theater", n=20, emos=("shocked",), chars=[C(ZZ, 1500, 1060, 140, "hold", "tired", flip=True)], ov=[BURST("CLICK", 1500, 360, 0.6, 80, "#ffd23f")], shk=1)
close("you tell yourself", ZZ, "worried", "idle", bg="theater", ov=[HT("you've done the math.", 1100, 940, 0.8, 70)])
# ======================= Катастрофа =======================
S("halfway across", "city", tod="cold", bridge=True, people=[P(12, 900, 1000, 36, ("focused", "worried"), lambda i: "walk", s0=60, s1=80, dx=60)], zombies=[Z(10, 700, 800, 37, act="zfrozen", s0=36, s1=48)],
  ov=[PL("BRIDGE 2", 1600, 120, 0.2)])
S("the radio crackles", "close", bg="city", bgp=dict(tod="cold", bridge=True), chars=[C(ZZ, 800, act="hold", emo="shocked", propR=PH)], ov=[BURST("KSSHH", 1400, 300, 0.1, 90, "#7df9ff")])
S("the power just went", "mall", dark=1.0, ov=[BU("The power's out!", 960, 300, 0.1, 54)], shk=1)
S("the doors are electric", "shop", kind="dock", door_open=0.0, ov=[BURST("CLACK", 1300, 300, 0.2, 90, "#ff6b6b")], push=0.1)
S("every lock in", "mall", dark=0.8, flash=True, ov=[HT("every lock. open.", 1050, 230, 0.2, 80)])
S("and its warming up", "card", title=[("6°C", "#ffd23f")], sub="7°C...", size=180)
S("the zombies start", "city", tod="cold", bridge=True, zombies=[Z(14, 700, 860, 38, act="zombie", s0=40, s1=70)], ov=[BURST("THEY MOVE", 1400, 300, 0.3, 90, "#7be07b")], shk=1)
S("you turn around", "city", tod="cold", bridge=True, people=[P(12, 900, 1000, 39, ("shocked", "scared"), s0=60, s1=80)], push=0.1)
S("the mall is dark", "city", tod="night", cars=False, ov=[HT("the mall is dark.", 1050, 230, 0.2, 80)], zombies=[Z(10, 700, 760, 40, s0=26, s1=34)])
S("you can hear them", "mall", dark=0.9, flash=True, zombies=[Z(20, 600, 900, 41, s0=40, s1=70)], ov=[HT("hundreds.", 1300, 230, 0.6, 90)], shk=1)
S("the escalators are off", "mall", dark=0.6, escal="off", chars=[C(S5.ZCROWD[2], 800, 700, 60, "zombie", "zombie", x1=900, tw=3), C(S5.ZCROWD[6], 1180, 700, 60, "zombie", "zombie", x1=1080, tw=3)], ov=[HT("they can climb.", 1100, 230, 0.6, 84)])
close("you know exactly how many", ZZ, "worried", "idle", bg="city", bgp=dict(tod="cold", bridge=True), ov=[MATH(800, 300)])
close("you dont know where", ZZ, "scared", "scared", bg="city", bgp=dict(tod="cold", bridge=True), ov=[HT("where is Mia?", 1150, 940, 0.2, 80)], shk=1)
S("for the first time", "card", title=[("THE MATH ", "#ffffff"), ("DOESN'T HELP", "#ff6b6b")], size=110)
# ======================= Кульминация =======================
S("then you hear it", "city", tod="night", cars=False, ov=[HT("from the roof...", 1050, 230, 0.6, 80)], push=0.12, fy=300)
S("the ice cream truck", "close", bg="city", bgp=dict(tod="night"), chars=[C(ZZ, 800, act="idle", emo="shocked")], ov=[HT("♪ ice cream truck song ♪", 1050, 940, 0.0, 62)])
S("every zombie in the mall", "mall", dark=0.6, zombies=[Z(18, 700, 900, 42, act="zstand", s0=40, s1=64)], ov=[HT("stops.", 1300, 230, 0.3, 90)])
S("and starts walking up", "mall", dark=0.6, escal="off", zombies=[Z(16, 640, 900, 43, s0=40, s1=64, dx=-60)], ov=[PK("GOING UP", 960, 150, 0.2)])
S("somebody is up there", "roof", tod="night", speaker=False, chars=[C("mia", 960, 1010, 90, "speaker", "determined")], push=0.06, fx=960, fy=700, ov=[HT("somebody small.", 1200, 260, 1.2, 76)])
S("you run up", "mall", dark=0.5, chars=[C(ZZ, 400, 1010, 120, "run", "determined", x1=1500, tw=1.6)], ov=[PL("9 FLOORS", 1600, 120, 0.3)])
S("on the roof mia", "roof", tod="night", chars=[C("mia", 900, 1010, 110, "speaker", "determined")], ov=[AURA(900, 640, 200, 0.3)])
close("mr buttons is in", "mia", "determined", "speaker", bg="roof", bgp=dict(tod="night"), ov=[PK("MR. BUTTONS", 1300, 150, 0.2)])
S("behind her mr fenwick", "roof", tod="night", chars=[C("mia", 760, 1010, 110, "speaker", "determined"), C("fenwick", 1450, 1010, 110, "push", "scared", flip=True)], ov=[PK("HOLDING THE DOOR", 1450, 150, 0.6)], shk=1)
S("every zombie in the building", "mall", dark=0.6, zombies=[Z(24, 600, 900, 44, s0=36, s1=60)], ov=[HT("all on the stairs.", 1050, 230, 0.3, 76)])
S("and every person", "city", tod="night", people=[P(34, 760, 1000, 45, ("happy", "shocked", "crying"), s0=36, s1=60)], ov=[HT("everyone. safe.", 1050, 230, 0.3, 84)])
close("mia says she got", "mia", "smug", "talk", bg="roof", bgp=dict(tod="night"), ov=[BU("He picked the lock!", 1340, 330, 0.6, 50)])
close("he says he wasnt", "fenwick", "blushing", "talk", bg="roof", bgp=dict(tod="night"), ov=[BU("I'm not a lawyer. I'm a locksmith.", 1280, 320, 0.2, 40)])
close("he just wanted", "fenwick", "crying", "idle", bg="roof", bgp=dict(tod="night"), ov=[HT("he wanted people to like him.", 1050, 940, 0.2, 60)])
S("the roof door is shaking", "roof", tod="night", chars=[C("fenwick", 1450, 1010, 110, "push", "scared", flip=True)], ov=[PL("4 MINUTES", 960, 160, 0.4, 56)], shk=1)
close("you look at the drone", ZZ, "worried", "idle", bg="roof", bgp=dict(tod="night"), look=(-8, 0))
close("you look at the people", ZZ, "worried", "idle", bg="city", bgp=dict(tod="night"), look=(8, 2))
close("and for the first time", ZZ, "kind", "idle", bg="roof", bgp=dict(tod="night"), ov=[HT("you don't calculate.", 1100, 940, 0.3, 66)])
close("who's got a plan", ZZ, "determined", "shout", bg="roof", bgp=dict(tod="night"), ov=[BU("Who's got a plan?", 1340, 320, 0.0, 54)])
S("jess skates down", "city", tod="night", chars=[C("jess", 200, 960, 120, "skate", "smug", x1=1700, tw=2.4)], zombies=[Z(10, 700, 860, 46, s0=40, s1=60, dx=260)], ov=[HT("♪♪♪", 1500, 300, 0.3, 90)])
S("coach brody drives", "mall", dark=0.4, chars=[C("brody", 300, 1000, 130, "push", "furious", x1=1400, tw=2.2)], ov=[PK("ICE MACHINE", 960, 150, 0.3)], shk=1)
close("the pizza guy remembers", "pizza", "happy", "point", bg="mall", bgp=dict(dark=0.5), ov=[PK("SECRET STAIRWAY", 1350, 300, 0.4)])
S("400 people do things", "city", tod="night", people=[P(30, 760, 1000, 47, ("determined", "happy"), lambda i: ["run", "carry", "point", "push"][i % 4], s0=36, s1=60)], ov=[HT("things you never thought of.", 1000, 230, 0.4, 64)])
S("the zombies follow", "rink", zombies=[Z(20, 620, 900, 48, s0=40, s1=64, dx=80)], ov=[HT("into the ice rink.", 1050, 230, 0.4, 76)])
S("brody locks the doors", "rink", zombies=[Z(20, 620, 900, 49, act="zfrozen", s0=40, s1=64)], ov=[PL("-5°C", 1600, 160, 0.4, 70), BURST("CLUNK", 400, 300, 0.1, 80, "#ffd23f")])
S("nobody gets hurt", "city", tod="night", people=[P(30, 760, 1000, 50, ("happy", "laughing"), lambda i: "cheer", s0=36, s1=60)], ov=[BURST("YEAH!", 1450, 300, 0.2)])
# ======================= Финал =======================
S("on day 42", "city", tod="dawn", bridge=True, people=[P(30, 860, 1010, 51, ("happy", "kind", "tired"), lambda i: "walk", s0=50, s1=80, dx=80)], ov=[DAY(42), HT("together.", 1100, 230, 0.6, 84)])
S("12 kilometers four bridges", "citymap", dist="12 km", ov=[HT("everybody's plan.", 1000, 980, 0.4, 80, "#2a5a8a")])
S("at the stadium gate", "stadium", tod="dawn", chars=[C("mom2", 960, 1010, 130, "idle", "shocked")], people=[P(10, 740, 880, 52, ("kind", "tired"), s0=40, s1=54)], ov=[PK("BLUE SCRUBS", 960, 150, 0.4)])
S("mia gets there first", "stadium", tod="dawn", chars=[C("mia", 200, 1010, 110, "run", "happy", x1=820, tw=1.4, then="hug"), C("mom2", 1000, 1010, 130, "hug", "crying", flip=True)])
S("mom hugs you", "close", bg="stadium", bgp=dict(tod="dawn"), chars=[C("mom2", 1100, act="hug", emo="crying"), C(ZZ, 700, act="hug", emo="sobbing")], ov=[BURST("CLINK", 1500, 800, 1.6, 70, "#ffd23f")])
close("you dont pick them up", ZZ, "happy", "idle", bg="stadium", bgp=dict(tod="dawn"), ov=[HT("you don't pick them up.", 1100, 940, 0.2, 66)])
S("the stadium becomes", "stadium", tod="day", people=[P(30, 700, 1000, 53, ("happy", "kind"), s0=36, s1=60)], ov=[BT([("NEW ", "#ffffff"), ("SAFE ZONE", "#7be07b")], 960, 160, 0.3)])
S("there are rules", "stadium", tod="day", people=[P(30, 740, 1000, 54, ("happy",), lambda i: "cheer" if i % 2 else "idle", s0=36, s1=60)], ov=[HT("they vote now.", 1050, 230, 0.6, 80)])
S("fenwick teaches", "close", bg="stadium", bgp=dict(tod="day"), chars=[C("fenwick", 800, act="talk", emo="happy")], ov=[PK("LOCKPICKING 101", 1350, 300, 0.3)])
S("coach brody starts", "rink", zombies=[Z(10, 640, 820, 55, act="zfrozen", s0=40, s1=56)], chars=[C("brody", 800, 1010, 120, "cheer", "laughing"), C("jess", 1200, 1010, 110, "cheer", "happy")], ov=[PK("ICE HOCKEY", 960, 150, 0.3)])
S("they never lose", "rink", zombies=[Z(10, 640, 820, 55, act="zfrozen", s0=40, s1=56)], ov=[BT([("100 ", "#ffd23f"), ("- 0", "#ffffff")], 960, 200, 0.2), HT("the other team never moves.", 1000, 980, 1.0, 62)])
S("every night the whole", "theater", n=34, emos=("laughing", "happy"), act=lambda i: "laugh" if i % 3 == 0 else "idle", chars=[C(ZZ, 960, 1060, 130, "laugh", "laughing")])
close("you still know", ZZ, "happy", "idle", bg="theater", ov=[HT("you watch it anyway.", 1100, 940, 0.8, 66)])
S("on day 50", "stadium", tod="night", ov=[DAY(50)], people=[P(6, 860, 980, 56, ("tired", "worried"), s0=70, s1=90, xs=(500, 1400))])
S("one of them is limping", "stadium", tod="night", chars=[C(S4.CROWD[6], 960, 1010, 120, "walk", "worried")], ov=[PK("LIMPING", 960, 150, 0.3)])
close("you open the door", ZZ, "kind", "point", bg="stadium", bgp=dict(tod="night"), ov=[HT("you open the door.", 1100, 940, 0.0, 70)])
S("its a twisted ankle", "stadium", tod="night", chars=[C(S4.CROWD[6], 900, 1010, 120, "laugh", "laughing"), C(ZZ, 1250, 1010, 120, "laugh", "happy", flip=True)], ov=[HT("a twisted ankle.", 1050, 260, 0.2, 84)])
close("mia asks you", "mia", "suspicious", "talk", bg="stadium", bgp=dict(tod="dawn"), ov=[BU("Still the smartest person in the world?", 1250, 320, 0.2, 40)])
close("you say probably", ZZ, "smug", "talk", bg="stadium", bgp=dict(tod="dawn"), ov=[BU("Probably.", 1360, 330, 0.0, 56)])
close("she says that", "mia", "happy", "talk", bg="stadium", bgp=dict(tod="dawn"), ov=[BU("As long as you're not the only one.", 1260, 320, 0.2, 40)])
S("so would you want", "card", title=[("∞ ", "#ffd23f"), ("IQ", "#b49bff")], sub="in a zombie apocalypse?", size=200)
SH.sort(key=lambda s: s["t0"])
# длинные планы (>4.4 с) режем на «пунч-ин»: тот же момент, другой ракурс, время сцены продолжается
_ext = []
for _i, _s in enumerate(SH):
    _T1 = SH[_i + 1]["t0"] if _i + 1 < len(SH) else DUR
    _g = _T1 - _s["t0"]
    if _g > 4.4:
        _k = int(_g // 2.6)
        for _m in range(1, _k + 1):
            _c = dict(_s); _c["off"] = _g * _m / (_k + 1); _c["t0"] = _s["t0"] + _c["off"]; _c["T0o"] = _s["t0"]; _c["dur_o"] = _g
            _c["push"] = 0.04
            if _m % 2:  # крупнее, сдвиг к центру действия
                _c["zoom0"] = 1.22; _c["cx"] = _s["cx"] + (-140 if (_i % 2) else 140); _c["cy"] = min(640, _s["cy"] + 40)
            else:
                _c["zoom0"] = 1.0
            _ext.append(_c)
        _s["dur_o"] = _g
SH.extend(_ext)
SH.sort(key=lambda s: s["t0"])
STARTS = [s["t0"] for s in SH]

def frame(t):
    i = max(0, bisect.bisect_right(STARTS, t) - 1)
    s = SH[i]; T0 = s["t0"]; T1 = SH[i + 1]["t0"] if i + 1 < len(SH) else DUR
    dur = T1 - T0; lt = t - T0
    off = s.get("off", 0.0); T0o = s.get("T0o", T0)
    sdur = s.get("dur_o", dur)
    S4.NOW[0] = t; K4.V3.NOW[0] = t
    rig._uid[0] = 0
    p = dict(s["p"]); p["_dur"] = sdur
    defs, body = S4.SCENES[s["scene"]](lt + off, sdur, p)
    if s["scene"] != "aerial":
        q = ease(clamp(lt / max(0.5, dur)))
        z = s.get("zoom0", 1.02) + s["push"] * q
        sx, sy = shake(t, T0, 14, decay=5, freq=34) if s["shk"] else (0, 0)
        body = cam(body, z, s["cx"], s["cy"], sx, sy)
    ov = "".join(f(t, T0o) for f in s["ov"])
    dx = 5 * math.sin(t * 0.9) + 2 * math.sin(t * 2.3); dy = 4 * math.sin(t * 1.1 + 1) + 2 * math.sin(t * 2.9)
    vig = ('<radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset=".6" stop-color="#000" stop-opacity="0"/>'
           '<stop offset="1" stop-color="#0a0d18" stop-opacity=".42"/></radialGradient>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<defs>{rig.DEFS}{A.AIR_DEFS}{I.DEFS}{S5.CCTV_DEF}{vig}{defs}</defs><rect width="{W}" height="{H}" fill="#000"/>'
            f'<g transform="translate({W/2+dx:.1f},{H/2+dy:.1f}) scale(1.015) translate({-W/2},{-H/2})">{body}</g>'
            f'{ov}<rect width="{W}" height="{H}" fill="url(#vig)"/></svg>')

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    n = int(DUR * FPS)
    a = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    b = int(sys.argv[4]) if len(sys.argv) > 4 else n - 1
    k = 0
    for i in range(a, min(b, n - 1) + 1):
        open(os.path.join(out, f"{k:05d}.svg"), "w").write(frame(i / FPS)); k += 1
