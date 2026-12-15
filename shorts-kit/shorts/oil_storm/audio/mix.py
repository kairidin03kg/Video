"""Sound for the oil storm short, synthesized (no sound library in this container):
storm bed (wind + rain + breaking waves) that follows each shot's storm/rain level, calm sea for the galley and the dawn,
thunder on every lightning flash, a soft whoosh on cuts, oil plops for each ladle tip, a wave crash on "crashed".
Voice on top; mix at -14 LUFS, true peak under -1 dBTP (kit's loudness.py).
  python3 shorts/oil_storm/audio/mix.py
"""
import json, os, sys
import numpy as np
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../../audio"))
import loudness as L  # noqa: E402

SR, FPS = 48000, 30
rng = np.random.default_rng(7)
T = json.load(open(os.path.join(HERE, "timeline.json")))
N = int(T["FRAMES"] / FPS * SR) + SR // 2
t = np.arange(N) / SR

def bp(x, lo, hi, o=2): return signal.sosfilt(signal.butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def lp(x, hz, o=2): return signal.sosfilt(signal.butter(o, hz, "low", fs=SR, output="sos"), x)
def hp(x, hz, o=2): return signal.sosfilt(signal.butter(o, hz, "high", fs=SR, output="sos"), x)
def noise(n): return rng.standard_normal(n)
def smooth_env(keys, n):
    """per-frame values → per-sample curve with 0.25 s crossfades"""
    per = np.repeat(keys, SR // FPS)[:n]; per = np.pad(per, (0, max(0, n - len(per))), mode="edge")
    k = int(0.25 * SR); return np.convolve(np.pad(per, (k, k), mode="edge"), np.ones(k) / k, mode="same")[k:-k]

# ---- per-frame levels of each layer ----
F = T["FRAMES"]; storm = np.zeros(F); rain = np.zeros(F); calm = np.zeros(F); crash = np.zeros(F)
for s in T["shots"]:
    a, b = s["f0"], s["f1"]; storm[a:b] = s["storm"]; rain[a:b] = s["rain"]
    calm[a:b] = 1.0 if s["hour"] in ("afternoon", "dawn") else 0.0
    crash[a:b] = s["storm"] if s["id"] in ("hook", "storm", "buckets", "roar", "pour", "slick") else 0.0
crash[T["vanished"]:] = 0.0          # the oil works: no more breaking crests after "vanished"
wind_e, rain_e, calm_e, crash_e = (smooth_env(np.append(v, v[-1]), N) for v in (storm, rain, calm, crash))

# ---- layers ----
gust = 0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t + 1.3) * np.sin(2 * np.pi * 0.037 * t)
wind = np.zeros(N)
for c, q in ((380, 0.25), (620, 0.18), (950, 0.12)):        # howl: narrow bands whose centre drifts with the gusts
    w = bp(noise(N), c * 0.8, c * 1.25, 2); wind += w * (0.5 + 0.5 * np.sin(2 * np.pi * (0.07 + q * 0.1) * t + c))
wind = wind / np.max(np.abs(wind)) * gust + 0.6 * lp(noise(N), 260) / 3
rainL = hp(noise(N), 2500, 2) * (0.85 + 0.15 * noise(N).clip(-1, 1))
swell = 0.5 + 0.5 * np.sin(2 * np.pi * t / 4.3)               # waves: a slow wash rising and falling
waves = lp(noise(N), 700, 2) * (0.3 + 0.7 * swell ** 2)
crest = bp(noise(N), 300, 4000) * np.clip(np.sin(2 * np.pi * t / 3.1), 0, 1) ** 6   # breaking crests
calmS = lp(noise(N), 500, 2) * (0.4 + 0.6 * (0.5 + 0.5 * np.sin(2 * np.pi * t / 6.0)) ** 2)

def norm(x): return x / (np.sqrt(np.mean(x ** 2)) + 1e-9)
bed = (0.55 * norm(wind) * wind_e + 0.35 * norm(rainL) * rain_e + 0.5 * norm(waves) * np.maximum(wind_e, 0.25)
       + 0.45 * norm(crest) * crash_e + 0.4 * norm(calmS) * calm_e)

# ---- one-shots ----
fx = np.zeros(N)
def put(x, f, g):
    i = int(f / FPS * SR); j = min(N, i + len(x)); fx[i:j] += g * x[: j - i]
def env(n, a, d): e = np.exp(-np.arange(n) / (d * SR)); k = int(a * SR); e[:k] *= np.linspace(0, 1, k); return e
def thunder():
    n = int(4.0 * SR); crack = hp(noise(n), 1200) * env(n, 0.003, 0.08)
    rumble = lp(noise(n), 160, 3) * env(n, 0.15, 1.3) * (1 + 0.5 * np.sin(2 * np.pi * 3.1 * np.arange(n) / SR))
    return norm(crack) * 0.35 + norm(rumble)
def whoosh():
    n = int(0.55 * SR); u = np.arange(n) / n; x = noise(n)
    lo, hi = bp(x, 300, 900), bp(x, 1500, 4500)                     # low band fades into high band: a rising sweep
    return norm(lo * (1 - u) + hi * u) * np.sin(np.pi * u) ** 2
def plop(seed):
    r = np.random.default_rng(seed); n = int(0.5 * SR); k = np.arange(n) / SR; out = np.zeros(n)
    for j in range(5):                                           # a few blobs of oil hitting the water
        d = int(r.uniform(0.02, 0.3) * SR); f0 = r.uniform(250, 520)
        ph = 2 * np.pi * np.cumsum(f0 * (1 + 1.8 * np.exp(-k[: n - d] / 0.03))) / SR
        out[d:] += np.sin(ph) * np.exp(-k[: n - d] / 0.045) * r.uniform(0.5, 1)
    return norm(out + 0.3 * hp(noise(n), 2000) * env(n, 0.002, 0.05))
def crashS():
    n = int(2.2 * SR); return norm(bp(noise(n), 150, 6000) * env(n, 0.06, 0.7) + 0.8 * lp(noise(n), 200) * env(n, 0.02, 0.5))

for f in T["FLASHES"]: put(thunder(), f + 4, 1.2)                 # a beat after the flash
for s in T["shots"][1:]: put(whoosh(), s["f0"] - 8, 0.45)        # whoosh into each cut
for i, f in enumerate(T["tips"]): put(plop(i), f + 6, 0.55)
put(crashS(), T["crashed"], 1.3)

# ---- voice and mix ----
voice, _ = L.read_audio(os.path.join(HERE, "voice_raw.mp3"), SR)
voice = voice.mean(axis=0)
v = np.zeros(N); v[: min(N, len(voice))] = voice[:N]
vl = L.integrated(L.stereo(v))
def level(x, lu):                                               # x's integrated loudness → voice − lu
    xl = L.integrated(L.stereo(x)); return x * 10 ** ((vl - lu - xl) / 20)
mix = v + level(bed, 13) + level(fx, 11)
mix = np.stack([mix, mix])
def limiter(x, ceil_db=-1.5, look=0.005, rel=0.08):
    """look-ahead peak limiter: gain follows the peaks 5 ms early, recovers in ~80 ms (no clipping, no tanh grit)"""
    from scipy.ndimage import minimum_filter1d
    c = 10 ** (ceil_db / 20); pk = np.abs(x).max(axis=0)
    g = np.minimum(1.0, c / np.maximum(pk, 1e-9)); w = int(look * SR)
    g = minimum_filter1d(g, 2 * w + 1)                            # hold the dip around each peak
    a = np.exp(-1 / (rel * SR)); y = signal.lfilter([1 - a], [1, -a], g - 1) + 1   # smooth release
    return x * np.minimum(g, y)[None, :]
for _ in range(3):                                                # loudness → limit → loudness again
    mix = L.normalize(mix, -14.0); mix = limiter(mix)
tp = L.true_peak(mix)
if tp > -1.0: mix = mix * 10 ** ((-1.0 - tp) / 20)
L.write_wav(os.path.join(HERE, "mix.wav"), mix, SR)
print(f"mix: {N / SR:.2f} s · integrated {L.integrated(mix):.1f} LUFS · true peak {L.true_peak(mix):.1f} dBTP")
