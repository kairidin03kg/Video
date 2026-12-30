# Synthesize a realistic fireplace sound (low roar + flame flutter + wood crackles and pops), stereo 48 kHz.
# Fully procedural (no samples), so it is free of copyright. Usage: fire_sound.py out.wav seconds [seed]
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

OUT, SEC = sys.argv[1], float(sys.argv[2])
rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 11)
SR = 48000; N = int(SEC * SR)
bp = lambda x, lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x, axis=0)
lp = lambda x, f: sosfilt(butter(2, f, "low", fs=SR, output="sos"), x, axis=0)
hp = lambda x, f: sosfilt(butter(2, f, "high", fs=SR, output="sos"), x, axis=0)

def slow_noise(rate_hz, n=N):
    """smooth random curve ~N(0,1) changing at about rate_hz"""
    m = int(n / SR * rate_hz) + 4
    pts = rng.normal(0, 1, m); t = np.linspace(0, m - 3, n)
    return np.interp(t, np.arange(m), pts)

# 1) low roar of the flames (brown-ish noise, slowly breathing)
roar = lp(hp(rng.normal(0, 1, (N, 2)), 35), 220); roar = lp(roar, 220)
roar /= np.percentile(np.abs(roar), 99.9) + 1e-9
roar *= (0.55 + 0.25 * slow_noise(0.4))[:, None]
# 2) flame flutter / hiss
flut = bp(rng.normal(0, 1, (N, 2)), 500, 3500)
flut /= np.abs(flut).max() + 1e-9
flut *= np.clip(0.35 + 0.25 * slow_noise(3) + 0.15 * slow_noise(0.5), 0.05, 1)[:, None]
# 3) crackles: many tiny clicks, clustered in bursts
crk = np.zeros((N, 2))
dens = np.clip(1 + 0.9 * slow_noise(0.35), 0.15, 3)           # activity varies over time
t = 0.0
while t < SEC - 0.1:
    t += rng.exponential(1 / (9 * dens[int(t * SR)]))
    if t >= SEC - 0.1: break
    s = int(t * SR); L = int(SR * rng.uniform(0.0006, 0.004))
    burst = rng.normal(0, 1, L) * np.exp(-np.linspace(0, rng.uniform(4, 9), L))
    amp = np.exp(rng.normal(-1.6, 0.8)); pan = rng.uniform(0.15, 0.85)
    crk[s:s + L, 0] += burst * amp * (1 - pan); crk[s:s + L, 1] += burst * amp * pan
crk = hp(crk, 1200)
# 4) pops / snaps (louder, a bit lower, sometimes in quick series)
pop = np.zeros((N, 2)); t = rng.uniform(0, 2)
while t < SEC - 0.3:
    for j in range(rng.choice([1, 1, 1, 2, 3])):
        s = int((t + j * rng.uniform(0.03, 0.12)) * SR); L = int(SR * rng.uniform(0.008, 0.035))
        if s + L >= N: break
        burst = rng.normal(0, 1, L) * np.exp(-np.linspace(0, rng.uniform(5, 10), L))
        burst = bp(burst, rng.uniform(400, 900), rng.uniform(2500, 6000))
        amp = np.exp(rng.normal(-0.6, 0.5)); pan = rng.uniform(0.25, 0.75)
        pop[s:s + L, 0] += burst * amp * (1 - pan); pop[s:s + L, 1] += burst * amp * pan
    t += rng.exponential(2.2)

mix = 0.32 * roar + 0.06 * flut + 0.6 * crk / (np.abs(crk).max() + 1e-9) + 0.6 * pop / (np.abs(pop).max() + 1e-9)
# small room reverb
ir_n = int(0.6 * SR); tt = np.arange(ir_n) / SR
ir = rng.normal(0, 1, (ir_n, 2)) * np.exp(-tt / 0.12)[:, None]; ir = lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(mix[:, c], ir[:, c])[:N] for c in range(2)], 1)
out = 0.8 * mix + 0.25 * wet
out = lp(out, 9000)
out /= np.percentile(np.abs(out), 99.97) + 1e-9; out = np.tanh(out * 0.9) * 0.85
f = int(0.5 * SR); out[:f] *= np.linspace(0, 1, f)[:, None]; out[-f:] *= np.linspace(1, 0, f)[:, None]
sf.write(OUT, out.astype(np.float32), SR, subtype="PCM_16")
print("ok", OUT, SEC)
