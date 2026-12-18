# Hard Work vs Money: mix the music track (the reference video's own audio, supplied by the user) with light synthesized SFX.
# usage: python3 audio_mix.py music.wav out.wav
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
# --- story SFX (timeline matches story.js) ---
add(1.02, thud(90, .08), .18)                                        # grabs the ledge
add(1.13, thud(95, .06), .14)                                        # star flash on the ledge
add(2.68, click(), .30, -.2); add(2.70, clink(2600), .10, -.2)       # money presses: ding
add(2.75, click(), .28, .1); add(2.78, buzz(.22), .12, .1)           # hard work presses: denied buzz
add(2.95, whoosh(.45, True), .14, -.2)                              # money's gate rises
for k in range(5): add(3.30 + k * .26, creak(.22), .09, .1)          # hard work strains at the gate
add(4.62, whoosh(.25, False), .2)                                   # dive under the gate
add(4.70, thud(70, .1), .14)                                        # belly slide
add(4.90, thud(45, .3), .38); add(4.90, crunch(.14), .26)            # gate slams shut
add(8.46, whoosh(.5, True), .3)                                      # drop: glowing sprint
for k in range(8): add(11.13 + k * .075, clink(2800 + 300 * (k % 3)), .07, -.15)  # coins -> gold bridge
add(12.15, whoosh(.3, True), .22)                                    # long jump
add(12.95, thud(70, .14), .32)                                       # landing
add(14.05, shimmer(.5), .5, -.2)                                     # workers appear
STR = [14.23, 14.77, 15.30, 15.84, 16.37, 17.09, 17.62]
for k, s in enumerate(STR):                                          # hammer strikes
    add(s, thud(85, .09), .24 + .02 * k, .1); add(s, crunch(.07), .16 + .02 * k, .1)
for k in range(11):                                                  # pick hits (quieter, behind)
    th = 14.42 + k * .21 if k < 6 else 14.62 + (k - 6) * .21
    if th < 15.6: add(th, crunch(.03), .06, -.3)
add(15.60, shatter(), .18, -.3); add(15.6, thud(70, .14), .16, -.3)  # money's boulder breaks
add(18.16, shatter(), .38); add(18.16, thud(40, .35), .38)          # boulder explodes
add(20.25, thud(75, .12), .34); add(20.25, crunch(.08), .2)          # crate hit 1
add(21.60, thud(75, .12), .34); add(21.6, crunch(.08), .2)           # crate hit 2
add(23.05, whoosh(1.4, True), .12, -.2)                              # glass lift up
add(26.20, shimmer(.6), .45, -.2); add(27.50, shimmer(.6), .45, -.2) # VIP teleport
add(28.55, whoosh(.6, True), .12, -.2)                               # money staircase
add(31.17, thunder(2.6), .42)                                        # lightning on the money
add(31.95, thud(55, .2), .34, -.2)                                   # money falls
add(34.08, thunder(2.4), .40)                                        # lightning on the tower
add(35.25, thud(80, .1), .16)                                        # stands on top
add(35.35, shimmer(1.0), .35)                                        # light from above
peak = np.max(np.abs(out))
a = np.abs(out); out = np.where(a > .8, np.sign(out) * (.8 + .19 * np.tanh((a - .8) / .19)), out)  # soft limiter keeps the music at full level
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('peak', peak)
