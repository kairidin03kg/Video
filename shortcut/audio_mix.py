# Shortcuts vs Consistency: mix the music track (the reference video's own audio, supplied by the user) with light synthesized SFX.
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
def snore(d=1.1):
    n = int(d * SR); t = np.arange(n) / SR
    saw = 2 * ((t * 62) % 1) - 1
    return (lp((saw * .6 + noise(n) * .5).astype(np.float32), .08) * np.sin(np.pi * t / d) ** 2).astype(np.float32)
def scrape(d=.35):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp(noise(n), .15) * (1 + .6 * np.sin(2 * np.pi * 31 * t)) * np.sin(np.pi * t / d)).astype(np.float32)
def alarm(d=.42):
    n = int(d * SR); t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 2900 * t) * (np.sin(2 * np.pi * 26 * t) > 0)
    return (tone * .5 * env(n, .002, 1.0)).astype(np.float32)
def whistle(d=.32):
    n = int(d * SR); t = np.arange(n) / SR; f = 1900 - 1300 * t / d
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * .5).astype(np.float32)
def pop():
    n = int(.12 * SR); t = np.arange(n) / SR; f = 500 + 900 * np.exp(-t / .02)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .03)).astype(np.float32)
def fizzle(d=.4):
    n = int(d * SR); t = np.arange(n) / SR; f = 900 * np.exp(-t * 4)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .002, d * .5) * .5 + hp(noise(n), .5) * env(n, .002, d * .3) * .3).astype(np.float32)
# --- story SFX (timeline matches story.js) ---
def jet_loop(t0, t1, gain, pan=-.1):
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR
    rum = lp(noise(n), .05) * 2.2 + hp(noise(n), .5) * .35
    e = np.minimum(1, tt / .08) * np.minimum(1, (t1 - t0 - tt) / .1) * (1 + .25 * np.sin(2 * np.pi * 23 * tt))
    add(t0, (rum * e).astype(np.float32), gain, pan)
add(0.18, ignite(.6), .4, -.1)                                             # jetpack ignites
jet_loop(0.3, 3.15, .13)
add(0.75, whoosh(.6, True), .3, -.1); add(1.5, whoosh(.5, True), .2, -.1); add(2.6, whoosh(.6, True), .26, -.1)   # flies over everything
add(0.85, shimmer(.5), .1, -.1)
add(3.2, thud(80, .12), .24, -.1); add(3.2, crunch(.05), .1, -.1); add(3.15, hiss(.4), .12, -.1)   # lands, jet off
add(3.88, pop(), .3, -.1); add(3.9, shimmer(.4), .12, -.1)                # sun lounger appears
for s0 in (4.6, 6.0, 7.4):                                                   # cha-ching: money keeps raining
    add(s0, ding(1600), .14, -.1)
    for k in range(4): add(s0 + .05 + k * .05, clink(2600 + 300 * k), .05, -.1)
add(21.6, thud(110, .06), .34, -.15); add(21.62, buzz(.32), .2, -.15)      # FAKE stamp
add(22.1, thud(65, .14), .32, -.1); add(22.1, crunch(.06), .14, -.1)      # falls off the lounger
add(22.62, ignite(.5), .34, -.1); jet_loop(22.8, 24.15, .14)               # jetpack dash
add(22.8, whoosh(.5, True), .3, -.1); add(24.0, whoosh(.35, True), .2, -.1)
for k in range(5): add(24.16 + k * .045, pop(), .12, -.1)                  # engine coughs...
add(24.36, fizzle(.4), .3, -.1); add(24.37, hiss(.5), .16, -.1)           # ...and dies mid-air
add(25.12, pop(), .14, -.1); add(25.2, pop(), .1, -.1); add(25.15, hiss(.3), .1, -.1)   # can't fly out
add(2.0, whoosh(.3, True), .14, .1)                                        # Hard Work jumps the gap...
add(2.25, thud(70, .1), .3, .1); add(2.25, crunch(.06), .2, .1); add(2.27, click(), .14, .1)   # ...falls short, grabs the edge
add(4.4, creak(.3), .12, -.1)                                              # lies down
for k in range(5): add(5.55 + k * .52, click(), .12, .1); add(5.6 + k * .52, thud(110, .04), .08, .1)  # climbing the cliff
add(8.25, whoosh(.32, True), .24)                                          # camera whip to Hard Work
add(8.48, ignite(.6), .3, .1); add(8.6, whoosh(.6, True), .3, .1)         # the drop: full sprint
add(11.0, thud(60, .08), .16, .1)                                          # reaches the block
PUSH = [12.09, 12.63, 13.16, 13.70, 14.23, 14.77, 15.30]
for k, s in enumerate(PUSH):
    add(s, thud(60, .1), .2 + .015 * k, .1); add(s + .02, scrape(.35), .22, .1)
add(15.84, whoosh(.5, False), .3, .1)                                      # block tips into the gap
add(16.37, thud(40, .4), .3); add(16.37, crunch(.2), .2); add(16.38, shatter(), .12)   # it lands and makes a bridge
add(16.9, ding(1320), .14, .1)
add(20.27, thud(75, .12), .34); add(20.27, crunch(.08), .2)                # crate hit 1
add(21.25, whoosh(.32, True), .26)                                         # camera whip to Talent
add(21.62, thud(75, .12), .3, .1); add(21.62, crunch(.08), .18, .1)        # crate hit 2 (off screen)
add(24.5, whistle(.22), .26, -.1)                                          # falls
add(24.68, thud(55, .2), .42, -.1); add(24.68, crunch(.1), .25, -.1); add(24.72, bonk(), .2, -.1)   # into the pit
add(24.8, clink(2600), .08, -.1); add(24.9, clink(2300), .06, -.1)        # crown rolls away
add(25.35, whoosh(.32, True), .26)                                         # camera whip back
add(31.17, thunder(2.6), .36); add(31.17, zap(), .18, .1)                  # lightning next to him
add(34.08, thunder(2.4), .33)                                              # lightning on the tower
add(35.3, thud(80, .12), .22)                                              # kneels on top
add(35.3, shimmer(1.2), .32)
add(35.86, thud(100, .08), .22); add(35.88, clink(2000), .1)              # plants the flag
for k, s in enumerate((35.86, 36.06, 36.3)): add(s, pop(), .16)            # quote lines pop in
for k in range(5): add(35.9 + k * .07, clink(2400 + 400 * k), .05)
peak = np.max(np.abs(out))
a = np.abs(out); out = np.where(a > .8, np.sign(out) * (.8 + .19 * np.tanh((a - .8) / .19)), out)  # soft limiter keeps the music at full level
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('peak', peak, 'at', np.argmax(np.max(np.abs(out), 1)) / SR)
