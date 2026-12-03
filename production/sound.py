"""Procedural sound design: music bed + SFX keyed to timing.json, mixed under the voice.

    python3 sound.py   ->  audio/mix.wav (44.1 kHz stereo) + words.json (caption timings)
"""
import json
import os
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
T = json.load(open(os.path.join(HERE, "timing.json")))
P = T["phrases"]
DUR = T["duration"]
N = int(SR * DUR)
rng = np.random.default_rng(7)


def ps(i, o=0.0):
    return P[i]["start"] + o


def pe(i, o=0.0):
    return P[i]["end"] + o


def t_(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.005, r=0.1):
    e = np.ones(n)
    na, nr = int(SR * a), int(SR * r)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")


sfx = np.zeros(N)


def add(buf, t, x, g=1.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    x = x[: len(buf) - i]
    buf[i:i + len(x)] += g * x


# ---------------------------------------------------------------- sfx library
def pop(f=900):
    tt = t_(0.09)
    fr = f * (1 + 2.5 * np.exp(-tt * 60))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 40)


def whoosh(d=0.45):
    n = int(SR * d)
    x = rng.standard_normal(n)
    x = lowpass(x, 6) - lowpass(x, 60)
    e = np.sin(np.linspace(0, np.pi, n)) ** 2
    return x * e * 0.6


def thud(f=70):
    tt = t_(0.25)
    return (np.sin(2 * np.pi * f * tt * (1 + np.exp(-tt * 30))) * np.exp(-tt * 18)
            + 0.3 * lowpass(rng.standard_normal(len(tt)), 20) * np.exp(-tt * 30))


def dig():
    tt = t_(0.18)
    return lowpass(rng.standard_normal(len(tt)), 3) * np.exp(-tt * 25) * 0.8 + 0.5 * thud(90)[: len(tt)]


def clack():
    tt = t_(0.08)
    return (np.sin(2 * np.pi * 420 * tt) + 0.5 * rng.standard_normal(len(tt))) * np.exp(-tt * 70)


def chime(notes=(1046, 1318, 1568), gap=0.07):
    out = np.zeros(int(SR * (gap * len(notes) + 0.6)))
    for i, f in enumerate(notes):
        tt = t_(0.6)
        x = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 7)
        add(out, i * gap, x, 0.5)
    return out


def buzz(d=0.45):
    tt = t_(d)
    x = np.sign(np.sin(2 * np.pi * 110 * tt)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * tt)) * 0.5
    return lowpass(x, 8) * env(len(tt), 0.01, 0.08) * 0.5


def zip_(d=1.6):
    tt = t_(d)
    f = 300 + 1500 * (tt / d) ** 1.5
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * tt))
    return lowpass(x, 5) * env(len(tt), 0.05, 0.1) * 0.25


def rumble(d=1.3):
    tt = t_(d)
    x = lowpass(rng.standard_normal(len(tt)), 200) * 6
    return (x + 0.5 * np.sin(2 * np.pi * 45 * tt)) * env(len(tt), 0.2, 0.4)


def powerdown(d=0.8):
    tt = t_(d)
    f = 600 * np.exp(-tt * 3.5) + 40
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.01, 0.3) * 0.7


def slide_whistle(f0, f1, d):
    tt = t_(d)
    f = f0 + (f1 - f0) * tt / d
    vib = 1 + 0.02 * np.sin(2 * np.pi * 6 * tt)
    return np.sin(2 * np.pi * np.cumsum(f * vib) / SR) * env(len(tt), 0.02, 0.1) * 0.45


def uhoh():
    out = np.zeros(int(SR * 0.9))
    for i, (f, d) in enumerate(((523, 0.22), (392, 0.5))):
        tt = t_(d)
        x = (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2 * f * tt)
             + 0.2 * np.sin(2 * np.pi * 3 * f * tt)) * env(len(tt), 0.01, 0.15)
        add(out, i * 0.25, x, 0.5)
    return out


def step():
    tt = t_(0.06)
    return lowpass(rng.standard_normal(len(tt)), 10) * np.exp(-tt * 60) * 0.5


def sparkle():
    out = np.zeros(int(SR * 0.6))
    for i in range(6):
        f = 1800 + 400 * rng.random()
        tt = t_(0.25)
        add(out, i * 0.05, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 18), 0.3)
    return out


def ding():
    tt = t_(0.5)
    return (np.sin(2 * np.pi * 1760 * tt) + 0.4 * np.sin(2 * np.pi * 2640 * tt)) * np.exp(-tt * 9) * 0.5


# ------------------------------------------------------------------ sfx cues
SHOT_T = [ps(1, 0.35), ps(2, 0.25), ps(3, 0.5), ps(5, 0.4), ps(7, 0.5), ps(8, 0.5), ps(9, 0.4), ps(11, 0.4),
          ps(13, 0.45), ps(15, 0.4), ps(17, 0.4), ps(19, 0.35), ps(20, 0.4), ps(21, 0.35), ps(23, 0.35),
          ps(25, 0.4), ps(26, 0.35)]
for t in SHOT_T:
    add(sfx, t - 0.35, whoosh(), 0.35)
# phrase 0: smug pop, hatch, digging/building
add(sfx, ps(0, 0.15), pop(1100), 0.5)
add(sfx, ps(0, 0.55), thud(110), 0.5)
for i in range(8):
    add(sfx, ps(0, 0.85) + 0.07 * i * 1.6, dig(), 0.5)
add(sfx, ps(0, 2.0), thud(60), 0.7)
add(sfx, ps(1, 0.55), buzz(0.3), 0.35)   # no-gaming sign
add(sfx, ps(2, 0.25), sparkle(), 0.6)
add(sfx, ps(2, 0.5), pop(1000), 0.5)
# light beams
for i in range(3):
    add(sfx, ps(4, 0.15 * i), slide_whistle(500 + 120 * i, 900 + 120 * i, 0.35), 0.25)
# boards
for i in range(4):
    add(sfx, ps(5, 0.35 + 0.33 * i + 0.28), clack(), 0.8)
add(sfx, pe(6, -0.6), sparkle(), 0.5)
# yelling waves + mom hears
for k in range(3):
    add(sfx, ps(7, 0.15 + 0.45 * k), slide_whistle(700, 1200, 0.25), 0.25)
add(sfx, ps(7, 1.0), ding(), 0.6)
for i in range(6):
    add(sfx, ps(8, 0.1) + 0.28 * i, step(), 0.9)
# deeper
add(sfx, ps(9, 0.35), rumble(1.3), 0.6)
add(sfx, ps(9, 1.0), pop(700), 0.5)
add(sfx, ps(10, 0.7), pop(600), 0.4)
# no wifi / lag
add(sfx, ps(11, 0.5), buzz(), 0.6)
add(sfx, ps(12, 0.2), pop(900), 0.4)
# cable + full signal
add(sfx, ps(13, 0.2), zip_(1.8), 0.6)
add(sfx, ps(14, 0.2), chime(), 0.8)
# trip
for i in range(3):
    add(sfx, ps(15, 0.0) + 0.25 * i, step(), 0.9)
add(sfx, ps(15, 0.75), slide_whistle(900, 300, 0.35), 0.5)
add(sfx, ps(15, 0.95), thud(80), 0.7)
add(sfx, ps(15, 0.9), ding(), 0.5)
for i in range(6):
    add(sfx, ps(16, 0.0) + 0.27 * i, step(), 0.8)
# hide cable
add(sfx, ps(17, 0.3), slide_whistle(900, 400, 0.8), 0.3)
add(sfx, ps(18, 0.1), sparkle(), 0.7)
add(sfx, ps(18, 0.3), pop(600), 0.4)
# phone slow wifi
add(sfx, ps(19, 0.6), buzz(0.25), 0.4)
add(sfx, ps(19, 1.3), ding(), 0.5)
# door open + pillows
add(sfx, ps(20, 0.85), slide_whistle(250, 180, 0.4), 0.25)
add(sfx, ps(21, 0.4), pop(500), 0.6)
add(sfx, ps(21, 0.5), sparkle(), 0.6)
add(sfx, ps(22, 0.2), slide_whistle(300, 220, 0.6), 0.2)
# sit down + blackout
add(sfx, ps(23, 0.95), thud(120), 0.5)
add(sfx, ps(23, 0.9), pop(1100), 0.4)
add(sfx, pe(24, -1.25), powerdown(), 0.9)
add(sfx, ps(24, 0.5), pop(800), 0.4)
# unplug + final sting
add(sfx, ps(24, 0.75), clack(), 0.9)
add(sfx, ps(25, 0.3), sparkle(), 0.5)
add(sfx, ps(25, 0.7), pop(1000), 0.4)
add(sfx, ps(26, 0.2), uhoh(), 0.8)

# -------------------------------------------------------------- music bed
BPM = 112
beat = 60 / BPM
music = np.zeros(N)


def pluck(f, d=0.5):
    n = int(SR * d)
    p = int(SR / f)
    buf = rng.uniform(-1, 1, p)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * env(n, 0.002, 0.1)


chords = [(261.6, 329.6, 392.0), (220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7)]
cache = {}
music_end = pe(24, -1.25)   # music cuts when the screen goes black
t, k = 0.0, 0
while t < music_end:
    ch = chords[(k // 8) % 4]
    f = ch[k % 3] * (2 if k % 4 == 3 else 1)
    if f not in cache:
        cache[f] = pluck(f, 0.45)
    add(music, t, cache[f], 0.35)
    if k % 2 == 0:
        add(music, t, thud(55)[: int(SR * 0.15)], 0.25)   # soft kick
    if k % 8 == 0:
        bass = ch[0] / 2
        if bass not in cache:
            cache[bass] = pluck(bass, 1.2)
        add(music, t, cache[bass], 0.4)
    t += beat / 2
    k += 1
fade = int(SR * 0.08)
mi = int(music_end * SR)
music[mi - fade:mi] *= np.linspace(1, 0, fade)
music[mi:] = 0

# --------------------------------------------------------------------- voice
with wave.open(os.path.join(HERE, "audio", "voice.wav")) as w:
    vsr = w.getframerate()
    v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
v = np.interp(np.arange(int(len(v) * SR / vsr)) * vsr / SR, np.arange(len(v)), v)
voice = np.zeros(N)
voice[: min(N, len(v))] = v[:N]


def norm(x, peak):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


voice = norm(voice, 0.9)
mix = voice + norm(music, 0.10) + norm(sfx, 0.30)
# gentle limiter
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
st = np.stack([mix, mix], 1)
with wave.open(os.path.join(HERE, "audio", "mix.wav"), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((st * 32000).astype(np.int16).tobytes())

# ------------------------------------------------- word timings for captions
words = []
for p in P:
    ws = p["text"].split()
    wt = [0.6 + 0.12 * sum(c.isalnum() for c in w) + (0.3 if w[-1] in ",.!?" else 0) for w in ws]
    tot, t = sum(wt), p["start"]
    for w, x in zip(ws, wt):
        d = (p["end"] - p["start"]) * x / tot
        words.append({"word": w, "start": round(t, 3), "end": round(t + d, 3)})
        t += d
json.dump({"words": words}, open(os.path.join(HERE, "words.json"), "w"), indent=0)
print("mix.wav", DUR, "s;", len(words), "words")
