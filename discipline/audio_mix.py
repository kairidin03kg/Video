# Discipline vs Motivation: mix the music track (the reference video's own audio, supplied by the user) with light synthesized SFX.
# usage: python3 audio_mix.py music.wav out.wav   (music = the reference track the user supplied)
import sys, wave, numpy as np
SR = 44100
def read(p):
    w = wave.open(p); n = w.getnframes(); d = np.frombuffer(w.readframes(n), np.int16).reshape(-1, w.getnchannels()) / 32768.0
    return d.astype(np.float32)
music = read(sys.argv[1])
dur = 37.0
N = int(dur * SR)
out = np.zeros((N, 2), np.float32)
m = music[:N]; out[:len(m)] += m
rng = np.random.default_rng(7)
def env(n, a, d):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def add(t0, sig, gain, pan=0.0):
    i = int(t0 * SR); sig = sig[: max(0, N - i)] * gain
    out[i:i + len(sig), 0] += sig * (1 - max(0, pan)); out[i:i + len(sig), 1] += sig * (1 + min(0, pan))
def noise(n): return rng.standard_normal(n).astype(np.float32)
def lp(x, k):  # simple one-pole lowpass, k in (0,1)
    y = np.empty_like(x); a = 0.0
    for i in range(len(x)): a += k * (x[i] - a); y[i] = a
    return y
def hp(x, k): return x - lp(x, k)
def thud(f0=70, d=.18):
    n = int(.5 * SR); t = np.arange(n) / SR
    f = f0 * (1 + 2.5 * np.exp(-t / .03)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * env(n, .002, d) + lp(noise(n), .2) * env(n, .001, .03) * .6).astype(np.float32)
def crunch(d=.12):
    n = int(.35 * SR); x = hp(noise(n), .3) * env(n, .001, d)
    return (x * (1 + .8 * np.sign(np.sin(np.arange(n) / SR * 2 * np.pi * 37)))).astype(np.float32) * .5
def shatter():
    n = int(1.0 * SR); t = np.arange(n) / SR; x = hp(noise(n), .5) * env(n, .001, .25)
    for k in range(14):
        f = rng.uniform(2500, 7000); s = rng.uniform(0, .35); i = int(s * SR)
        tt = t[: n - i]; x[i:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / .05) * .25
    return x.astype(np.float32)
def whoosh(d=.7, up=True):
    n = int(d * SR); t = np.arange(n) / SR; x = noise(n)
    k = np.linspace(.02, .35, n) if up else np.linspace(.35, .02, n)
    y = np.empty_like(x); a = 0.0
    for i in range(n): a += k[i] * (x[i] - a); y[i] = a
    return (y * np.sin(np.pi * t / d) ** 2).astype(np.float32)
def flash():  # camera shutter
    return np.concatenate([hp(noise(int(.02 * SR)), .6) * .7, np.zeros(int(.05 * SR), np.float32), hp(noise(int(.03 * SR)), .6) * .5]).astype(np.float32)

def click():
    n = int(.04 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2400 * t) * env(n, .0005, .006) + hp(noise(n), .6) * env(n, .0005, .004) * .5).astype(np.float32)
def clink(f=3200):
    n = int(.3 * SR); t = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t)) * env(n, .0005, .06)).astype(np.float32)
def shimmer(d=.6):
    n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n, np.float32)
    for k in range(10):
        f = rng.uniform(2000, 5200); s = k * d / 14; i = int(s * SR); tt = t[: n - i]
        x[i:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / .12) * .18
    return x
def thunder(d=2.6):
    n = int(d * SR); t = np.arange(n) / SR
    crack = hp(noise(n), .45) * env(n, .001, .09) * 1.2
    rumble = lp(noise(n), .012) * 3.2 * env(n, .05, .9) * (1 + .5 * np.sin(2 * np.pi * 3.3 * t))
    return (crack + rumble).astype(np.float32)
def buzz(d=.22):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sign(np.sin(2 * np.pi * 140 * t)) * .5 * env(n, .002, d * .7)).astype(np.float32)
def creak(d=.22):
    n = int(d * SR); t = np.arange(n) / SR; f = 180 + 60 * np.sin(2 * np.pi * 4 * t)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) + hp(noise(n), .4) * .15 * np.sin(np.pi * t / d)).astype(np.float32)
def ignite(d=.6):
    n = int(d * SR); t = np.arange(n) / SR; x = noise(n)
    k = np.linspace(.03, .25, n); y = np.empty_like(x); a = 0.0
    for i in range(n): a += k[i] * (x[i] - a); y[i] = a
    boom = np.sin(2 * np.pi * np.cumsum(60 + 140 * t / d) / SR) * env(n, .005, .15)
    return (y * env(n, .01, d * .35) * 2.2 + boom * .6).astype(np.float32)
def hiss(d=.7):
    n = int(d * SR); return (hp(noise(n), .5) * env(n, .01, d * .35) * .8).astype(np.float32)
def ding(f=1320):
    n = int(.6 * SR); t = np.arange(n) / SR
    a = np.sin(2 * np.pi * f * t) * env(n, .002, .18); b = np.sin(2 * np.pi * f * 1.5 * t) * env(n, .002, .22)
    b[: int(.09 * SR)] = 0
    return ((a + b) * .5).astype(np.float32)
def bonk():
    n = int(.6 * SR); t = np.arange(n) / SR; f = 210 * np.exp(-t * 2.5) * (1 + .08 * np.sin(2 * np.pi * 22 * t))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, .22)).astype(np.float32)
def zap(d=.35):
    n = int(d * SR); t = np.arange(n) / SR
    return ((np.sign(np.sin(2 * np.pi * 90 * t)) * .4 + hp(noise(n), .4) * .6) * env(n, .001, d * .4)).astype(np.float32)
FIRE_K = [[0, .25], [.18, 1.5], [.5, 1.15], [2.0, 1.0], [4.2, .42], [5.0, .16], [5.12, 0], [8.45, 0], [8.55, 1.55], [8.9, 1.15], [10.9, 1.05], [10.91, 0], [15.6, 0], [15.68, .5], [16.3, .36], [16.48, .3], [16.5, 0], [24.3, 0], [24.38, .45], [24.6, .22], [24.65, 0], [37, 0]]
# fire crackle bed that follows the flame size
tt = np.arange(N) / SR
fk = np.interp(tt, [k[0] for k in FIRE_K], [k[1] for k in FIRE_K]).astype(np.float32)
imp = (rng.random(N) < 140 / SR * np.clip(fk, 0, 1.5)).astype(np.float32) * rng.uniform(-1, 1, N).astype(np.float32)
crk = hp(np.convolve(imp, np.exp(-np.arange(int(.004 * SR)) / (.0008 * SR)), 'same').astype(np.float32), .35)
roar = lp(noise(N), .04) * fk * .5
bed = (crk * 1.6 + roar) * .10
out[:, 0] += bed * .85; out[:, 1] += bed
# --- story SFX (timeline matches story.js) ---
add(0.0, ignite(.7), .55, -.15); add(0.02, crunch(.05), .12)        # MOTIVATION bursts into flames
add(0.6, whoosh(.5, True), .3, -.15)                                  # rocket start
add(5.12, hiss(.8), .3, -.2)                                          # fire goes out
add(8.42, ding(), .22, -.2); add(8.48, ignite(.8), .5, -.2)          # motivational video -> fire is back (drop)
add(8.62, whoosh(.6, True), .32, -.2)
add(10.9, thud(50, .3), .38); add(10.9, crunch(.15), .3); add(10.92, bonk(), .24, -.2); add(10.95, hiss(.5), .2, -.2)  # face-first into the wall
add(11.3, shimmer(.5), .18, -.2)                                      # dizzy stars
add(13.8, click(), .2, .1)                                            # picks up the hammer
STR = [14.23, 14.77, 15.30, 15.84, 16.37, 17.09, 17.62]
for k, s in enumerate(STR):
    add(s, thud(85, .09), .24 + .02 * k, .1); add(s, crunch(.07), .16 + .02 * k, .1)
add(15.58, ding(1180), .16, -.2); add(15.62, ignite(.4), .2, -.2)    # another video...
add(16.37, thud(120, .06), .22, -.2); add(16.38, click(), .2, -.2)    # punches the wall, ouch
add(16.5, hiss(.5), .18, -.2)
add(18.16, shatter(), .3); add(18.16, thud(40, .35), .32); add(18.16, crunch(.2), .22)   # wall explodes
add(20.25, thud(75, .12), .34); add(20.25, crunch(.08), .2)          # crate hit 1
add(21.60, thud(75, .12), .34); add(21.6, crunch(.08), .2)           # crate hit 2
for t0 in (23.68, 25.33, 30.83, 32.18): add(t0, whoosh(.32, True), .26)  # camera whips
add(24.28, ding(1100), .15, -.2); add(24.34, ignite(.35), .14, -.2); add(24.65, hiss(.4), .14, -.2)  # tomorrow...
add(31.17, thunder(2.6), .42); add(31.17, shatter(), .22, -.1); add(31.17, zap(), .25, -.1)  # lightning fries the phone
add(34.08, thunder(2.4), .40)                                         # lightning on the tower
add(35.25, thud(80, .1), .16)                                         # on top
add(35.3, shimmer(1.2), .4)                                           # DAY 365
for k in range(5): add(35.3 + k * .07, clink(2400 + 400 * k), .05)
peak = np.max(np.abs(out))
a = np.abs(out); out = np.where(a > .8, np.sign(out) * (.8 + .19 * np.tanh((a - .8) / .19)), out)  # soft limiter keeps the music at full level
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('peak', peak)
