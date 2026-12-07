#!/usr/bin/env python3
"""Звук эпизода: голос по timeline.json + музыка по актам + SFX.  python3 audio.py TIMELINE.json OUT_DIR"""
import json, subprocess, sys
import numpy as np

SR = 48000
tl = json.load(open(sys.argv[1]))
out = sys.argv[2]
L = tl['lines']
TOTAL = tl['total']
N = int(SR * TOTAL)
rng = np.random.default_rng(3)


def load(fn):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', fn, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                                        capture_output=True).stdout, np.float32)


def put(buf, x, t, g=1.0):
    i = int(t * SR)
    if i < 0:
        x, i = x[-i:], 0
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[:j - i] * g


def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def tone(f, dur, harm=(1, .5, .25, .12), decay=0.5, det=0.0):
    t = np.arange(int(dur * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * (k + 1) * (1 + det) * t) * np.exp(-t * (k + 1) * 0.8 / decay) for k, a in enumerate(harm))
    return s * env(len(t), 0.004, decay * 1.5)


def midi(n):
    return 440 * 2 ** ((n - 69) / 12)


def lowpass(x, k):  # скользящее среднее
    c = np.cumsum(np.insert(x, 0, 0))
    y = (c[k:] - c[:-k]) / k
    return np.concatenate([y, np.zeros(k - 1)])


def noise(dur):
    return rng.standard_normal(int(dur * SR))


# ---------- голос ----------
voice = np.zeros(N, np.float32)
for i, l in enumerate(L):
    if l['text'] and l['dur'] > 0:
        put(voice, load(l['wav']), l['start'])

# ---------- секции музыки ----------
def find(*subs):  # маркер секции: первая строка, содержащая любой из вариантов (ru/en)
    for l in L:
        if any(x in l['text'] for x in subs):
            return l['start']
    raise KeyError(subs)

MUS = [(l['start'], l['music']) for l in L if l.get('music')]
marks = MUS + [(TOTAL, None)] if MUS else [(0, 'tense'), (find('Маме сорок лет', 'Mom is turning forty', "You're carrying Mom's"), 'happy'),
         (find('А потом ты понимаешь', 'And then you realize'), 'bright'),
         (find('Но ты начинаешь замечать', 'But you start noticing'), 'dark'),
         (find('Ты должен остановиться', 'You need to stop'), 'tense'),
         (find('Суббота. День рождения', "Saturday. Leo's birthday"), 'dark'),
         (find('Ты кладёшь пульт в ящик', 'You put the remote in your desk'), 'warm'),
         (find('Восемь лет Соне вы празднуете', "You celebrate Sophie's eighth"), 'tense'),
         (find('Пульт в твоей руке трескается', 'The remote cracks in your hand'), 'warm'),
         (find('Через год маме', 'A year later, Mom turns'), 'happy'),
         (find('Пульт лежит в ящике. Сломанный', 'The remote sits in the drawer. Broken'), 'warm'), (TOTAL, None)]
mus = np.zeros(N)
beat = 60 / 100
bar = 4 * beat
PROG = {'happy': [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]],
        'bright': [[62, 66, 69], [57, 61, 64], [59, 62, 66], [55, 59, 62]],
        'dark': [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]],
        'tense': [[57, 60, 64], [57, 60, 63], [53, 57, 60], [52, 56, 59]],
        'warm': [[53, 57, 60, 64], [60, 64, 67, 71], [57, 60, 64, 67], [55, 59, 62, 65]]}


def section(a, b, kind):
    t, bi = a, 0
    while t < b - 0.05:
        ch = PROG[kind][bi % 4]
        bl = min(bar, b - t)
        tt = np.arange(int(bl * SR)) / SR
        fade = np.minimum(1, tt / 0.05) * np.minimum(1, (bl - tt) / 0.05)
        if kind in ('happy', 'bright'):
            put(mus, tone(midi(ch[0] - 24), bl, (1, .3, .1), 0.9) * fade[:int(bl * SR)], t, 0.3)
            arp = [ch[0], ch[1], ch[2], ch[1] + 12, ch[2], ch[1], ch[0] + 12, ch[2]]
            for k, n in enumerate(arp):
                if k * beat / 2 < bl:
                    put(mus, tone(midi(n + 12), 0.6, (1, .45, .2, .1, .05), 0.22, 0.001), t + k * beat / 2, 0.15 if k % 2 == 0 else 0.1)
            for k in range(8):
                if k * beat / 2 + beat / 4 < bl:
                    nz = noise(0.05) * env(int(0.05 * SR), 0.002, 0.015)
                    put(mus, np.diff(nz, prepend=0), t + k * beat / 2 + beat / 4, 0.05)
            if kind == 'bright':
                for k in range(4):
                    if k * beat < bl:
                        put(mus, tone(55, 0.3, (1, .3), 0.08), t + k * beat, 0.45)
        elif kind == 'dark':
            pad = sum(np.sin(2 * np.pi * midi(n) * tt) + 0.35 * np.sin(2 * np.pi * midi(n) * 2.003 * tt) for n in ch)
            put(mus, pad * np.minimum(1, tt / 0.6) * np.minimum(1, (bl - tt) / 0.6), t, 0.05)
            put(mus, tone(midi(ch[0] - 24), bl, (1, .2), 1.2), t, 0.28)
            put(mus, tone(midi(ch[2] + 12), 1.2, (1, .3, .1), 0.6), t + beat * 2, 0.08)
        elif kind == 'tense':
            for k in range(8):
                if k * beat / 2 < bl:
                    put(mus, tone(midi(ch[0] - 12), 0.25, (1, .6, .3), 0.07), t + k * beat / 2, 0.22)
                    put(mus, np.diff(noise(0.02), prepend=0) * env(int(0.02 * SR), 0.001, 0.005), t + k * beat / 2, 0.06)
            pad = sum(np.sin(2 * np.pi * midi(n) * tt) for n in ch)
            put(mus, pad * np.minimum(1, tt / 0.3) * np.minimum(1, (bl - tt) / 0.3), t, 0.035)
            put(mus, tone(45, 0.4, (1,), 0.15), t, 0.5)
        elif kind == 'warm':
            put(mus, tone(midi(ch[0] - 24), bl, (1, .2), 1.4), t, 0.25)
            for k, n in enumerate(ch + [ch[2] + 12]):
                if k * beat * 0.8 < bl:
                    put(mus, tone(midi(n + 12), 1.6, (1, .3, .15, .05), 0.7), t + k * beat * 0.8, 0.1)
        t += bar
        bi += 1


for (a, k), (b, _) in zip(marks, marks[1:]):
    section(a, b, k)

# ---------- SFX ----------
sfx = np.zeros(N)


def whoosh(d=0.6):
    x = lowpass(noise(d), 12)
    tt = np.arange(len(x)) / SR
    return x * np.sin(np.pi * tt / d) ** 2


def rewind_snd(d=0.75):
    tt = np.arange(int(d * SR)) / SR
    f = 600 + 2400 * (tt / d) ** 1.5
    sweep = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4
    chatter = np.sign(np.sin(2 * np.pi * 38 * tt)) * lowpass(noise(d), 4) * 0.5
    return (sweep + chatter) * np.minimum(1, tt / 0.03) * np.minimum(1, (d - tt) / 0.08)


def click():
    return np.diff(noise(0.02), prepend=0) * env(int(0.02 * SR), 0.0005, 0.004) + tone(1800, 0.02, (1,), 0.01)


def ding(f=1318):
    return tone(f, 0.9, (1, 0, .3, 0, .1), 0.35) + 0.5 * tone(f * 1.5, 0.9, (1,), 0.25)


def cheer(d=2.5):
    x = lowpass(noise(d), 3) - lowpass(noise(d), 40)
    tt = np.arange(len(x)) / SR
    return x * np.minimum(1, tt / 0.3) * np.minimum(1, (d - tt) / 0.8)


for i, l in enumerate(L):
    t = l['start']
    fl, acts, ins = l['flags'], l['acts'], l.get('insert')
    if 'thought' in fl:  # мерцающий «звон мысли»
        for k, f in enumerate((1568, 2093, 2637)):
            put(sfx, tone(f, 0.5, (1, .3), 0.18), t - 0.12 + k * 0.05, 0.05)
    if ins in ('test_paper', 'stat', 'news'):
        put(sfx, ding(1760), t + 0.15, 0.14)
    if ins == 'cash':
        for k in range(6):
            put(sfx, ding(1200 + k * 110), t + 0.1 + k * 0.12, 0.12)
    if 'vanish' in acts or 'appear' in acts or ins == 'hands':  # мерцающий «вжух» невидимости
        put(sfx, whoosh(0.6), t + 0.25, 0.3)
        for k, f in enumerate((2637, 2093, 1568, 1319) if 'vanish' in acts or ins == 'hands' else (1319, 1568, 2093, 2637)):
            put(sfx, tone(f, 0.45, (1, .3), 0.15), t + 0.3 + k * 0.09, 0.05)
    if 'jumpscare' in acts:
        put(sfx, tone(90, 0.3, (1, .5), 0.1), t, 0.4)
    if ins == 'mirror':
        put(sfx, ding(1568), t + 0.15, 0.12)
    if 'glitch' in acts:
        for k in range(8):
            put(sfx, tone(1800 + 300 * (k % 3), 0.06, (1,), 0.01), t + 0.2 + k * 0.17, 0.05)
    if 'noise' in acts:
        x = sum(lowpass(noise(l['dur'] + 0.5), 6 + 4 * k) for k in range(3))
        tt = np.arange(len(x)) / SR
        put(sfx, x * np.minimum(1, tt / 0.4) * np.minimum(1, (tt[-1] - tt) / 0.4), t, 0.04)
    if ins == 'remote_press':
        put(sfx, click(), t + 0.2, 0.8)
        if 'rewind' in fl:
            put(sfx, rewind_snd(0.8), t + 0.3, 0.35)
    if 'punch' in fl:
        put(sfx, whoosh(0.35), t - 0.12, 0.35)
        put(sfx, tone(70, 0.4, (1, .4), 0.12), t, 0.5)
    if ins in ('money', 'quiz_score'):
        for k in range(6):
            put(sfx, ding(1200 + k * 110), t + 0.1 + k * 0.12, 0.12)
    if ins == 'cake_fall':
        put(sfx, tone(900, 0.3, (1,), 0.1) * np.linspace(1, 0, int(0.3 * SR)), t + 0.1, 0.3)
        put(sfx, lowpass(noise(0.3), 8) * env(int(0.3 * SR), 0.002, 0.08), t + 0.85, 0.6)
    if ins == 'remote_crack':
        put(sfx, np.diff(noise(0.3), prepend=0) * env(int(0.3 * SR), 0.001, 0.06), t + 0.3, 0.5)
    if 'crowd' in acts or (l['loc'] == 'stadium' and 'punch' in fl):
        put(sfx, cheer(2.6), t, 0.35)
    if 'kick' in acts:
        put(sfx, tone(110, 0.15, (1, .5), 0.04) + lowpass(noise(0.15), 3) * env(int(0.15 * SR), 0.001, 0.03), t + 0.25, 0.5)
    if 'car' in acts or 'newcar' in acts:
        d = l['dur'] + 0.3
        tt = np.arange(int(d * SR)) / SR
        put(sfx, (np.sin(2 * np.pi * 48 * tt) + 0.3 * lowpass(noise(d), 30)) * np.minimum(1, tt / 0.3) * np.minimum(1, (d - tt) / 0.3), t, 0.12)
    if 'bus_brake' in acts:
        tt = np.arange(int(1.2 * SR)) / SR
        put(sfx, np.sin(2 * np.pi * (2400 - 600 * tt) * tt) * np.exp(-tt * 1.5), t + 0.1, 0.18)
    if 'shelf' in acts:
        for k in range(10):
            put(sfx, tone(400 + rng.random() * 600, 0.15, (1, .5), 0.04), t + 0.2 + k * 0.05, 0.2)
    if 'confetti' in acts:
        put(sfx, cheer(2.0), t, 0.3)
    if 'subscribe' in fl:
        put(sfx, tone(880, 0.15, (1,), 0.05), t + 0.3, 0.15)
        put(sfx, click(), t + 1.9, 0.8)
        put(sfx, ding(2093), t + 1.95, 0.12)

for name, arr in [('voice', voice), ('music', mus), ('sfx', sfx)]:
    a = np.asarray(arr, np.float32)
    a = a / (np.abs(a).max() + 1e-9) * 0.9
    a.tofile(f"{out}/{name}.f32")
print('ok', round(TOTAL, 1))
