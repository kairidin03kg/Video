# Mix the music track (the reference video's own audio, supplied by the user) with light synthesized SFX.
# usage: python3 audio_mix.py music.wav out.wav
import sys, wave, numpy as np
SR = 44100
def read(p):
    w = wave.open(p); n = w.getnframes(); d = np.frombuffer(w.readframes(n), np.int16).reshape(-1, w.getnchannels()) / 32768.0
    return d.astype(np.float32)
music = read(sys.argv[1])
dur = 35.1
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
# --- hook --- (timeline matches hook.js)
def growl(d=.3, f0=95):
    n = int(d * SR); t = np.arange(n) / SR
    am = .55 + .45 * np.sign(np.sin(2 * np.pi * 26 * t))
    x = lp(noise(n), .08) * am + np.sin(2 * np.pi * f0 * t * (1 - .2 * t / d)) * .5
    return (x * env(n, .02, d * .6)).astype(np.float32)
def roar(d=.6, f0=110):
    n = int(d * SR); t = np.arange(n) / SR
    f = f0 * (1.25 - .55 * t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    am = .6 + .4 * np.sin(2 * np.pi * 34 * t + 3 * np.sin(2 * np.pi * 5 * t))
    x = (np.sin(ph) + .6 * np.sin(2 * ph) + .35 * np.sin(3 * ph) + .2 * np.sin(5 * ph)) * .45 + lp(noise(n), .12) * .9
    e = np.minimum(1, t / (d * .18)) * np.exp(-np.maximum(0, t - d * .35) / (d * .3))
    return (x * am * e).astype(np.float32)
def thunder(d=1.2):
    n = int(d * SR); t = np.arange(n) / SR
    crack = hp(noise(n), .4) * env(n, .001, .05)
    rum = lp(lp(noise(n), .03), .05) * 6 * env(n, .03, d * .45) * (.7 + .3 * np.sin(2 * np.pi * 3 * t))
    return (crack * .7 + rum).astype(np.float32)
def rockbreak():
    n = int(1.0 * SR); x = lp(noise(n), .06) * env(n, .002, .3) * 2.2
    for k in range(10):
        i = int(rng.uniform(0, .45) * SR); c = crunch(rng.uniform(.03, .07)); m = min(len(c), n - i); x[i:i + m] += c[:m] * .8
    th = thud(50, .3); x[:len(th)] += th * .8
    return x.astype(np.float32)
add(0.00, thunder(1.1), .34)                                         # lightning at the start
add(0.20, thunder(.6), .14, -.3)                                     # flicker
add(0.27, whoosh(.16, True), .30)                                    # lunge
add(0.40, thud(60, .22), .36); add(0.40, crunch(.10), .24)           # bite on the leg
for k in range(6): add(.55 + k * .13, crunch(.04), .08, (-1) ** k * .2)  # shaking the leg
add(1.28, whoosh(.12, True), .25)                                    # red flash
add(1.30, crunch(.14), .26); add(1.30, thud(80, .1), .22)            # pulls free
add(1.46, roar(.42, 120), .42); add(1.46, thunder(.7), .2)            # lion roar + lightning
add(1.75, whoosh(.14, True), .26)                                    # second lunge
add(1.89, thud(95, .15), .38); add(1.89, crunch(.06), .2)            # kick to the nose
add(1.97, whoosh(.25, True), .32)                                    # transition into lanes
# --- lanes ---
def splat(d=.12):
    n = int(d * SR); return (lp(noise(n), .18) * env(n, .003, d * .5)).astype(np.float32)
add(4.95, roar(.4, 100), .26, -.2)                                   # lion woken by the loud music (motivation)
add(11.55, splat(), .3, .2)                                          # steak splat
add(16.50, roar(.6, 85), .32, -.2)                                   # mama lion roars
add(16.95, whoosh(.3, True), .2, -.3)                                # luck throws the steak
add(6.00, crunch(.08), .25)                                          # obsession arm bite
add(11.85, crunch(.07), .22)                                         # claw scratch
add(19.20, thud(55, .2), .28); add(19.2, crunch(.1), .2)              # motivation bitten
add(22.50, growl(.4, 150), .22)                                      # stick roars back
add(22.95, whoosh(.6, True), .45)                                    # beast mode transform
add(25.85, rockbreak(), .2, -.2)                                     # discipline breaks the stone wall
add(26.15, whoosh(.18, True), .22, .2); add(26.30, thud(70, .2), .3, .2)  # lion hug grab
add(29.96, rockbreak(), .2); add(29.96, roar(.35, 130), .2)          # beast-mode lion smashes the stone
add(33.95, whoosh(.4, False), .3)                                    # end card
peak = np.max(np.abs(out)); out = out / max(1.0, peak / .98)
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print('peak', peak)
