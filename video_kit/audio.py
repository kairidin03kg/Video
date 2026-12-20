# python3 -I video_kit/audio.py — собирает звук: голос + синтезированные шумы + музыка → mix.wav
import json, re, subprocess, os, sys
import numpy as np

D = os.path.dirname(os.path.abspath(__file__))
SR = 48000
TL = json.loads(re.sub(r'^const TL = |;\s*if \(typeof module.*$', '', open(os.path.join(D, 'timeline.js')).read().strip(), flags=re.S))
DUR = TL['dur']
N = int(SR * DUR)
rng = np.random.default_rng(7)
vo = np.zeros(N); sfx = np.zeros(N); mus = np.zeros(N)

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

def put(buf, t, x, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if i < N and j > i: buf[i:j] += x[:j - i] * g

def env(n, a=.003, d=.1):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def lp(x, k):  # простой одно-полюсный фильтр
    y = np.zeros_like(x); a = k; acc = 0.0
    for i in range(len(x)): acc += a * (x[i] - acc); y[i] = acc
    return y

def noise(n): return rng.standard_normal(n)

def thump(f0=90, f1=45, dur=.25, d=.08):
    n = int(SR * dur); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / .04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, d)

def whoosh(dur=.18, bright=.25):
    n = int(SR * dur); t = np.arange(n) / SR
    e = np.sin(np.pi * t / dur) ** 2
    return lp(noise(n), bright) * e

def hit(strength=1.0):
    x = thump(130, 55, .3, .07 + .05 * strength) * 1.0
    n = int(SR * .08); x[:n] += lp(noise(n), .5) * env(n, .001, .015) * .8
    return x * (.5 + .5 * strength)

def chime(f0, f1, dur):
    n = int(SR * dur); t = np.arange(n) / SR; f = np.linspace(f0, f1, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .01, dur / 3)

def metal(dur=.8):
    n = int(SR * dur); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t / (dur / (1 + k))) for k, f in enumerate([1870, 2630, 3410, 4880])) * .25

# --- голос
for t0, s, idx in TL['vo']:
    put(vo, t0, load(os.path.join(D, 'vo', f'vo_{idx}.wav')), 1.0)

# --- шаги (из событий рендера)
evs = json.load(open(os.path.join(D, 'events.json'))) if os.path.exists(os.path.join(D, 'events.json')) else []
for t, kind in evs:
    if kind == 'step': put(sfx, t, thump(80, 50, .12, .03) * .35 + np.pad(lp(noise(int(SR * .03)), .6) * env(int(SR * .03), .001, .008) * .12, (0, int(SR * .09))))

# --- удары
for t0, arm, v in TL['punches']:
    put(sfx, t0 - .04, whoosh(.14, .35), .25)
    put(sfx, t0 + .07, hit(v), .9)
for t0, v in TL['kicks']:
    put(sfx, t0 - .05, whoosh(.22, .3), .35); put(sfx, t0 + .12, hit(1.4), 1.0)
# привет
put(sfx, 3.75, chime(700, 1100, .18), .12)
# падение
put(sfx, TL['fall'], whoosh(.35, .2), .35); put(sfx, TL['fall'] + .02, hit(1.2), .7)
put(sfx, TL['thud'], thump(70, 35, .5, .14), 1.1); put(sfx, TL['thud'] + .03, lp(noise(int(SR * .2)), .3) * env(int(SR * .2), .002, .05), .3)
# звёздочки над головой
for k in range(4): put(sfx, 8.7 + k * .22, chime(1600 + 200 * (k % 2), 2000, .15), .08)
# подъём
put(sfx, 10.5, whoosh(.5, .15), .25)
# решающий удар: нарастание → тишина → удар, обрыв цепи, грохот ящиков
big = TL['big']
n = int(SR * (big - 22.3)); t = np.arange(n) / SR
riser = lp(noise(n), .05) * (t / t[-1]) ** 2 + np.sin(2 * np.pi * np.cumsum(np.linspace(200, 900, n)) / SR) * (t / t[-1]) ** 3 * .25
put(sfx, 22.3, riser, .35)
put(sfx, big - .05, whoosh(.18, .45), .5)
boom = thump(110, 32, 1.4, .35) * 1.4; m = int(SR * .25); boom[:m] += lp(noise(m), .6) * env(m, .001, .05)
put(sfx, big + .13, boom, 1.0); put(sfx, big + .13, metal(.9), .5)
cr = lp(noise(int(SR * .9)), .4) * env(int(SR * .9), .002, .18)
put(sfx, TL['crash'], cr, .6)
for k, dt in enumerate([0, .09, .21, .33]): put(sfx, TL['crash'] + dt, thump(160 - 25 * k, 70, .25, .05), .5)
# прыжок и приземление
put(sfx, 25.65, whoosh(.25, .3), .2); put(sfx, 26.45, thump(80, 45, .25, .06), .5)
put(sfx, 25.6, chime(900, 1500, .25), .1)

# --- музыка: 96 BPM, Am–F–C–G, после удара мажор C–G–Am–F
bpm = 96; beat = 60 / bpm; tt = np.arange(N) / SR
def note(f, t0, dur, amp=1.0, kind='pad'):
    n = int(SR * dur); t = np.arange(n) / SR
    if kind == 'pad':
        w = sum(np.sin(2 * np.pi * f * m_ * (1 + dt) * t) / m_ for m_, dt in [(1, 0), (1, .004), (2, -.003), (3, .002)])
        e = np.minimum(1, t / .25) * np.minimum(1, (dur - t) / .3)
    else:  # bass
        w = np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t); e = np.minimum(1, t / .01) * np.exp(-t / .5)
    put(mus, t0, w * e * amp)
A, F_, C, G = 220.0, 174.61, 261.63, 196.0
chords1 = [(A, [0, 3, 7]), (F_, [0, 4, 7]), (C, [0, 4, 7]), (G, [0, 4, 7])]
chords2 = [(C, [0, 4, 7]), (G, [0, 4, 7]), (A, [0, 3, 7]), (F_, [0, 4, 7])]
bar = beat * 4
t0 = 0.0; k = 0
while t0 < big:
    root, iv = chords1[k % 4]
    d = min(bar, big - t0)
    for s_ in iv: note(root * 2 ** (s_ / 12), t0, d, .09)
    if t0 >= 5.0: note(root / 2, t0, d, .22, 'bass'); note(root / 2, t0 + 2 * beat, max(.1, d - 2 * beat), .18, 'bass')
    t0 += bar; k += 1
t0 = big + .6; k = 0
while t0 < DUR:
    root, iv = chords2[k % 4]; d = min(bar, DUR - t0)
    for s_ in iv: note(root * 2 ** (s_ / 12), t0, d, .1)
    for s_ in iv: note(root * 2 * 2 ** (s_ / 12), t0, d, .035)
    note(root / 2, t0, d, .25, 'bass'); t0 += bar; k += 1
# ударные: бочка, хэт
kick = thump(120, 45, .3, .09); hat = lp(noise(int(SR * .05)), .9) * env(int(SR * .05), .001, .012)
b = 0
while b * beat < DUR:
    tb = b * beat
    if not (big - .3 < tb < big + .55):
        lvl = 0 if tb < 5 else (.6 if tb < 13 else (1.0 if tb < 22 else .8))
        if tb > big: lvl = .9
        if lvl and b % 2 == 0: put(mus, tb, kick, .55 * lvl)
        if lvl and tb >= 13: put(mus, tb + beat / 2, hat, .12 * lvl); put(mus, tb, hat, .07 * lvl)
    b += 1
mus[int((big - .02) * SR):int((big + .13) * SR)] = 0  # провал тишины перед ударом
fade = np.ones(N); fi = int((DUR - 1.2) * SR); fade[fi:] = np.linspace(1, 0, N - fi); mus *= fade

# --- микс: музыка проседает под голосом
vo_env = np.convolve(np.abs(vo), np.ones(int(SR * .15)) / int(SR * .15), mode='same')
duck = 1 - .55 * np.clip(vo_env / (vo_env.max() * .15 + 1e-9), 0, 1)
mix = vo * 1.0 + sfx * .7 + mus * .55 * duck
mix /= max(1e-9, np.abs(mix).max()) / .89
st = np.stack([mix, mix], 1).astype(np.float32)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', os.path.join(D, 'mix.wav')], input=st.tobytes(), check=True)
print('ok mix.wav', len(evs), 'events')
