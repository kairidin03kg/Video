# Discipline vs Comfort: mix the music track (the reference video's own audio, supplied by the user) with light synthesized SFX.
# usage: python3 audio_mix.py music.wav out.wav   (music = the reference video's own track, supplied by the user)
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
def magic_hum(t0, t1, gain, f=110):
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 2.01 * tt) + .25 * np.sin(2 * np.pi * f * 3.02 * tt)) * (1 + .3 * np.sin(2 * np.pi * 5 * tt))
    x += hp(noise(n), .5) * .15 * (1 + np.sin(2 * np.pi * 9 * tt))
    e = np.minimum(1, tt / .1) * np.minimum(1, (t1 - t0 - tt) / .15)
    add(t0, (x * e).astype(np.float32), gain)
def conj(t0, g=1.0):
    add(t0 - .08, whoosh(.25, True), .16 * g); add(t0, pop(), .22 * g); add(t0 + .02, shimmer(.5), .16 * g)
def noise_loop(t0, t1, gain, k=.5, mod=0):
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR
    x = hp(noise(n), k) if k > 0 else noise(n)
    e = np.minimum(1, tt / .15) * np.minimum(1, (t1 - t0 - tt) / .2) * (1 + mod * np.sin(2 * np.pi * 7 * tt))
    add(t0, (x * e).astype(np.float32), gain)

# --- story SFX (timeline matches story.js) ---
noise_loop(0, 37, .025, .25)                                                # rain all along
noise_loop(31.4, 37, .03, .35)                                              # heavier rain outside
for k in range(6): add(.02 + k * .13, alarm(.08), .12)                     # 5:00 alarm
add(.6, whoosh(.3, True), .2); add(.8, thud(60, .12), .25); add(.8, shimmer(.6), .2)   # blanket enchanted, slammed down
magic_hum(.8, 2.75, .05)
for s in (1.33, 1.86, 2.3): add(s, thud(90, .05), .12)                    # struggling
add(2.68, whoosh(.35, True), .3); add(2.8, thud(70, .08), .25); add(2.98, shatter(), .14); add(2.98, shimmer(.5), .14)   # kicks it off
add(3.46, thud(80, .06), .2)                                                # lands
conj(3.38, .7); add(4.5, whoosh(.3, True), .22); add(4.88, crunch(.06), .14); add(4.88, clink(3000), .08)   # phone
add(5.3, creak(.3), .08)                                                    # door
conj(6.38); conj(6.62, .8); conj(6.86, .8); add(7.0, shimmer(.3), .12)   # TV, armchair, table, controller
add(8.40, thud(70, .1), .3); add(8.40, crunch(.08), .2)                   # controller smashed (the drop)
add(9.14, thud(60, .12), .32); add(9.14, crunch(.1), .24)                 # table kicked
add(9.68, shatter(), .22); add(9.68, zap(.25), .1)                         # TV punched
add(9.9, shimmer(.4), .12); magic_hum(9.95, 10.75, .04, 140)
add(10.39, thud(80, .08), .26); add(10.75, thud(60, .12), .3); add(10.75, crunch(.1), .24)   # armchair
add(11.42, thud(50, .16), .42); add(11.42, crunch(.06), .14); add(11.45, whoosh(.5, False), .3)   # big kick
add(11.95, thud(70, .1), .22)                                               # COMFORT lands
add(12.53, thud(90, .04), .1); add(13.02, thud(90, .04), .1)              # push-ups
add(13.24, ignite(.4), .22); conj(13.24, 1.2); magic_hum(13.3, 17.1, .05)  # pink bed trap
for s in (13.95, 14.30, 14.84, 15.38, 16.09, 16.44): add(s, thud(85, .05), .12)
add(17.16, thud(45, .2), .4); add(17.16, crunch(.14), .26); add(17.16, shimmer(.5), .16)   # bursts out
add(17.42, thud(55, .14), .38); add(17.45, whoosh(.55, False), .3)        # kick
add(18.0, thud(70, .1), .2)
noise_loop(18.3, 21.1, .07, .55, .1)                                       # cold shower
conj(21.08); add(22.5, whoosh(.3, True), .24)                              # robe on / off
add(23.6, whoosh(.3, True), .18); add(23.92, thud(120, .04), .2); add(23.92, click(), .1)   # pillow swatted
conj(24.34, .9); add(24.64, thud(70, .08), .22); magic_hum(24.64, 25.3, .04, 150)   # armchair grabs
add(25.34, thud(50, .14), .34); add(25.34, crunch(.12), .24)
add(26.42, ignite(.5), .22)                                                 # fireplace
for k in range(26): add(26.6 + k * .18 + rng.uniform(0, .08), click(), .03)
conj(26.77); add(28.55, whoosh(.3, True), .24)                             # robe + nightcap
conj(28.86, 1.3); add(28.9, zap(.3), .1)
noise_loop(29.0, 30.65, .035, .6, .8)                                      # crackling magic
for s in (29.37, 29.91, 30.33): add(s, thud(75, .08), .3); add(s, crunch(.05), .12)
add(30.68, thud(45, .2), .4); add(30.68, crunch(.16), .28)                # couch wall breaks
add(31.40, thud(48, .18), .34); add(31.40, crunch(.08), .16); add(31.42, creak(.25), .1); add(31.5, thunder(2.4), .2)   # kicked out the door
add(31.86, thud(65, .12), .24); add(31.86, hp(noise(int(.3 * SR)), .3) * env(int(.3 * SR), .002, .08), .16)   # splash
add(33.0, whoosh(.15, True), .14); add(33.15, click(), .1)                 # headband tied
add(34.15, shimmer(1.2), .3); add(34.15, whoosh(.9, True), .14)           # COMFORT dissolves
for k in range(6): add(35.15 + k * .3, hp(noise(int(.08 * SR)), .4) * env(int(.08 * SR), .002, .03), .07)   # splashing footsteps
fade = np.ones(N, np.float32); i0 = int(36.2 * SR); fade[i0:] = np.linspace(1, 0, N - i0) ** 1.5
out *= fade[:, None]
peak = np.max(np.abs(out))
a = np.abs(out); out = np.where(a > .8, np.sign(out) * (.8 + .19 * np.tanh((a - .8) / .19)), out)  # soft limiter keeps the music at full level
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('peak', peak, 'at', np.argmax(np.max(np.abs(out), 1)) / SR)
