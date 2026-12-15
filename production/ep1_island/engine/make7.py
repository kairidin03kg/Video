"""Эпизод 4 — «What If You Had Infinite IQ but Had to Hide It?» (~9.5 мин, озвучка Kokoro).
Планы привязаны к предложениям озвучки (lines.json: точные тайминги каждого предложения)."""
import json, math, os, sys, bisect
import make4 as K4
import make5 as K5          # сцены эп.2 (closeup2, people, …)
import rig
import scenes4 as S4
import scenes5 as S5
import scenes6 as S6
import scenes7 as S7
import assets2 as A
import island3 as I
from make import W, H, FPS, clamp, ease, lerp, shake, cam
from make4 import HT, BT, PL, PK, BU, BURST, AURA, MATH, stat_card

HERE = os.path.dirname(os.path.abspath(__file__))
LINES = json.load(open(os.path.join(HERE, "../../ep4_hide/audio/lines.json")))
DUR = round(LINES[-1]["end"] + 2.5, 2)
CUR = [0]
MISS = []
def at(spec, back=0.06):
    """'фраза' → начало предложения с фразой; 'фраза|слово' → момент слова внутри предложения."""
    sub, _, word = spec.partition("|")
    for k in range(CUR[0], len(LINES)):
        tx = LINES[k]["text"]
        if sub.lower() in tx.lower():
            CUR[0] = k
            t = LINES[k]["start"]
            if word:
                j = tx.lower().find(word.lower())
                if j > 0: t += (LINES[k]["end"] - LINES[k]["start"]) * j / max(1, len(tx))
            return max(0.0, t - back)
    MISS.append(spec)
    return LINES[min(CUR[0] + 1, len(LINES) - 1)]["start"]

SH = []
def S(t0, scene, ov=(), push=0.05, fx=960, fy=540, shk=0, **p):
    if isinstance(t0, str): t0 = at(t0)
    SH.append(dict(t0=t0, scene=scene, p=p, ov=list(ov), push=push, cx=fx, cy=fy, shk=shk))
def C(c, x, y=None, s=None, act="idle", emo="happy", **k):
    d = dict(c=c, x=x, act=act, emo=emo); d.update(k)
    if s is not None:   # эп.4: крупнее персонажи в общих планах (лица читаются на телефоне)
        s = s * (1.35 if rig.CHAR.get(c, {}).get("kid") else 1.12)
    if y is not None: d["y"] = y
    if s is not None: d["s"] = s
    return d
def close(t0, who, emo, act="talk", x=800, bg="jungle", bgp=None, ov=(), shk=0, **k):
    S(t0, "close", ov=ov, push=0.06, shk=shk, bg=bg, bgp=dict(bgp or {}), chars=[C(who, x, emo=emo, act=act, **k)])
def T(n, y0, y1, seed, emos=("happy", "kind"), act=None, s0=30, s1=46, xs=(80, 1840), dx=0.0):
    return dict(n=n, y0=y0, y1=y1, seed=seed, emos=emos, act=act, s0=s0, s1=s1, xs=xs, dx=dx)
def P(n, y0, y1, seed, emos=("scared", "shocked"), act=None, s0=34, s1=48, xs=(60, 1860), dx=0.0):
    return dict(n=n, y0=y0, y1=y1, seed=seed, emos=emos, act=act, s0=s0, s1=s1, xs=xs, dx=dx)
def AGE(a, d=0.1): return PL(a, 1690, 110, d, 50)
def CARD(t0, parts, sub=None, size=140): S(t0, "card", title=parts, sub=sub, size=size)
def STAT(label, v0, final, d=0.2, x=1450, y=300, dur=3.0): return lambda t, T0: stat_card(t, T0 + d, x, y, label, v0, final, dur)

def TIMER(sec, d=0.1, x=1500, y=230, label="TIME"):
    def f(t, T0):
        lt = t - T0 - d
        if lt < 0: return ""
        q = clamp(lt / 0.9); v = sec * q
        sc = 1 + 0.25 * max(0, 1 - abs(lt - 0.95) / 0.2)
        a = 360 * q
        return (f'<g transform="translate({x},{y}) scale({sc:.2f})"><rect x="-250" y="-80" width="500" height="160" rx="80" fill="#1b1730" stroke="#8e6cf0" stroke-width="6"/>'
                f'<circle cx="-165" cy="0" r="52" fill="#fff"/><path d="M-165,0 L{-165+44*math.sin(math.radians(a)):.1f},{-44*math.cos(math.radians(a)):.1f}" stroke="#e14b3b" stroke-width="8" stroke-linecap="round"/>'
                f'<rect x="-178" y="-70" width="26" height="14" rx="4" fill="#fff"/>'
                f'<text x="-90" y="-18" font-family="Luckiest Guy" font-size="36" fill="#c9b6ff">{label}</text>'
                f'<text x="-90" y="50" font-family="Luckiest Guy" font-size="78" fill="#ffffff">{v:.1f} SEC</text></g>')
    return f
EXT = ('<g transform="translate(0,-10)"><rect x="-14" y="-50" width="28" height="70" rx="10" fill="#d0302a"/><rect x="-8" y="-62" width="16" height="14" fill="#2a2c33"/>'
       '<path d="M8,-58 L34,-66 L38,-58" stroke="#2a2c33" stroke-width="6" fill="none"/><rect x="-10" y="-30" width="20" height="18" fill="#fff"/></g>')
Z = "zkid"; RUN = lambda i: "run"; WALK = lambda i: "walk"
def CLS(t0, chars=(), ov=(), back=True, seed=1, **k):
    """Класс: задний ряд детей за партами + передний план с крупными партами."""
    kk = k.pop("kids", None) or ([dict(n=5, y0=772, y1=786, seed=seed, s0=40, s1=42, xs=(120, 1800), emos=("happy", "kind", "tired", "focused"))] if back else [])
    S(t0, "room", ov=ov, kind="classroom", rows=[790, 960], desk_s=2.9, kids=kk, chars=list(chars), **k)
def LAB(t0, chars=(), ov=(), **k): S(t0, "room", ov=ov, kind="lab", chars=list(chars), **k)
def KIT(t0, chars=(), ov=(), **k): S(t0, "room", ov=ov, kind="kitchen", chars=list(chars), **k)
def OFF(t0, chars=(), ov=(), **k): S(t0, "room", ov=ov, kind="office", folder=True, chars=list(chars), **k)
def ST(t0, kind="school", chars=(), ov=(), **k): S(t0, "street", ov=ov, kind=kind, chars=list(chars), **k)
def cl(t0, who, emo, act="talk", bg="room", bgp=None, **k):
    close(t0, who, emo, act, bg=bg, bgp=bgp or dict(kind="classroom"), **k)
def OTS(t0, who, emo, act="talk", bg="room", bgp=None, ov=(), fg=Z, **k):
    S(t0, "ots", ov=ov, push=0.06, bg=bg, bgp=bgp or dict(kind="classroom"), fg=fg, chars=[C(who, k.pop("x", 1250), emo=emo, act=act, **k)])
CLASSB = dict(kind="classroom")
LABB = dict(kind="lab", smoke=0.6, alarm=True)
KITB = dict(kind="kitchen", tod="night")
OFFB = dict(kind="office", folder=True)

# ======================= ХУК: тест за 11 секунд =======================
CLS(0.0, [C(Z, 480, 950, 88, "hold", "smug", propR=rig.PHONE if False else "")], ov=[TIMER(11, 0.2)], push=0.1, fx=600)
S("Every answer is right", "paper", kind="test", score="100%", ov=[HT("every answer: right.", 1250, 1000, 0.2, 64, "#ffffff")])
close("that's a problem", Z, "worried", "think", bg="room", bgp=CLASSB, ov=[HT("...problem.", 1150, 940, 0.2, 80)])
S("exactly sixty-two", "card", title=[("62", "#ffd23f"), ("%", "#ffffff")], sub="exactly.", size=260)
S("Not sixty-one", "card", title=[("61 ", "#ff6b6b"), ("✗", "#ff6b6b")], size=200)
S("Not sixty-three", "card", title=[("63 ", "#ff6b6b"), ("✗", "#ff6b6b")], size=200)
close("Sixty-two.", Z, "determined", "idle", bg="room", bgp=CLASSB, ov=[AURA(800, 560, 380, 0.0), MATH(800, 300)])
S("pick up your eraser", "paper", kind="test", erase=True, wrong=(1, 3, 4, 6, 7, 8, 9), score=None, marks=False)
S("make seven perfect answers wrong", "paper", kind="test", erase=True, wrong=(6, 7, 8, 9), score=None, marks=False, ov=[PK("7 WRONG", 1500, 300, 0.3)])
close("On purpose", Z, "smug", "idle", bg="room", bgp=CLASSB, ov=[HT("on purpose.", 1150, 940, 0.1, 96, "#ffd23f")])
CLS("Pruitt hands the tests back", [C("pruitt", 300, 1000, 78, "walk", "happy", x1=900, tw=2.5, propR=""), C(Z, 1440, 950, 84, "idle", "kind")], ov=[PK("MS. PRUITT", 600, 200, 0.3)])
CLS("Tyler got a hundred", [C("tyler", 480, 950, 86, "cheer", "smug"), C(Z, 1440, 950, 84, "idle", "kind", flip=True)], ov=[PK("TYLER", 480, 200, 0.2), BURST("100", 760, 360, 0.5, 120)], seed=2)
close("He holds it up", "tyler", "smug", "cheer", bg="room", bgp=CLASSB, ov=[BU("Read it and weep!", 1300, 320, 0.3, 48)])
S("You got a sixty-two", "paper", kind="test", score="62%", wrong=(1, 4, 6, 7, 8, 9, 3))
cl("Tyler laughs", "tyler", "laughing", "laugh")
S("Nice job, genius", "ots", bg="room", bgp=CLASSB, fg=Z, chars=[C("tyler", 1250, emo="smug", act="point")], ov=[BU("Nice job, genius.", 1250, 250, 0.2, 52)])
cl("Nice job, genius|You laugh", Z, "laughing", "laugh")
ST("across the street", car=1300, chars=[C(Z, 400, 1000, 46, "walk", "happy", x1=600, tw=3)], ov=[PK("GRAY CAR", 1300, 470, 0.4, arrow=(0, 150))], push=0.12, fx=1300)
ST("parked outside your school", car=1300, tod="sunset", ov=[PL("3 YEARS", 1600, 160, 0.3, 50)], fx=1300, push=0.14)
S("The man inside is reading", "carclose", emo="focused", ov=[PK("MR. CRANE", 1550, 250, 0.6)])
S("Sixty-two.", "carclose", emo="suspicious", look=(0, 8), ov=[HT("62.", 1500, 300, 0.1, 110, "#ff6b6b")])
S("He writes it down", "paper", kind="folder", n=4)
S("He sighs", "carclose", emo="tired", paper=False)
ST("he drives away", car=(1200, 420), car_emo="tired", chars=[C(Z, 400, 1000, 50, "idle", "smug")])
close("Another week safe", Z, "smug", "idle", bg="street", bgp=dict(kind="school"), ov=[HT("another week safe.", 1100, 940, 0.2, 78)])
# ======================= Правило =======================
S("IQ of about one hundred", "card", title=[("NORMAL IQ: ", "#ffffff"), ("100", "#7be07b")], size=130)
S("You have infinite", "card", title=[("YOU: ", "#ffffff"), ("∞", "#ffd23f")], size=220)
ST("if anyone ever finds out", car=(1700, -200), car_emo="smug", tod="gray", chars=[C(Z, 500, 1000, 56, "scared", "scared")], ov=[HT("the gray car comes back.", 700, 110, 0.6, 66)], shk=1)
S("it takes you with it", "carclose", emo="smug", paper=False, tod="gray", talk=True, ov=[BU("Time to go.", 640, 300, 0.3, 50, tail=(80, 90))])
# ======================= Возраст 4 =======================
S("you were four", "room", kind="doctor", chars=[C("doctor", 650, 1040, 84, "hold", "happy"), C("zbaby", 1150, 960, 62, "idle", "happy", flip=True)], ov=[AGE("AGE 4")])
S("supposed to take an hour", "room", kind="doctor", chars=[C("doctor", 650, 1040, 84, "talk", "smug"), C("zbaby", 1150, 960, 62, "think", "focused", flip=True)], ov=[PL("1 HOUR", 1600, 160, 0.3, 50)])
S("in three seconds", "room", kind="doctor", chars=[C("doctor", 650, 1040, 84, "scared", "shocked"), C("zbaby", 1150, 960, 62, "cheer", "laughing", flip=True)], ov=[TIMER(3, 0.1)], shk=1)
S("you fixed his broken clock", "room", kind="doctor", chars=[C("zbaby", 760, 1000, 62, "point", "smug", look=(4, -8)), C("doctor", 1350, 1040, 84, "idle", "shocked", flip=True)], ov=[PK("FIXED", 960, 330, 0.6)], push=0.1, fy=400)
KIT("man in a gray suit", [C("crane", 700, 950, 78, "talk", "smug"), C("mom", 1250, 1000, 80, "cross", "suspicious", flip=True)], ov=[PL("NEXT MORNING", 960, 140, 0.2, 46)], tod="day")
cl("His name was", "crane", "smug", "talk", bgp=dict(kind="kitchen"), ov=[PK("MR. CRANE", 1350, 300, 0.4)])
S("special school", "card", title=[("SPECIAL ", "#ffffff"), ("SCHOOL", "#ffd23f")], sub="for kids like you", size=140)
cl("Very far away", "crane", "smug", "talk", bgp=dict(kind="kitchen"), ov=[PL("FAR AWAY", 1500, 200, 0.1, 46), PL("NO PHONES", 1500, 290, 1.3, 46), PL("NO VISITS", 1500, 380, 2.4, 46)])
cl("Your mom said no", "mom", "angry", "shout", bgp=dict(kind="kitchen"), ov=[BU("No.", 1300, 320, 0.2, 70)])
cl("smiled and said", "crane", "smug", "talk", bgp=dict(kind="kitchen"), ov=[BU("We'll be watching.", 1300, 320, 0.4, 50)])
KIT("your mom taught you three rules", [C("mom", 760, 950, 80, "talk", "worried"), C("zbaby", 1180, 950, 62, "idle", "focused", flip=True)], tod="night", ov=[PL("3 RULES", 960, 140, 0.4, 50)])
cl("Be average", "mom", "determined", "point", bgp=KITB, ov=[BT([("1. ", "#ffd23f"), ("BE AVERAGE", "#ffffff")], 960, 190, 0.05, 110)])
close("Be boring", "zbaby", "focused", "idle", bg="room", bgp=KITB, ov=[BT([("2. ", "#ffd23f"), ("BE BORING", "#ffffff")], 960, 190, 0.05, 110)])
S("Be invisible", "card", title=[("3. ", "#ffd23f"), ("BE INVISIBLE", "#ffffff")], size=140)
CLS("that's what you do", [C(Z, 480, 950, 86, "idle", "tired"), C("leo", 1440, 950, 84, "think", "worried", flip=True)], ov=[AGE("AGE 12")], seed=3)
# ======================= Сначала — круто =======================
S("At first, it's actually amazing", "card", title=[("AT FIRST, IT'S ", "#ffffff"), ("AMAZING", "#ffd23f")], size=120)
S("Nobody expects anything", "hallway", alarm=False, people=[P(6, 840, 990, 4, ("happy", "kind"), WALK, dx=40)], chars=[C(Z, 960, 1000, 64, "walk", "happy")])
close("as long as nobody sees", Z, "mischief", "idle", bg="hallway", bgp=dict(alarm=False), ov=[HT("as long as nobody sees.", 1100, 940, 0.4, 64)])
S("The vending machine", "vending", chars=[C(Z, 1450, 1000, 60, "idle", "suspicious")], ov=[PK("BROKEN SINCE 2ND GRADE", 970, 100, 0.3)])
S("It eats everybody's money", "vending", people=[P(1, 990, 1000, 5, ("angry",), lambda i: "shout", xs=(1300, 1350), s0=60, s1=60)], ov=[BURST("CLUNK", 960, 600, 0.3, 90)])
S("you open it with a paperclip", "keypad", ov=[PK("PAPERCLIP", 380, 300, 0.4)])
S("Now it gives two bags", "vending", drop=True, chars=[C(Z, 1450, 1000, 60, "cheer", "laughing")], ov=[PL("2 FOR $1", 1600, 160, 0.4, 50)])
S("Nobody knows who fixed it", "hallway", alarm=False, people=[P(7, 860, 1000, 6, ("shocked", "happy"), lambda i: "cheer")], chars=[C(Z, 1500, 1010, 60, "idle", "smug")])
close("calls it a miracle", Z, "smug", "idle", bg="hallway", bgp=dict(alarm=False), ov=[HT("a miracle.", 1150, 940, 0.3, 90, "#ffd23f")])
S("you play dodgeball", "gym", chars=[C(Z, 960, 1000, 62, "idle", "focused")], kids=None, people=[], balls=[(-100, 700, 2000, 640, 0)], ov=[PK("DODGEBALL", 960, 150, 0.3)])
close("You calculate every throw", Z, "focused", "think", bg="gym", ov=[MATH(800, 300), AURA(800, 560, 380, 0.2)])
S("You never get hit", "gym", chars=[C(Z, 960, 1000, 62, "idle", "smug")], balls=[(-100, 700, 2000, 640, 0), (2000, 560, -100, 720, 0.4), (-100, 600, 2000, 760, 0.8)])
S("Not once in two years", "card", title=[("HITS: ", "#ffffff"), ("0", "#7be07b")], sub="in 2 years", size=170)
S("you never catch a ball", "gym", chars=[C(Z, 960, 1000, 62, "shrug", "kind")], balls=[(1900, 500, 960, 760, 0)], ov=[HT("...never catch either.", 980, 240, 0.3, 66)])
close("catching gets you noticed", Z, "worried", "idle", bg="gym", ov=[HT("noticed = danger.", 1150, 940, 0.3, 70, "#ff6b6b")])
ST("mom's car starts making", kind="house", chars=[C("mom", 900, 1000, 70, "walk", "worried")], ov=[BURST("CLICK CLICK", 1400, 500, 0.4, 80, "#ffffff")], car=1400)
ST("You listen to it once", kind="house", chars=[C(Z, 400, 1000, 62, "think", "focused")], car=1300, ov=[MATH(500, 300)])
S("It's the alternator", "card", title=[("ALTERNATOR", "#ffd23f")], sub="diagnosed from the porch", size=140)
close("You can't just tell her", Z, "worried", "idle", bg="street", bgp=dict(kind="house"))
S("fake coupon", "paper", kind="coupon", ov=[PK("FAKE", 1500, 250, 0.5)])
cl("What a lucky coupon", "mom", "happy", "talk", bgp=dict(kind="kitchen"), ov=[BU("What a lucky coupon!", 1300, 320, 0.2, 48)])
cl("You say", Z, "smug", "talk", bgp=dict(kind="kitchen"), ov=[BU("So lucky.", 1300, 320, 0.2, 56)])
# ======================= Лео =======================
CLS("only one person who almost notices", [C(Z, 480, 950, 86, "idle", "kind"), C("leo", 1440, 950, 86, "idle", "suspicious", flip=True)], push=0.12, fx=1440, seed=4)
cl("Leo.", "leo", "happy", "wave", ov=[PK("LEO", 1350, 300, 0.1)])
CLS("Leo sits next to you", [C(Z, 480, 950, 86, "idle", "kind"), C("leo", 1440, 950, 86, "think", "worried", flip=True)], seed=5)
S("worst math student", "card", title=[("WORST ", "#ff6b6b"), ("MATH STUDENT", "#ffffff")], sub="in school history", size=110)
S("He once got a four percent", "paper", kind="test", score="4%", name="LEO", wrong=(0, 1, 2, 3, 4, 5, 6, 8, 9))
CLS("He's also your best friend", [C(Z, 480, 950, 86, "laugh", "laughing"), C("leo", 1440, 950, 86, "laugh", "laughing", flip=True)], ov=[HT("best friend.", 960, 1030, 0.3, 84)], seed=6)
OTS("he hands you his Rubik", "leo", "happy", "hold", ov=[PK("RUBIK'S CUBE", 1250, 200, 0.4)])
S("You solve it behind your back", "paper", kind="cube", solve=0.3, ov=[HT("behind your back.", 400, 980, 0.6, 64)])
S("Four seconds", "card", title=[("4 ", "#ffd23f"), ("SECONDS", "#ffffff")], size=170)
cl("Leo stares at it", "leo", "shocked", "idle", look=(-6, 6))
cl("Then at you", "leo", "suspicious", "idle", look=(8, 0))
cl("How?", "leo", "shocked", "talk", ov=[BU("How?!", 1300, 320, 0.1, 60)])
OTS("Luck.", "leo", "suspicious", "idle", fg=Z, ov=[BU("Luck.", 500, 300, 0.1, 64, tail=(60, 90))])
cl("he doesn't stop looking", "leo", "suspicious", "cross", ov=[HT("he keeps looking.", 1100, 940, 0.3, 66)])
# ======================= Дальше — больше =======================
S("Then it gets bigger", "card", title=[("THEN IT GETS ", "#ffffff"), ("BIGGER", "#ffd23f")], size=130)
ST("worst buses in the country", kind="bus", bus_x=-500, bus_v=120, people=[P(6, 900, 990, 7, ("annoyed", "tired"), xs=(1100, 1850))], ov=[PK("WORST BUSES IN THE COUNTRY", 960, 150, 0.3)])
ST("late every single day", kind="bus", people=[P(7, 880, 1000, 8, ("annoyed", "tired"), xs=(200, 1800))], ov=[PL("LATE: EVERY DAY", 1600, 160, 0.3, 46)])
ST("Your mom waits forty minutes", kind="bus", tod="gray", chars=[C("mom", 900, 1000, 78, "cross", "tired")], ov=[PL("40 MIN", 1600, 160, 0.3, 50), HT("every morning.", 980, 240, 0.5, 70)])
KIT("you redesign the entire bus schedule", [C(Z, 960, 930, 84, "dig", "focused")], tod="night", ov=[MATH(960, 300), AURA(960, 600, 300, 0.2)])
S("Every route", "paper", kind="schedule")
S("You mail it to the city", ST and "street", kind="house", tod="night", chars=[C(Z, 400, 1000, 62, "walk", "mischief", x1=900, tw=2.5, propR=rig.SAFETY_CARD)], ov=[PK("NO NAME", 1300, 300, 0.4)])
S("Just a stamp", "card", title=[("NO NAME. ", "#ffffff"), ("JUST A STAMP.", "#ffd23f")], size=110)
ST("the buses are on time", kind="bus", bus_x=-400, bus_v=200, people=[P(6, 900, 1000, 9, ("happy", "shocked"), lambda i: "cheer", xs=(1100, 1850))], ov=[PL("ON TIME", 1600, 160, 0.4, 50), HT("first time in 40 years.", 980, 240, 0.8, 64)])
S("The news goes crazy", "tv", head="BUSES ON TIME?!", pic="bus")
S("Who sent the letter", "tv", head="WHO SENT THE LETTER?", pic="mystery")
S("the Mystery Genius", "card", title=[("THE ", "#ffffff"), ("MYSTERY GENIUS", "#ffd23f")], size=120)
S("There's a reward", "tv", head="REWARD: WHO IS THE GENIUS?", pic="mystery", ov=[PK("$10,000 REWARD", 1340, 160, 0.4)])
ST("fixes the traffic lights", kind="bus", bus_x=300, tod="sunset", chars=[C(Z, 1200, 1000, 60, "hold", "smug")], ov=[PK("TRAFFIC LIGHTS: FIXED", 960, 150, 0.2)])
S("hospital's waiting room", "room", kind="doctor", people=[P(6, 880, 1000, 10, ("happy", "sleepy"))], ov=[PK("WAIT: 4 HRS → 20 MIN", 960, 150, 0.2)])
S("water bill nobody could explain", "paper", kind="report", ov=[]) if False else S("water bill nobody could explain", "card", title=[("WATER BILL: ", "#ffffff"), ("SOLVED", "#7be07b")], size=120)
S("Every time, a letter", "tv", head="MYSTERY GENIUS STRIKES AGAIN", pic="mystery")
ST("The whole city is talking", kind="bus", people=[P(10, 870, 1000, 11, ("shocked", "happy"), lambda i: "talk")], ov=[HT("who is it?", 980, 240, 0.3, 84)])
CLS("Tyler stands up in class", [C("tyler", 960, 950, 92, "talk", "smug")], ov=[PK("TYLER", 960, 200, 0.2)], seed=7, push=0.1)
close("didn't want to tell anyone", "tyler", "smug", "talk", bg="room", bgp=CLASSB, ov=[BU("I'm the Mystery Genius.", 1300, 320, 2.6, 46)])
CLS("The class goes wild", [C("tyler", 960, 950, 92, "cheer", "laughing")], back=False, kids=[dict(n=6, y0=772, y1=786, seed=8, s0=40, s1=42, xs=(120, 1800), emos=("laughing", "shocked"), act=lambda i: "cheer")], shk=1)
S("He gets on the local news", "tv", head="LOCAL KID IS THE GENIUS", pic=None, anchor="tyler", emo="smug")
ST("medal from the mayor", kind="hall", chars=[C("mayor", 760, 1000, 76, "talk", "happy"), C("tyler", 1150, 1000, 70, "cheer", "laughing")], people=[P(8, 940, 1010, 12, ("happy",), lambda i: "cheer", xs=(100, 1800), s0=50, s1=56)], flash=True)
close("You clap", Z, "kind", "cheer", bg="street", bgp=dict(kind="hall"), ov=[HT("you clap.", 1150, 940, 0.3, 84)])
ST("the gray car comes back", car=1100, tod="gray", ov=[PK("BACK", 1100, 470, 0.3, arrow=(0, 150))], push=0.15, fx=1100)
S("Not once a week", "card", title=[("NOT ONCE A WEEK. ", "#ffffff")], size=110)
S("Every day", "carclose", emo="suspicious", look=(6, 4), ov=[PL("EVERY DAY", 1500, 200, 0.1, 56)])
close("hiding stops being fun", Z, "worried", "idle", bg="street", bgp=dict(kind="school", tod="gray"), ov=[HT("not fun anymore.", 1100, 940, 0.4, 70)])
# ======================= Цена =======================
S("hiding has a price", "card", title=[("HIDING HAS ", "#ffffff"), ("A PRICE", "#ff6b6b")], size=130)
S("Every report card says", "paper", kind="report")
S("C.", "paper", kind="report", ov=[BURST("C", 1400, 300, 0.0, 120, "#ff6b6b")])
S("Doesn't apply himself", "paper", kind="report", ov=[HT("\"doesn't apply himself.\"", 960, 1000, 0.1, 64, "#ffffff")])
KIT("puts every one of them on the fridge", [C("mom", 700, 1000, 80, "hold", "kind", x1=500, tw=2)], cards=6, tod="night", push=0.1, fx=400)
close("show her what you can really do", Z, "sobbing" if False else "worried", "idle", bg="room", bgp=KITB, ov=[HT("not once.", 1150, 940, 2.4, 80)])
CLS("Leo is failing math", [C("leo", 1440, 950, 86, "cry", "crying", flip=True), C(Z, 480, 950, 86, "idle", "worried")], seed=9)
S("he gets held back", "card", title=[("FAIL ONE MORE = ", "#ffffff"), ("HELD BACK", "#ff6b6b")], size=100)
close("You could fix it in one afternoon", Z, "focused", "think", bg="room", bgp=CLASSB, ov=[MATH(800, 300)])
CLS("suddenly gets an A", [C("leo", 960, 950, 90, "cheer", "laughing")], ov=[BURST("A+", 1300, 350, 0.3, 120, "#7be07b")], back=False, seed=10)
ST("leads straight to you", car=1100, tod="gray", chars=[C(Z, 450, 1000, 56, "idle", "scared")], ov=[PK("→ YOU", 900, 400, 0.4)])
CLS("you watch your best friend fail", [C("leo", 1440, 950, 86, "cry", "sobbing", flip=True), C(Z, 480, 950, 86, "idle", "sobbing" if False else "worried")], seed=11, push=0.1, fx=1440)
close("you say nothing", Z, "tired", "idle", bg="room", bgp=CLASSB, ov=[HT("nothing.", 1150, 940, 0.3, 90)])
S("Scientists once ran an experiment", "room", kind="classroom", board=["SMART  vs  HARD WORK"], rows=[940], desk_s=2.1, kids=[dict(n=4, y0=950, y1=955, seed=12, s0=80, s1=82, xs=(150, 1800), emos=("focused",))], ov=[PL("REAL STUDY", 1600, 160, 0.3, 46)])
S("Half of them were told", "card", title=[("\"YOU'RE SO SMART\"", "#ffd23f")], sub="vs  \"you worked so hard\"", size=110)
S("started picking easier puzzles", "paper", kind="cube", solve=99, ov=[HT("easier puzzles.", 400, 980, 0.6, 70)])
S("scared to lose the label", "card", title=[("SCARED TO LOSE ", "#ffffff"), ("THE LABEL", "#ffd23f")], size=110)
close("You're the opposite", Z, "worried", "idle", bg="room", bgp=CLASSB, ov=[HT("you're the opposite.", 1100, 940, 0.4, 70)])
close("scared of anyone ever giving", Z, "scared", "scared", bg="street", bgp=dict(kind="school", tod="gray", car=1300))
# ======================= Лео проваливает =======================
S("Leo fails the test", "paper", kind="test", score="59%", name="LEO", wrong=(1, 2, 4, 7))
S("Three points short", "card", title=[("59 ", "#ff6b6b"), ("/ 62", "#ffffff")], sub="3 points short", size=170)
S("He finds you at your locker", "hallway", alarm=False, chars=[C("leo", 500, 1000, 66, "walk", "angry", x1=860, tw=1.6), C(Z, 1250, 1010, 66, "idle", "worried", flip=True)])
OTS("You knew all the answers", "leo", "angry", "talk", bg="hallway", bgp=dict(alarm=False), ov=[BU("You knew all the answers.", 1250, 230, 0.2, 44)])
cl("I'm your best friend", "leo", "crying", "talk", bg="hallway", bgp=dict(alarm=False), ov=[BU("I'm your best friend...", 1300, 320, 0.2, 46)])
cl("I don't even know who you are", "leo", "sobbing", "cry", bg="hallway", bgp=dict(alarm=False), ov=[BU("...and I don't know who you are.", 1250, 320, 0.2, 40)])
S("Then he walks away", "hallway", alarm=False, chars=[C("leo", 900, 1000, 60, "walk", "crying", x1=1500, tw=3), C(Z, 600, 1010, 66, "idle", "sobbing")])
KIT("you sit in the kitchen with Mom", [C("mom", 700, 950, 80, "idle", "worried"), C(Z, 1250, 940, 82, "idle", "tired", flip=True)], tod="night")
cl("tired of being invisible", Z, "crying", "talk", bgp=KITB, ov=[BU("I'm tired of being invisible.", 1250, 320, 0.3, 42)])
KIT("She holds your hand", [C("mom", 820, 950, 84, "hold", "kind"), C(Z, 1150, 940, 82, "idle", "crying", flip=True)], tod="night", push=0.14)
cl("I know", "mom", "worried", "talk", bgp=KITB, ov=[BU("I know.", 1300, 320, 0.2, 56)])
cl("invisible is safe", "mom", "crying", "talk", bgp=KITB, ov=[BU("But invisible is safe.", 1300, 320, 0.2, 48)])
S("safe stops being an option", "card", title=[("SAFE STOPS BEING ", "#ffffff"), ("AN OPTION", "#ff6b6b")], sub="2 days later", size=100)
# ======================= Лаборатория =======================
LAB("It's chemistry day", [C("pruitt", 1650, 900, 70, "talk", "happy"), C(Z, 480, 920, 80, "idle", "kind"), C("leo", 760, 920, 78, "idle", "happy")], ov=[PK("CHEMISTRY DAY", 960, 150, 0.2)])
LAB("Tyler, the Mystery Genius", [C("tyler", 1440, 920, 86, "hold", "smug")], ov=[PK("\"THE MYSTERY GENIUS\"", 1440, 200, 0.3)], push=0.1, fx=1440)
LAB("He mixes the wrong two bottles", [C("tyler", 1440, 920, 86, "dig", "mischief")], ov=[PK("WRONG BOTTLES", 1440, 200, 0.4)], push=0.16, fx=1440, fy=700)
LAB("There's a hiss", [C("tyler", 1440, 920, 86, "scared", "shocked")], smoke=0.15, ov=[BURST("HSSSS", 1200, 400, 0.1, 100, "#d8f0f8")], fx=1440)
LAB("Then smoke", [C("tyler", 1440, 920, 86, "scared", "scared")], smoke="anim", shk=1)
LAB("Thick, gray, burning smoke", [C(Z, 480, 920, 80, "scared", "shocked"), C("leo", 760, 920, 78, "scared", "scared")], smoke=0.8, ov=[HT("thick. gray. burning.", 980, 240, 0.3, 70)])
LAB("The fire alarm goes off", [C("pruitt", 1650, 900, 70, "shout", "scared")], smoke=0.8, alarm=True, ov=[BURST("RIIING", 960, 300, 0.1, 110, "#ff6b6b")], shk=1)
S("Everyone runs into the hallway", "hallway", alarm=True, people=[P(9, 860, 1000, 13, ("scared", "shocked"), RUN, dx=-260, xs=(1000, 2300))], chars=[C(Z, 1400, 1010, 62, "run", "scared", x1=900, tw=2)], shk=1)
S("Pruitt counts the kids", "hallway", alarm=True, chars=[C("pruitt", 1300, 1000, 76, "point", "worried", flip=True)], people=[P(8, 900, 1000, 14, ("scared", "worried"), xs=(80, 1000))])
S("Twenty-three", "card", title=[("23", "#ff6b6b")], sub="kids", size=260)
S("There should be twenty-four", "card", title=[("23 ", "#ff6b6b"), ("/ 24", "#ffffff")], size=220)
close("Leo is still inside", "leo", "scared", "scared", bg="room", bgp=LABB, ov=[HT("Leo is still inside.", 1100, 940, 0.2, 70, "#ff6b6b")], shk=1)
# ======================= Замок =======================
S("emergency system", "hallway", alarm=True, chars=[C(Z, 960, 1010, 66, "idle", "shocked")], ov=[PK("EMERGENCY LOCKDOWN", 960, 150, 0.2)])
S("The lab door is locked", "keypad", alarm=True, smoke=True, ov=[PK("LOCKED", 960, 1030, 0.2)]) if False else S("The lab door is locked", "keypad", open=None, alarm=True)
S("Electronic", "keypad", open=None, alarm=True, ov=[PK("ELECTRONIC", 960, 60, 0.1)])
close("Nobody has the code", "pruitt", "scared", "talk", bg="hallway", bgp=dict(alarm=True), ov=[BU("Nobody has the code!", 1300, 320, 0.2, 46)])
S("nine minutes away", "card", title=[("FIRE DEPT: ", "#ffffff"), ("9 MIN", "#ff6b6b")], size=130)
S("Leo has maybe ninety seconds", "card", title=[("LEO: ", "#ffffff"), ("90 SEC", "#ff6b6b")], size=150)
S("a camera in every hallway", "cctv", loc="dock", sub=dict(kind="dock"), stamp="LAB HALL 14:02") if False else S("a camera in every hallway", "hallway", alarm=True, chars=[C(Z, 960, 1010, 66, "idle", "scared")], ov=[PK("CAMERA", 1500, 220, 0.3, arrow=(0, 120)), PK("CAMERA", 420, 220, 0.6, arrow=(0, 120))])
close("If you do anything, everyone sees", Z, "scared", "scared", bg="hallway", bgp=dict(alarm=True), ov=[HT("everyone sees.", 1150, 940, 0.2, 76)])
S("The cameras see", "hallway", alarm=True, ov=[BURST("REC ●", 960, 400, 0.1, 110, "#ff6b6b")], push=0.2)
S("The gray car sees", "carclose", emo="focused", paper=False, tod="gray", look=(0, 0))
close("You think about it for one second", Z, "focused", "think", bg="hallway", bgp=dict(alarm=True), ov=[MATH(800, 300), TIMER(1, 0.1)])
S("Then you run", "hallway", alarm=True, chars=[C(Z, 300, 1010, 70, "run", "determined", x1=1300, tw=1.2)], people=[P(6, 880, 990, 15, ("shocked",), xs=(1000, 1850))], ov=[BURST("GO", 1500, 300, 0.3, 110)], shk=1)
S("same brand as the vending machine", "keypad", open=None, alarm=True, ov=[PK("SAME BRAND", 960, 60, 0.3)])
close("which wire to move", Z, "determined", "idle", bg="hallway", bgp=dict(alarm=True), ov=[AURA(800, 560, 380, 0.0), MATH(800, 300)])
S("Paperclip", "keypad", open=1.5, alarm=True, ov=[PK("PAPERCLIP", 380, 300, 0.1)])
S("Click.", "keypad", open=0.0, alarm=True, ov=[BURST("CLICK", 380, 300, 0.0, 110, "#7be07b")])
LAB("The door opens", [C(Z, 1700, 920, 80, "walk", "determined", x1=1450, tw=1.5)], smoke=0.95, alarm=True)
LAB("so you get low", [C(Z, 1500, 1060, 74, "dig", "determined", x1=1200, tw=3)], rows=[1200], smoke=0.95, alarm=True, ov=[HT("smoke rises. air stays low.", 980, 240, 1.2, 60)])
close("You hold your breath", Z, "determined", "idle", bg="room", bgp=LABB, ov=[HT("hold.", 1150, 940, 0.2, 100)])
close("You count the steps", Z, "focused", "think", bg="room", bgp=LABB, ov=[MATH(800, 300)])
S("Seven steps left", "card", title=[("7 ", "#ffd23f"), ("LEFT", "#ffffff")], size=200)
S("Three steps forward", "card", title=[("3 ", "#ffd23f"), ("FORWARD", "#ffffff")], size=200)
LAB("He's under the table", [C("leo", 900, 1110, 72, "scared", "crying"), C(Z, 1350, 1110, 72, "dig", "determined", flip=True)], rows=[1200], smoke=0.95, alarm=True, ov=[PK("LEO", 900, 300, 0.2)])
LAB("You grab the fire extinguisher", [C(Z, 960, 920, 84, "hold", "determined", propR=EXT)], smoke=0.95, alarm=True, ov=[PK("AT THE BASE", 960, 200, 2.0)])
LAB("You grab the fire extinguisher|out in four seconds", [C(Z, 960, 920, 84, "point", "determined")], smoke="anim", alarm=False, ov=[BURST("FWOOSH", 1300, 600, 0.1, 110, "#ffffff"), TIMER(4, 0.4, label="FIRE OUT IN")])
S("you drag Leo out", "hallway", alarm=True, chars=[C(Z, 1100, 1010, 66, "carry", "determined", x1=600, tw=2, flip=True), C("leo", 1250, 1010, 60, "scared", "tired", x1=750, tw=2)])
S("Twenty-four", "card", title=[("24 ", "#7be07b"), ("/ 24", "#ffffff")], size=230)
# ======================= Все видят =======================
S("The whole class is staring", "hallway", alarm=False, people=[P(10, 860, 1000, 16, ("shocked",), xs=(80, 1850))], chars=[C(Z, 960, 1010, 66, "idle", "tired"), C("leo", 1200, 1015, 62, "sad" if False else "idle", "tired")])
S("Twenty-three phones are recording", "hallway", alarm=False, people=[P(10, 860, 1000, 17, ("shocked",), lambda i: "hold", xs=(80, 1850))], ov=[PK("23 PHONES", 960, 150, 0.2)])
S("camera's red light", "hallway", alarm=False, chars=[C(Z, 700, 1010, 66, "idle", "shocked", look=(8, -8))], ov=[BURST("REC ●", 1500, 260, 0.1, 100, "#ff6b6b")], push=0.25, fx=1500, fy=300)
close("Leo coughs and laughs", "leo", "laughing", "laugh", bg="hallway", bgp=dict(alarm=False))
cl("Luck?", "leo", "smug", "talk", bg="hallway", bgp=dict(alarm=False), ov=[BU("Luck?", 1300, 320, 0.2, 64)])
close("for the first time in your life", Z, "determined", "talk", bg="hallway", bgp=dict(alarm=False), ov=[BU("No.", 1300, 320, 2.2, 90), AURA(800, 560, 380, 2.0)])
# ======================= Кабинет директора =======================
ST("the gray car doesn't park across", car=(1800, -280), car_emo="determined", tod="gray")
ST("parks right in front of the school", car=960, car_emo="determined", tod="gray", ov=[PK("RIGHT IN FRONT", 960, 470, 0.3, arrow=(0, 150))], push=0.14)
S("Crane walks into the principal", "hallway", alarm=False, chars=[C("crane", 400, 1000, 74, "walk", "determined", x1=1100, tw=2.5)], ov=[PK("MR. CRANE", 760, 150, 0.2)])
S("Your mom runs in", "hallway", alarm=False, chars=[C("mom", 200, 1000, 76, "run", "scared", x1=1300, tw=1.6)])
OFF("holding your hand so tight", [C("gomez", 960, 960, 70, "cross", "worried"), C("mom", 500, 1010, 82, "hold", "scared"), C(Z, 760, 1010, 74, "idle", "worried")], rows=[930])
S("Crane opens a folder", "room", kind="office", folder=True, chars=[C("crane", 1300, 960, 80, "hold", "smug", flip=True)], push=0.12)
S("Every one of your tests is inside", "paper", kind="folder", n=9)
S("Three years", "card", title=[("3 YEARS", "#ffffff")], size=170)
S(458.35, "paper", kind="test", score="62%", rot=-8, wrong=(1, 4, 6, 7, 8, 9, 3))
S(459.55, "paper", kind="test", score="62%", rot=5, wrong=(0, 2, 5, 6, 8, 9, 3))
S(460.75, "paper", kind="test", score="62%", rot=-2, wrong=(1, 2, 4, 5, 7, 9, 3))
OTS("Nobody gets the exact same score", "crane", "smug", "talk", bg="room", bgp=OFFB, ov=[BU("Nobody gets the same score 100 times in a row.", 1180, 230, 0.2, 36)])
cl("I've known for a long time", "crane", "smug", "talk", bgp=OFFB, ov=[BU("I've known for a long time.", 1300, 320, 0.2, 44)])
cl("waiting for you to slip", "crane", "suspicious", "point", bgp=OFFB, ov=[BU("...waiting for you to slip.", 1300, 320, 0.2, 44)])
S("The special school", "card", title=[("SPECIAL SCHOOL: ", "#ffffff"), ("TONIGHT", "#ff6b6b")], size=110)
cl("Your mom starts to cry", "mom", "sobbing", "cry", bgp=OFFB)
close("you start to calculate", Z, "focused", "think", bg="room", bgp=OFFB, ov=[MATH(800, 300), AURA(800, 560, 380, 0.3)])
S("secret kid disappear", "card", title=[("SECRET KID ", "#ffffff"), ("→ GONE", "#ff6b6b")], sub="nobody asks", size=120)
close("most famous kid in the country", Z, "smug", "idle", bg="room", bgp=OFFB, ov=[AURA(800, 560, 380, 0.1), HT("but a FAMOUS kid?", 1100, 940, 0.3, 74, "#ffd23f")])
OTS("Can I make one phone call", "crane", "suspicious", "idle", bg="room", bgp=OFFB, ov=[BU("Can I make one phone call first?", 520, 260, 1.4, 40, tail=(60, 90))])
# ======================= Новости =======================
close("You call the local news", Z, "determined", "talk", bg="room", bgp=OFFB, propR=rig.PHONE, ov=[PK("LOCAL NEWS", 1350, 300, 0.3)])
S("The same reporter", "tv", head="LOCAL KID IS THE GENIUS", pic=None, anchor="reporter", emo="happy", ov=[PK("SAME REPORTER", 1340, 200, 0.4)])
close("proof of who the real Mystery Genius", Z, "smug", "talk", bg="room", bgp=OFFB, propR=rig.PHONE, ov=[BU("I have proof.", 1300, 320, 0.4, 52)])
ST("four news vans", kind="news", ov=[PL("30 MIN LATER", 960, 140, 0.2, 46), PK("4 NEWS VANS", 960, 260, 0.6)])
S("You walk out the front door", "street", kind="news", flash=True, chars=[C(Z, 960, 1000, 62, "walk", "determined", x1=960, tw=1)], people=[P(8, 940, 1010, 18, ("shocked",), lambda i: "hold", xs=(80, 700)), P(8, 940, 1010, 19, ("shocked",), lambda i: "hold", xs=(1250, 1850))])
ST("You stand in front of every camera", kind="news", flash=True, people=[P(14, 900, 1010, 20, ("shocked", "focused"), lambda i: "hold")], chars=[C(Z, 960, 1015, 70, "idle", "determined")], push=0.14)
close("My name is Zero", Z, "determined", "talk", bg="street", bgp=dict(kind="news", flash=True), ov=[BU("My name is Zero.", 1300, 320, 0.3, 54)])
close("I'm twelve", Z, "determined", "talk", bg="street", bgp=dict(kind="news", flash=True), ov=[BU("I'm twelve.", 1300, 320, 0.1, 58)])
close("I wrote the bus schedule", Z, "smug", "talk", bg="street", bgp=dict(kind="news", flash=True), ov=[BU("I wrote the bus schedule.", 1300, 320, 0.1, 46)])
close("go home with my mom", Z, "kind", "talk", bg="street", bgp=dict(kind="news", flash=True), ov=[BU("And I'd like to go home with my mom now.", 1250, 320, 0.1, 38)])
S("forty million views", "card", title=[("40,000,000 ", "#ffd23f"), ("VIEWS", "#ffffff")], sub="in one night", size=120)
S("watches it on his phone", "carclose", emo="kind", paper=False, tod="night", look=(0, 8))
S("he closes the folder", "carclose", emo="kind", paper=False, tod="night", ov=[PK("CASE CLOSED", 1500, 250, 0.3)])
S("He tips his hat", "carclose", emo="happy", paper=False, tod="night", look=(-6, 0))
ST("the gray car drives away", car=(1000, 500), car_emo="kind", tod="sunset", chars=[C(Z, 400, 1000, 60, "wave", "happy"), C("mom", 220, 1000, 74, "hug", "crying")])
S("For good", "card", title=[("FOR ", "#ffffff"), ("GOOD", "#7be07b")], size=200)
# ======================= Колбэки =======================
ST("Tyler gives the medal back", kind="hall", chars=[C("tyler", 760, 1000, 70, "hold", "blushing"), C("mayor", 1150, 1000, 78, "idle", "kind", flip=True)])
ST("The mayor gives it to you", kind="hall", chars=[C("mayor", 760, 1000, 78, "hold", "happy"), C(Z, 1150, 1000, 70, "cheer", "laughing", flip=True)], flash=True, people=[P(8, 950, 1010, 21, ("happy",), lambda i: "cheer", s0=52, s1=56)])
KIT("You give it to your mom", [C(Z, 700, 950, 82, "hold", "happy"), C("mom", 1250, 1000, 84, "cry", "crying", flip=True)], tod="day", medal=True)
KIT("right next to all the C", [C("mom", 1000, 1000, 80, "hug", "kind")], cards=6, medal=True, tod="day", push=0.18, fx=300, fy=400)
CLS("you don't erase anything", [C(Z, 480, 950, 86, "dig", "focused"), C("leo", 1440, 950, 86, "idle", "happy", flip=True)], seed=13)
S("One hundred", "paper", kind="test", score="100%", ov=[BURST("100", 1450, 300, 0.1, 120, "#7be07b")])
S("Tyler gets a ninety-nine", "paper", kind="test", score="99%", name="TYLER", wrong=(5,))
CLS("He doesn't hold it up", [C("tyler", 960, 950, 90, "idle", "blushing")], seed=14, ov=[HT("he doesn't hold it up.", 980, 1030, 0.3, 66)])
KIT("you teach Leo math", [C(Z, 700, 950, 82, "point", "happy"), C("leo", 1250, 950, 82, "think", "focused", flip=True)], tod="sunset", mug=False, ov=[PL("EVERY DAY AFTER SCHOOL", 960, 140, 0.3, 44)])
cl("the tricks nobody ever showed him", "leo", "shocked", "talk", bgp=dict(kind="kitchen"), ov=[BU("Wait... THAT's how it works?!", 1250, 320, 0.4, 42)])
S("On the retake", "paper", kind="test", score="62%", name="LEO", wrong=(1, 4, 6, 7))
cl("never been prouder", "leo", "laughing", "cheer", ov=[HT("proudest day ever.", 1100, 940, 0.4, 70)])
CLS("He holds it up so the whole class", [C("leo", 960, 950, 92, "cheer", "laughing")], kids=[dict(n=6, y0=772, y1=786, seed=15, s0=40, s1=42, xs=(120, 1800), emos=("happy", "laughing"), act=lambda i: "cheer")], back=False)
CLS("you clap louder than anyone", [C(Z, 480, 950, 88, "cheer", "laughing"), C("leo", 1440, 950, 88, "cheer", "laughing", flip=True)], seed=16, ov=[HT("louder than anyone.", 960, 1030, 0.4, 70)])
S("would you rather", "card", title=[("∞ IQ + HIDE ", "#ffd23f"), ("or ", "#ffffff"), ("NORMAL + FREE?", "#7be07b")], size=100)
S("Or have a normal brain", "street", kind="school", tod="sunset", chars=[C(Z, 760, 1000, 66, "walk", "happy", x1=1100, tw=4), C("leo", 560, 1000, 64, "walk", "laughing", x1=900, tw=4)], ov=[HT("comment below.", 700, 110, 1.4, 70)])
SH.sort(key=lambda s: s["t0"])
# несколько планов на одно предложение — раскладываем равномерно по его длительности
_i = 0
while _i < len(SH):
    _j = _i
    while _j + 1 < len(SH) and abs(SH[_j + 1]["t0"] - SH[_i]["t0"]) < 0.05: _j += 1
    if _j > _i:
        t0 = SH[_i]["t0"]
        ln = min(LINES, key=lambda L: abs(L["start"] - 0.06 - t0))
        span = max(ln["end"] - t0, 1.2 * (_j - _i + 1))
        for m in range(_i, _j + 1): SH[m]["t0"] = t0 + span * (m - _i) / (_j - _i + 1)
    _i = _j + 1
SH.sort(key=lambda s: s["t0"])
# длинные планы (>4.4 с) — «пунч-ин» склейки, время сцены продолжается
_ext = []
for _i, _s in enumerate(SH):
    _T1 = SH[_i + 1]["t0"] if _i + 1 < len(SH) else DUR
    _g = _T1 - _s["t0"]
    if _g > 4.4 and _s["scene"] != "card":
        _k = int(_g // 2.6)
        for _m in range(1, _k + 1):
            _c = dict(_s); _c["off"] = _g * _m / (_k + 1); _c["t0"] = _s["t0"] + _c["off"]; _c["T0o"] = _s["t0"]; _c["dur_o"] = _g
            _c["push"] = 0.04
            if _m % 2:
                _c["zoom0"] = 1.2; _c["cx"] = _s["cx"] + (-130 if (_i % 2) else 130); _c["cy"] = min(640, _s["cy"] + 40)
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
    off = s.get("off", 0.0); T0o = s.get("T0o", T0); sdur = s.get("dur_o", dur)
    S4.NOW[0] = t; K4.V3.NOW[0] = t
    rig._uid[0] = 0
    p = dict(s["p"]); p["_dur"] = sdur
    defs, body = S4.SCENES[s["scene"]](lt + off, sdur, p)
    q = ease(clamp(lt / max(0.5, dur)))
    z = s.get("zoom0", 1.02) + s["push"] * q
    sx, sy = shake(t, T0, 14, decay=5, freq=34) if s["shk"] else (0, 0)
    body = cam(body, z, s["cx"], s["cy"], sx, sy)
    ov = "".join(f(t, T0o) for f in s["ov"])
    dx = 5 * math.sin(t * 0.9) + 2 * math.sin(t * 2.3); dy = 4 * math.sin(t * 1.1 + 1) + 2 * math.sin(t * 2.9)
    vig = ('<radialGradient id="vig" cx="50%" cy="50%" r="72%"><stop offset=".6" stop-color="#000" stop-opacity="0"/>'
           '<stop offset="1" stop-color="#0a0d18" stop-opacity=".42"/></radialGradient>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
            f'<defs>{rig.DEFS}{A.AIR_DEFS}{I.DEFS}{S5.CCTV_DEF}{S6.GDEFS}{vig}{defs}</defs><rect width="{W}" height="{H}" fill="#000"/>'
            f'<g transform="translate({W/2+dx:.1f},{H/2+dy:.1f}) scale(1.015) translate({-W/2},{-H/2})">{body}</g>'
            f'{ov}<rect width="{W}" height="{H}" fill="url(#vig)"/></svg>')

if __name__ == "__main__" and sys.argv[1] == "stats":
    import statistics
    d = [SH[i+1]["t0"] - SH[i]["t0"] for i in range(len(SH)-1)]
    print("MISS", MISS); print("shots", len(SH), "mean", round(statistics.mean(d), 2), "median", round(statistics.median(d), 2), "max", round(max(d), 2), "min", round(min(d), 2))
    for i, x in enumerate(d):
        if x < 0.6 or x > 4.0: print("  ", round(SH[i]["t0"], 1), round(x, 2), SH[i]["scene"])
    sys.exit()
if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    n = int(DUR * FPS)
    a = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    b = int(sys.argv[4]) if len(sys.argv) > 4 else n - 1
    k = 0
    for i in range(a, min(b, n - 1) + 1):
        open(os.path.join(out, f"{k:05d}.svg"), "w").write(frame(i / FPS)); k += 1
