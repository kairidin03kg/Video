"""Эпизод 3 — «What If You Had Infinite IQ but Were Raised by Gorillas?» (~15 мин, озвучка Kokoro).
Планы привязаны к предложениям озвучки (lines.json: точные тайминги каждого предложения)."""
import json, math, os, sys, bisect
import make4 as K4
import make5 as K5          # сцены эп.2 (closeup2, people, …)
import rig
import scenes4 as S4
import scenes5 as S5
import scenes6 as S6
import assets2 as A
import island3 as I
from make import W, H, FPS, clamp, ease, lerp, shake, cam
from make4 import HT, BT, PL, PK, BU, BURST, AURA, MATH, stat_card

HERE = os.path.dirname(os.path.abspath(__file__))
LINES = json.load(open(os.path.join(HERE, "../../ep3_gorillas/audio/lines.json")))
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
ZB = "zbaby"; RUN = lambda i: "run"; WALK = lambda i: "walk"
J = "jungle"

# ======================= ХУК =======================
S(0.0, J, chars=[C(ZB, 1300, 1000, 50, "point", "smug", flip=True), C("brutus", 600, 1000, 46, "walk", "angry")], ov=[HT("infinite IQ...", 1180, 240, 0.3, 80)], push=0.08)
S("raised by gorillas", J, troop=[T(9, 880, 1010, 1, ("happy", "kind", "laughing"))], ov=[BT([("RAISED BY ", "#ffffff"), ("GORILLAS", "#ffd23f")], 960, 190, 0.2, 110)])
S("seven years old", "poachers", tod="dawn", chars=[C(ZB, 960, 1000, 60, "idle", "determined")], ov=[AGE("AGE 7")], push=0.12)
S("four-hundred-pound", "poachers", tod="dawn", chars=[C("titan", 520, 990, 50, "roar", "furious"), C(ZB, 960, 1000, 56, "idle", "determined"), C("vance2", 1450, 1000, 72, "point", "smug", flip=True)],
  ov=[PK("400 LB SILVERBACK", 520, 150, 0.2), PK("NET GUN", 1450, 150, 0.6)], shk=1)
close("The man is laughing", "vance2", "laughing", "laugh", bg="poachers")
close("The silverback is roaring", "titan", "furious", "roar", bg="poachers", shk=1, ov=[BURST("ROAAAR", 1450, 320, 0.1, 110, "#ff6b6b")])
close("And you?", ZB, "focused", "think", bg="poachers", ov=[MATH(800, 300)])
close("You're doing math", ZB, "smug", "idle", bg="poachers", ov=[AURA(800, 560, 380, 0.0), HT("doing math.", 1150, 940, 0.2, 76)])
S("nine seconds", "card", title=[("9 ", "#ffd23f"), ("SECONDS", "#ffffff")], sub="until the tree falls", size=170)
S("you're the one who cut it", J, tod="dawn", fall=None, chars=[C(ZB, 600, 1000, 56, "point", "smug")], ov=[PK("YOU CUT IT", 1500, 150, 0.4, arrow=(0, 200))], fx=1300, push=0.1)
S("we have to go back", J, tod="night", rain=True, chars=[C("koko", 300, 1000, 56, "run", "worried", x1=1500, tw=3.0, baby=True)], ov=[HT("let's go back.", 980, 240, 0.2, 84)])
# ======================= Младенец =======================
S("six months old", J, tod="rain", stream=True, stream_y=900, chars=[C("poach", 600, 1000, 50, "walk", "angry", x1=1100, tw=3)], ov=[AGE("6 MONTHS")])
S("There's a research camp", "camp", tod="rain", ov=[PK("RESEARCH CAMP", 1450, 420, 0.3)])
S("Your basket floats away", J, tod="night", stream=True, stream_y=880, rain=True, chars=[C(ZB, 350, 900, 26, "scared", "shocked", x1=1500, tw=4.0)], ov=[HT("floating away...", 1000, 240, 0.4, 76)], shk=1)
S("By morning", J, tod="dawn", stream=True, stream_y=900, chars=[C(ZB, 960, 990, 30, "idle", "worried")], ov=[PL("2 MILES DOWNSTREAM", 960, 160, 0.4, 44)], fy=800, push=0.14)
S("something huge is looking", J, tod="dawn", chars=[C("koko", 1200, 1000, 60, "idle", "shocked", flip=True), C(ZB, 760, 1000, 30, "idle", "shocked")], push=0.1)
S("It's a gorilla", J, tod="dawn", chars=[C("koko", 960, 1000, 64, "idle", "kind")], ov=[PK("MAMA KOKO", 960, 150, 0.4)])
close("She sniffs you", "koko", "suspicious", "idle", bgp=dict(tod="dawn"), look=(-6, 6))
close("Then she picks you up", "koko", "kind", "hold", baby=True, bgp=dict(tod="dawn"))
S("carries you home", J, tod="dawn", chars=[C("koko", 300, 1000, 56, "walk", "kind", x1=1500, tw=5, baby=True)], ov=[HT("home.", 1300, 240, 0.8, 90)])
# ======================= Язык горилл =======================
S("Most babies cry", J, nests=True, chars=[C(ZB, 960, 1000, 30, "idle", "focused")], ov=[HT("most babies cry...", 1000, 240, 0.1, 74)])
close("You listen", "zbaby", "focused", "think", ov=[HT("you listen.", 1150, 940, 0.1, 80)], s=170)
S("By eight months", "card", title=[("23 ", "#ffd23f"), ("GRUNTS", "#ffffff")], sub="6 hoots · 2 chest-beats", size=160)
S("One chest-beat", J, chars=[C("titan", 960, 1000, 58, "beat", "furious")], ov=[BU("\"I'm the boss\"", 1400, 330, 0.3, 46)], shk=1)
S("much quieter one", J, chars=[C("brutus", 960, 1000, 58, "beat", "worried")], ov=[BU("\"...please don't fight me\"", 1350, 330, 0.3, 40)])
S("By your first birthday", J, troop=[T(6, 900, 1000, 2)], chars=[C(ZB, 960, 1010, 36, "talk", "happy")], ov=[AGE("AGE 1"), HT("fluent gorilla.", 1000, 240, 0.6, 76)])
close("Your first word", "zbaby", "laughing", "talk", s=170, ov=[BU("Mmmrrr!", 1300, 330, 0.3, 60), PK("= MORE BANANAS", 1350, 520, 1.2)])
S("The troop thinks you're weird", J, troop=[T(8, 880, 1000, 3, ("suspicious", "shocked"))], chars=[C(ZB, 960, 1010, 36, "idle", "worried")])
S("You're small", J, chars=[C(ZB, 760, 1010, 36, "idle", "worried"), C("gkid", 1160, 1000, 50, "idle", "happy")], ov=[HT("small. hairless. can't climb.", 980, 240, 0.2, 64)])
S("A gorilla your age", J, chars=[C("gkid", 960, 1000, 54, "stand", "smug")], ov=[HT("one arm.", 1250, 240, 0.8, 80)])
S("And Brutus", J, chars=[C("brutus", 760, 1000, 56, "laugh", "laughing"), C(ZB, 1250, 1010, 36, "scared", "annoyed")], ov=[PK("BRUTUS", 760, 150, 0.3)])
close("every single day", "brutus", "laughing", "laugh", ov=[HT("every. single. day.", 1050, 940, 0.2, 70)])
close("But you have something", "zbaby", "smug", "idle", s=170, ov=[AURA(800, 560, 380, 0.1)])
# ======================= Возраст 2–3 =======================
S("When you're two", J, troop=[T(10, 880, 1000, 4, ("tired",), WALK, dx=60)], ov=[AGE("AGE 2"), PL("40 MIN TO FIGS", 960, 160, 0.4, 44)])
S("You look at the sun", "dirtmap", route=True, ov=[MATH(960, 300)])
S("takes eleven minutes", "card", title=[("40 MIN ", "#ff6b6b"), ("→ 11 MIN", "#7be07b")], size=130)
S("Nobody follows you", J, chars=[C(ZB, 300, 1010, 38, "walk", "determined", x1=1300, tw=4)])
S("eating figs for half an hour", J, figs=True, chars=[C(ZB, 1300, 1010, 38, "laugh", "happy")], ov=[HT("30 minutes early.", 900, 240, 0.4, 70)])
S("The next morning", J, troop=[T(12, 880, 1010, 5, ("happy",), WALK, dx=90, xs=(-200, 1200))], chars=[C(ZB, 1500, 1010, 38, "walk", "smug", x1=1800, tw=3)], ov=[HT("the whole troop.", 980, 240, 0.6, 76)])
S("When you're three", "card", title=[("AGE 3: ", "#ffffff"), ("LEOPARD", "#ffd23f")], size=150)
S("It's night", J, tod="night", nests=True, troop=[T(6, 900, 1000, 6, ("sleepy",), lambda i: "sleep")])
close("You're awake", "zbaby", "focused", "idle", bgp=dict(tod="night"), s=170, ov=[HT("counting leaves.", 1150, 940, 0.4, 70)])
S("two yellow eyes", J, tod="night", nests=True, eyes=(1450, 780), chars=[C("bibi", 1100, 990, 40, "sleep", "sleepy")], ov=[PK("BIBI", 1100, 150, 0.6)], push=0.14, fx=1300, fy=700)
S("You can't fight a leopard", "card", title=[("30 LB ", "#ffffff"), ("vs ", "#ff6b6b"), ("LEOPARD", "#ffd23f")], size=130)
close("Leopards hunt by surprise", "zbaby", "focused", "think", bgp=dict(tod="night"), s=170, ov=[MATH(800, 300)])
S("You don't have fire", J, tod="night", log=True, log_x=1200, chars=[C(ZB, 900, 1010, 38, "idle", "determined")], ov=[PK("HOLLOW LOG", 1200, 520, 0.5)])
S("You hit the log", J, tod="night", log=True, log_x=1100, drum=True, chars=[C(ZB, 850, 1010, 40, "dig", "determined")], ov=[BURST("BOOM", 1250, 360, 0.1, 100)], shk=1)
S("It echoes through", J, tod="night", log=True, log_x=960, drum=True, ov=[BURST("BOOM BOOM", 960, 300, 0.0, 120)], push=0.02, shk=1)
S("Every gorilla wakes up", J, tod="night", troop=[T(9, 880, 1000, 7, ("furious", "angry"), lambda i: "beat")], shk=1)
S("The leopard runs", J, tod="night", eyes=(1500, 760), chars=[C(ZB, 700, 1010, 40, "laugh", "happy"), C("bibi", 1100, 1000, 40, "idle", "shocked")], ov=[BURST("WHOOSH", 1400, 600, 0.1, 100, "#d8f0f8"), HT("gone.", 900, 240, 0.6, 90)])
S("In the morning", J, tod="dawn", chars=[C("titan", 1300, 1000, 58, "walk", "suspicious", x1=1000, tw=2.5, flip=True), C(ZB, 650, 1010, 38, "idle", "worried")], ov=[PK("TITAN · THE SILVERBACK", 1100, 150, 0.4)])
close("He looks at the log", "titan", "suspicious", "idle", look=(-8, 6))
close("He grunts once", "titan", "kind", "talk", ov=[BU("\"Not bad.\"", 1340, 330, 0.8, 54)])
S("that's when things start", "card", title=[("THEN IT GETS ", "#ffffff"), ("CRAZY", "#ffd23f")], size=130)
# ======================= Инструменты =======================
S("By age four", J, pulley="anim", chars=[C(ZB, 900, 1010, 44, "hold", "focused")], ov=[AGE("AGE 4")])
S("You tie vines", J, pulley="anim", chars=[C(ZB, 1150, 1010, 44, "point", "smug"), C("gkid", 700, 1000, 46, "idle", "shocked")], ov=[PK("PULLEY", 1450, 650, 0.3)])
S("You make a bridge", J, stream=True, bridge=True, chars=[C("gkid", 600, 950, 36, "walk", "happy", x1=1300, tw=3)], ov=[PK("BRIDGE", 960, 150, 0.4)])
S("You find a bark", J, chars=[C(ZB, 960, 1010, 46, "hold", "disgusted" if "disgusted" in S5.HG.EMO else "annoyed")], ov=[HT("tastes terrible.", 1250, 240, 0.4, 70)])
S("when Bibi gets sick", J, chars=[C("bibi", 800, 1000, 44, "sleep", "tired"), C(ZB, 1150, 1010, 44, "hold", "worried", flip=True)], ov=[PL("3 DAYS", 1600, 160, 0.6, 50)])
S("On the fourth day", J, chars=[C("bibi", 500, 1000, 44, "run", "laughing", x1=1500, tw=3)], ov=[HT("chasing butterflies.", 980, 240, 0.4, 70)])
close("Mama Koko starts", "koko", "kind", "hold", ov=[HT("the sick babies first.", 1080, 940, 0.4, 64)])
S("By age five", "dirtmap", ov=[AGE("AGE 5")])
S("Every river", "dirtmap", route=True, ov=[HT("every river. every leopard.", 980, 980, 0.3, 62, "#3a2c1c")])
S("The troop never goes hungry", J, figs=True, troop=[T(14, 870, 1010, 8, ("happy", "laughing"))])
S("fourteen gorillas", "card", title=[("14 ", "#ffffff"), ("→ 22", "#7be07b")], sub="gorillas", size=180)
# ======================= Брутус =======================
close("Brutus hates it", "brutus", "furious", "stomp", shk=1)
S("Brutus is going to be", J, chars=[C("brutus", 960, 1000, 60, "beat", "smug")], ov=[PK("FUTURE SILVERBACK", 960, 150, 0.3)])
close("He's strong", "brutus", "smug", "talk", ov=[HT("strong. loud. not smart.", 1020, 940, 0.2, 64)])
S("And now the whole troop listens", J, troop=[T(8, 900, 1000, 9, ("kind",))], chars=[C(ZB, 960, 1010, 40, "talk", "happy")])
S("So one day, Brutus challenges", J, chars=[C("brutus", 700, 1000, 60, "beat", "furious"), C(ZB, 1250, 1010, 42, "idle", "worried", flip=True)], ov=[BURST("CHALLENGE", 1400, 300, 0.4, 90, "#ff6b6b")], shk=1)
S("In gorilla world", J, troop=[T(10, 860, 1000, 10, ("shocked", "laughing"))], chars=[C("brutus", 700, 1010, 52, "beat", "furious"), C(ZB, 1200, 1015, 40, "idle", "worried")])
S("You're five", "card", title=[("5 YEARS ", "#ffffff"), ("vs ", "#ff6b6b"), ("300 LB", "#ffd23f")], size=130)
S("You don't fight him", "river", chars=[C(ZB, 500, 1000, 46, "walk", "smug", x1=700, tw=2)])
S("you skip it", "river", skip=(7, 0.2, True), chars=[C(ZB, 650, 1000, 46, "point", "smug")], ov=[PL("7 SKIPS", 1600, 160, 1.6, 50)])
S("It goes all the way", "river", skip=(7, 0.0, True), troop=[T(5, 960, 1020, 11, ("shocked",), xs=(1000, 1800))])
close("Brutus has never seen", "brutus", "shocked", "idle", bg="river")
S("He picks up a rock", "river", skip=(3, 0.3, False), chars=[C("brutus", 650, 1000, 56, "throw", "determined")], ov=[BURST("PLOP", 1000, 700, 1.0, 80, "#7df9ff")])
S("He tries again", "river", skip=(3, 0.2, False), chars=[C("brutus", 650, 1000, 56, "throw", "annoyed")], ov=[BURST("PLOP", 1000, 700, 0.9, 80, "#7df9ff")])
S("The whole troop is laughing", "river", troop=[T(8, 940, 1020, 12, ("laughing",), lambda i: "laugh", xs=(900, 1850))])
close("Brutus is so embarrassed", "brutus", "blushing", "sad", bg="river", ov=[HT("until dinner.", 1100, 940, 1.0, 70)])
S("You won", J, chars=[C(ZB, 760, 1010, 44, "idle", "smug"), C("brutus", 1500, 990, 40, "idle", "furious", flip=True)], ov=[HT("...and an enemy.", 1000, 240, 0.6, 76)])
# ======================= Потоп =======================
S("When you're six", J, tod="rain", rain=True, ov=[AGE("AGE 6")])
S("It rains for nine days", "card", title=[("9 DAYS ", "#ffffff"), ("OF RAIN", "#7df9ff")], size=150)
S("the river is getting louder", J, tod="rain", stream=True, stream_y=880, chars=[C(ZB, 960, 1000, 44, "idle", "worried")])
S("frogs are climbing", J, tod="rain", ov=[HT("frogs climbing trees...", 980, 240, 0.2, 70)])
close("Frogs don't climb trees", "zbaby", "suspicious", "think", bgp=dict(tod="rain"), s=170, ov=[MATH(800, 300)])
S("You check your dirt map", "dirtmap", ov=[PK("LOWEST POINT", 960, 300, 0.6, arrow=(0, 150))])
S("If the river keeps rising", J, tod="rain", flood=0.45, nests=True, ov=[HT("a lake by tomorrow.", 980, 240, 0.4, 72)])
S("You try to tell Titan", J, tod="rain", chars=[C(ZB, 700, 1010, 44, "talk", "worried"), C("titan", 1300, 1000, 56, "cross", "annoyed", flip=True)])
close("Gorillas have slept", "titan", "annoyed", "idle", bgp=dict(tod="rain"))
close("Brutus beats his chest", "brutus", "laughing", "beat", bgp=dict(tod="rain"), ov=[BU("Scared of rain!", 1340, 330, 0.4, 50)])
S("So you don't argue", J, tod="rain", pulley=0.0, chars=[C(ZB, 960, 1010, 44, "idle", "smug")], ov=[AURA(960, 640, 220, 0.2)])
S("You take every banana", "hill", tod="rain", chars=[C(ZB, 900, 880, 40, "carry", "determined", x1=300, tw=4.5)], ov=[HT("all night.", 1300, 240, 0.6, 80)])
S("the troop wakes up hungry", J, tod="rain", troop=[T(9, 880, 1000, 13, ("annoyed", "worried"))], ov=[HT("no bananas.", 980, 240, 0.4, 80)])
S("at the top of the hill", "hill", tod="rain", chars=[C(ZB, 900, 880, 40, "point", "smug", flip=True)], ov=[PK("ALL THE FOOD", 160, 360, 0.4, arrow=(0, 200))])
S("They follow the bananas", "hill", tod="rain", troop=[T(8, 820, 950, 14, ("happy",), WALK, dx=-70, xs=(700, 1400))])
S("Even Brutus follows", "hill", tod="rain", chars=[C("brutus", 1100, 900, 50, "walk", "annoyed", x1=700, tw=4, flip=True)], ov=[HT("complaining.", 1300, 240, 0.5, 74)])
S("That night, the river breaks", "hill", tod="rain", flood="anim", shk=1, ov=[BURST("CRASH", 1400, 400, 0.2, 110, "#7df9ff")])
S("You all sit in the cave", "hill", tod="rain", flood=0.85, fire=True, troop=[T(6, 700, 760, 15, ("shocked", "sleepy"), lambda i: "sit", xs=(-80, 360), s0=24, s1=30)])
S("The place where Brutus", J, tod="rain", flood=0.95, nests=True, ov=[HT("10 hours ago.", 980, 240, 0.4, 76)])
S("in the morning, Brutus leaves", J, tod="dawn", chars=[C("brutus", 1200, 1000, 54, "walk", "blushing", x1=1700, tw=3), C(ZB, 650, 1010, 44, "idle", "shocked")], ov=[PK("BANANA", 900, 600, 0.5, arrow=(0, 150))])
close("It's not a", "zbaby", "happy", "idle", bgp=dict(tod="dawn"), s=170, ov=[HT("but it's close.", 1150, 940, 0.8, 74)])
# ======================= Люди =======================
S("when you're seven, you hear", J, drone=(-200, 2100), chars=[C(ZB, 960, 1010, 50, "idle", "shocked", look=(0, -8))], ov=[AGE("AGE 7"), BURST("BZZZZ", 1500, 300, 0.3, 90, "#d8f0f8")])
S("It's a drone", J, drone=(400, 1600), troop=[T(6, 900, 1000, 16, ("shocked", "scared"))], ov=[HT("a drone.", 1000, 240, 0.3, 90)])
S("there's a woman", "camp", chars=[C("amara", 1100, 1000, 66, "walk", "happy", x1=800, tw=3, flip=True)])
S("Her name is Doctor Amara", "camp", chars=[C("amara", 800, 1000, 66, "hold", "focused")], ov=[PK("DR. AMARA", 800, 150, 0.3)])
S("she has no idea", "camp", chars=[C("amara", 1300, 1000, 66, "hold", "focused")], ov=[PK("WATCHING HER", 300, 300, 0.4, arrow=(0, 200))], fx=600)
S("You watch her for a week", "camp", tod="night", chars=[C("amara", 700, 1000, 66, "talk", "focused")], ov=[PL("7 DAYS", 1600, 160, 0.3, 50)])
close("You don't know English", "zbaby", "focused", "think", bg="camp", s=170, ov=[MATH(800, 300)])
S("she reads out loud", "camp", tod="night", chars=[C("amara", 760, 1000, 66, "talk", "kind")], ov=[BU("Day 41. Troop of 22...", 1200, 330, 0.3, 44)])
S("On day eight", "notebook", photo=False, lines=["Troop of 22.", "Silverback: TITAN", "One human child?!"], ov=[HT("one night.", 1500, 980, 1.4, 70, "#c0262b")])
close("You learn to read", "zbaby", "smug", "idle", bg="camp", bgp=dict(tod="night"), s=170, ov=[AURA(800, 560, 380, 0.1), STAT("ENGLISH", 0, "100%", 0.4)])
S("the page that changes everything", "notebook", ov=[])
S("It's not Amara's handwriting", "notebook", lines=["Silverback.", "Worth $2,000,000.", "Collect on the 14th."], ov=[PK("NOT AMARA", 400, 980, 0.4)])
close("There's someone else", "zbaby", "scared", "scared", bg="camp", bgp=dict(tod="night"), s=170, shk=1)
S("coming for Titan", J, tod="sunset", chars=[C("titan", 960, 1000, 60, "idle", "kind")], ov=[HT("they're coming for him.", 980, 240, 0.4, 70)], push=0.12)
# ======================= Предупреждение =======================
S("You try to warn", J, troop=[T(8, 880, 1000, 17, ("suspicious",))], chars=[C(ZB, 960, 1010, 44, "talk", "worried")])
S("There's no word", "card", title=[("NO WORD FOR ", "#ffffff"), ("\"NET GUN\"", "#ff6b6b")], size=110)
close("bad humans with loud sticks", "zbaby", "worried", "talk", s=170, ov=[BU("Bad humans! Loud sticks!", 1300, 320, 0.2, 44)])
close("Brutus says you're making", "brutus", "smug", "talk", ov=[BU("Liar!", 1360, 330, 0.3, 60)])
close("So you do it alone", "zbaby", "determined", "idle", s=170, ov=[HT("alone.", 1150, 940, 0.3, 90)])
S("You count the days", "card", title=[("3 DAYS ", "#ffd23f"), ("LEFT", "#ffffff")], sub="today is the 11th", size=150)
S("you follow the tire tracks", "poachers", tod="sunset", tent=True, chars=[C(ZB, 200, 1000, 46, "walk", "focused", x1=600, tw=3)])
S("Three trucks", "poachers", tod="sunset", tent=True, cage=True, people=[P(5, 900, 980, 18, ("smug", "laughing"), lambda i: "talk")], ov=[PK("3 TRUCKS · 1 CAGE", 960, 150, 0.2)])
S("His name is Vance", "close", bg="poachers", bgp=dict(tod="sunset"), chars=[C("vance2", 800, act="talk", emo="smug", propR=rig.PHONE)], ov=[PK("VANCE", 1350, 300, 0.2)])
S("He has eleven men", "card", title=[("11 MEN · 4 NET GUNS", "#ffffff")], sub="+ helicopter on the 14th", size=100)
close("You have a stick", "zbaby", "smug", "hold", bg="poachers", bgp=dict(tod="sunset"), s=170, ov=[AURA(800, 560, 380, 0.3), HT("and infinite IQ.", 1150, 940, 1.0, 70)])
S("You spend the whole night counting", "dirtmap", tod="night", route=True, ov=[MATH(960, 300)])
S("By sunrise", "card", title=[("399 ", "#7be07b"), ("/ 400", "#ffffff")], sub="plans work", size=170)
# ======================= Амара =======================
S("you go to Doctor Amara", "camp", chars=[C(ZB, 300, 1010, 46, "walk", "determined", x1=750, tw=3), C("amara", 1250, 1000, 66, "idle", "shocked", flip=True)])
close("She almost screams", "amara", "shocked", "scared", bg="camp", shk=1)
close("There are poachers", "zbaby", "determined", "talk", bg="camp", s=170, ov=[BU("I need your radio.", 1300, 320, 1.6, 48)])
close("She stares at you", "amara", "suspicious", "idle", bg="camp", ov=[HT("a really long time.", 1100, 940, 0.4, 66)])
S("That night, you go back", J, tod="night", nests=True, chars=[C("koko", 960, 1000, 60, "sit", "worried")], ov=[HT("one last night.", 980, 240, 0.4, 72)])
close("She always knows", "koko", "kind", "hold", bgp=dict(tod="night"), baby=True)
S("She pulls you into the nest", J, tod="night", nests=True, chars=[C("koko", 960, 1000, 64, "hug", "kind")])
close("You've calculated everything", "zbaby", "worried", "think", bgp=dict(tod="night"), s=170, ov=[MATH(800, 300)])
close("What happens to her", "koko", "sleepy", "sleep", bgp=dict(tod="night"))
S("So you don't sleep", J, tod="night", nests=True, chars=[C("koko", 960, 1000, 64, "sleep", "sleepy")], ov=[HT("thump... thump...", 1000, 240, 0.6, 70)], push=0.12)
close("for the first time in your life", "zbaby", "kind", "idle", bgp=dict(tod="night"), s=170, ov=[HT("you don't count.", 1150, 940, 0.6, 70)])
# ======================= Четырнадцатое =======================
S("The fourteenth", "card", title=[("THE ", "#ffffff"), ("14TH", "#ff6b6b")], sub="6:00 AM", size=180)
S("The poachers come in fast", "poachers", tod="dawn", people=[P(8, 880, 1000, 19, ("determined", "smug"), RUN, dx=180, xs=(-300, 900))], ov=[BURST("VROOM", 1500, 300, 0.2, 90)], shk=1)
S("They know exactly where", J, tod="dawn", drone=(1600, 400), chars=[C("titan", 960, 1000, 56, "sleep", "sleepy")])
S("They shoot the net", J, tod="dawn", chars=[C("titan", 960, 1000, 60, "roar", "furious")], ov=[BURST("FWOOMP", 1450, 300, 0.1, 100, "#ff6b6b")], shk=1)
S("Titan roars", "poachers", tod="dawn", trucks=False, chars=[C("titan", 960, 1000, 60, "roar", "furious")], net=(720, 380, 480, 560), ov=[BURST("ROAAAR", 1450, 300, 0.1, 110, "#ff6b6b")], shk=1)
S("He fights", "poachers", tod="dawn", trucks=False, chars=[C("titan", 960, 1000, 60, "stomp", "furious")], net=(720, 380, 480, 560), ov=[PK("STEEL WIRE", 960, 150, 0.4)])
S("Four men drag him", "poachers", tod="dawn", cage=True, cage_x=1500, chars=[C("titan", 900, 1000, 50, "scared", "sobbing")], net=(700, 520, 400, 440),
  people=[P(4, 960, 1000, 20, ("determined",), lambda i: "push", xs=(500, 1300))])
S("And then everything goes wrong", "card", title=[("EVERYTHING ", "#ffffff"), ("GOES WRONG", "#ff6b6b")], size=120)
S("Because Brutus was right", J, tod="dawn", chars=[C("brutus", 960, 1000, 60, "idle", "shocked")], ov=[PK("BRUTUS FOLLOWED YOU", 960, 150, 0.3)])
S("And when he sees Titan", J, tod="dawn", chars=[C("brutus", 300, 1000, 56, "run", "furious", x1=1600, tw=2)], shk=1, ov=[BURST("CHARGE", 1450, 300, 0.4, 100, "#ff6b6b")])
S("That's not in the plan", "card", title=[("NOT IN ", "#ffffff"), ("THE PLAN", "#ff6b6b")], size=150)
close("In one second, you recalculate", "zbaby", "shocked", "idle", bg="poachers", bgp=dict(tod="dawn"), s=170, ov=[MATH(800, 300), STAT("PLANS", 399, "0", 0.2)])
S("And you have nine seconds", "card", title=[("9", "#ffd23f")], sub="seconds", size=260)
S("You run between them", "poachers", tod="dawn", trucks=False, chars=[C(ZB, 200, 1000, 54, "run", "determined", x1=960, tw=1.6, then="cheer")])
S("A seven-year-old in a jungle", "poachers", tod="dawn", trucks=False, chars=[C("brutus", 450, 1000, 50, "stomp", "furious"), C(ZB, 960, 1000, 56, "cheer", "determined"),
  C("vance2", 1450, 1000, 70, "point", "smug", flip=True)], push=0.1)
close("Vance starts laughing", "vance2", "laughing", "laugh", bg="poachers", bgp=dict(tod="dawn"), ov=[BU("A kid?!", 1360, 330, 0.8, 60)])
close("You think a kid", "vance2", "smug", "talk", bg="poachers", bgp=dict(tod="dawn"), ov=[BU("You think a kid will stop me?", 1250, 320, 0.2, 40)])
close("You say", "zbaby", "smug", "talk", bg="poachers", bgp=dict(tod="dawn"), s=170, ov=[BU("No. I think a tree is.", 1300, 320, 0.4, 46)])
S("that dead tree", J, tod="dawn", fall=1.2, fall_x=1300, chars=[C("vance2", 700, 1000, 50, "idle", "shocked", look=(8, -6))], shk=1)
S("It crashes right across", "poachers", tod="dawn", fallen=True, people=[P(5, 900, 1000, 21, ("shocked", "scared"), RUN, dx=-200)], ov=[BURST("CRAAASH", 960, 300, 0.1, 130)], shk=1)
S("Then you hit the hollow log", J, tod="dawn", log=True, log_x=1100, drum=True, chars=[C(ZB, 800, 1010, 50, "dig", "furious")], ov=[BURST("BOOM", 1250, 360, 0.1, 100)], shk=1)
S("twenty-two gorillas answer", J, tod="dawn", troop=[T(14, 860, 1010, 22, ("furious", "angry"), lambda i: "beat")], ov=[BT([("22 ", "#ffd23f"), ("GORILLAS", "#ffffff")], 960, 190, 0.2)], shk=1)
S("They come out of the trees", J, tod="dawn", troop=[T(12, 860, 1010, 23, ("furious",), RUN, dx=200, xs=(-400, 1000))], shk=1)
S("so loud that the poachers", "poachers", tod="dawn", fallen=True, people=[P(6, 900, 1000, 24, ("scared", "shocked"), lambda i: "scared")], shk=1)
S("drops a net gun right into", "poachers", tod="dawn", trucks=False, bees=(1200, 700), people=[P(3, 950, 1000, 25, ("scared",), RUN, dx=-300, xs=(900, 1500))], ov=[PK("IN THE PLAN ✓", 600, 200, 0.8)])
S("runs straight into the river", "river", tod="dawn", people=[P(1, 960, 970, 26, ("scared",), RUN, dx=300, xs=(400, 500))], ov=[BURST("SPLASH", 1100, 700, 1.2, 100, "#7df9ff"), PK("ALSO IN THE PLAN ✓", 960, 150, 0.8)])
S("Vance runs for the helicopter", "poachers", tod="dawn", trucks=False, heli=0.0, chars=[C("vance2", 300, 1000, 60, "run", "scared", x1=1100, tw=2.5)])
S("But the clearing isn't empty", "poachers", tod="dawn", trucks=False, heli=-5, chars=[C("amara", 960, 1000, 70, "hold", "determined", propR=rig.PHONE)], push=0.1)
S("four park rangers", "poachers", tod="dawn", trucks=False, chars=[C("amara", 760, 1000, 66, "point", "smug"), C("ranger", 1100, 1000, 66, "idle", "determined"), C("ranger", 1300, 1000, 64, "idle", "determined"),
  C("ranger", 1500, 1000, 62, "idle", "determined")], ov=[PK("RANGERS + POLICE", 1300, 150, 0.4)])
close("exactly when to call them", "amara", "smug", "talk", bg="poachers", bgp=dict(tod="dawn"))
S("The helicopter takes Vance", "poachers", tod="dawn", trucks=False, heli=-5, heli_x=1300, chars=[C("vance2", 960, 1000, 66, "cry", "sobbing"), C("ranger", 1250, 1000, 66, "push", "determined", flip=True)],
  ov=[HT("just not where he wanted.", 980, 240, 0.8, 64)])
# ======================= Развязка =======================
S("Brutus is the one who pulls", "poachers", tod="dawn", trucks=False, chars=[C("titan", 800, 1000, 56, "sit", "tired"), C("brutus", 1200, 1000, 58, "stand", "determined", flip=True)], net=(560, 600, 360, 400))
S("He tears through", "poachers", tod="dawn", trucks=False, chars=[C("brutus", 960, 1000, 60, "beat", "furious")], ov=[BURST("RRRIP", 1450, 300, 0.2, 100)], shk=1)
S("And when Titan stands up", J, tod="dawn", chars=[C("titan", 960, 1000, 64, "stand", "kind")], push=0.1)
S("He walks over to you", J, tod="dawn", chars=[C("titan", 1350, 1000, 60, "walk", "kind", x1=1100, tw=2, flip=True), C(ZB, 700, 1010, 50, "idle", "shocked")])
close("It means", "titan", "kind", "idle", ov=[HT("family.", 1200, 940, 0.4, 110, "#ffd23f")])
S("Then Brutus walks over", J, tod="dawn", chars=[C("brutus", 1400, 1000, 56, "walk", "blushing", x1=1150, tw=2, flip=True), C(ZB, 700, 1010, 50, "idle", "happy")])
S("And he skips it", "river", tod="dawn", skip=(2, 0.2, True), chars=[C("brutus", 650, 1000, 56, "throw", "determined")], ov=[PL("2 SKIPS", 1600, 160, 1.3, 50)])
close("He looks at you like", "brutus", "worried", "idle", bg="river", bgp=dict(tod="dawn"), ov=[HT("waiting for a grade.", 1050, 940, 0.4, 64)])
close("You give him the happiest", "zbaby", "laughing", "laugh", bg="river", bgp=dict(tod="dawn"), s=170, ov=[BURST("A+", 1400, 320, 0.3, 120)])
# ======================= Выбор =======================
S("That night, Doctor Amara", "camp", tod="night", chars=[C("amara", 760, 1000, 66, "talk", "kind"), C(ZB, 1150, 1010, 50, "idle", "worried", flip=True)])
close("You could come with me", "amara", "kind", "talk", bg="camp", bgp=dict(tod="night"), ov=[BU("You could do anything.", 1300, 320, 2.0, 46)])
S("You look at the city lights", "phone", ov=[HT("millions of people.", 1450, 240, 0.4, 66)])
S("And then you look behind you", J, tod="night", chars=[C("koko", 960, 1000, 62, "hold", "worried")], ov=[PK("WAITING 3 HOURS", 960, 150, 0.4)], push=0.12)
close("She doesn't understand English", "koko", "worried", "hug", bgp=dict(tod="night"))
close("You do the math", "zbaby", "focused", "think", bg="camp", bgp=dict(tod="night"), s=170, ov=[MATH(800, 300), PL("0.4 SECONDS", 1600, 140, 0.5)])
S("You stay", J, tod="night", chars=[C(ZB, 400, 1010, 50, "run", "happy", x1=850, tw=1.2, then="idle"), C("koko", 1150, 1000, 62, "hug", "crying", flip=True)], ov=[HT("you stay.", 1300, 240, 0.4, 100)])
S("But you don't stay the same", "card", title=[("BUT YOU DON'T ", "#ffffff"), ("STAY THE SAME", "#ffd23f")], size=110)
S("With Amara's help", J, troop=[T(10, 880, 1010, 27, ("happy", "kind"))], chars=[C("amara", 700, 1000, 60, "talk", "happy"), C("ranger", 1250, 1000, 58, "idle", "kind")], ov=[PK("PROTECTED PARK", 960, 150, 0.4)])
S("You build the gorillas a warning", J, log=True, log_x=960, drum=True, ov=[PL("3 MILES", 1600, 160, 0.4, 50), BURST("BOOM", 960, 380, 0.3, 100)])
S("You learn every human language", "card", title=[("EVERY ", "#ffffff"), ("LANGUAGE", "#ffd23f")], sub="in one year", size=130)
S("first gorilla dictionary", "notebook", photo=True, lines=["GORILLA DICTIONARY", "23 grunts · 6 hoots", "2 chest-beats"])
S("Ten years later", J, people=[P(14, 840, 960, 28, ("happy", "shocked"), lambda i: "point", xs=(100, 900))], chars=[C("zero", 1350, 1000, 70, "talk", "kind")], ov=[PL("10 YEARS LATER", 960, 140, 0.2, 50)])
close("They ask you", "zero", "kind", "talk", ov=[BU("Smartest person on Earth?", 1300, 320, 0.4, 44)])
close("You tell them", "zero", "smug", "talk", ov=[BU("Not even in my family.", 1300, 320, 0.4, 46)])
S("Mama Koko found a baby", J, tod="dawn", chars=[C("koko", 960, 1000, 64, "hold", "kind", baby=True)], push=0.1)
S("Titan let a hairless kid", J, chars=[C("titan", 960, 1000, 60, "beat", "happy")])
S("And Brutus learned to say sorry", "river", skip=(2, 0.4, True), chars=[C("brutus", 650, 1000, 56, "throw", "happy")])
S("You can solve any equation", J, tod="sunset", troop=[T(12, 870, 1010, 29, ("happy", "kind", "laughing"))], chars=[C("zero", 960, 1010, 64, "cheer", "laughing")], ov=[HT("they solved the one that matters.", 960, 240, 1.2, 60)])
S("would you rather", "card", title=[("∞ IQ ", "#ffd23f"), ("or ", "#ffffff"), ("FAMILY?", "#ff6b9a")], size=150)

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
    if _g > 4.4:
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

if __name__ == "__main__":
    out = sys.argv[2]; os.makedirs(out, exist_ok=True)
    n = int(DUR * FPS)
    a = int(sys.argv[3]) if len(sys.argv) > 3 else 0
    b = int(sys.argv[4]) if len(sys.argv) > 4 else n - 1
    k = 0
    for i in range(a, min(b, n - 1) + 1):
        open(os.path.join(out, f"{k:05d}.svg"), "w").write(frame(i / FPS)); k += 1
