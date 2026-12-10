"""Звук первой минуты: синтез музыки + раскладка SFX + озвучка ElevenLabs.
python3 audio.py <sfx_dir> <vo.mp3> <out.wav>"""
import sys, subprocess, numpy as np

SR = 48000
DUR = 57.6
N = int(SR * DUR)
rng = np.random.default_rng(1)

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()

def tvec(n): return np.arange(n) / SR
def env_adsr(n, a=0.005, d=0.1, s=0.0, r=0.05):
    t = tvec(n); e = np.ones(n) * s
    e[t < a] = t[t < a] / a
    m = (t >= a) & (t < a + d); e[m] = 1 - (1 - s) * (t[m] - a) / d
    if r > 0: e *= np.clip((t[-1] - t) / r, 0, 1)
    return e
def lp(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR); y = np.zeros_like(x); acc = 0.0
    # однополюсный ФНЧ (векторно через lfilter-подобный цикл по блокам)
    from scipy.signal import lfilter
    return lfilter([1 - a], [1, -a], x)
def saw(f, n, ph=0):
    t = tvec(n); return 2 * ((f * t + ph) % 1) - 1
def sine(f, n): return np.sin(2 * np.pi * f * tvec(n))
def note(m): return 440 * 2 ** ((m - 69) / 12)

def add(buf, x, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= len(buf): return
    if x.ndim == 1: x = np.stack([x * (1 - max(0, pan)), x * (1 + min(0, pan))], 1)
    j = min(len(buf), i + len(x)); buf[i:j] += x[: j - i] * gain

def pluck(f, dur, bright=0.5):
    """Karplus–Strong — гавайская гитара/укулеле."""
    n = int(dur * SR); p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = bright * 0.5 * (buf[i % p] + buf[(i + 1) % p]) + (1 - bright) * buf[i % p] * 0.996
        buf[i % p] *= 0.996
    return out * env_adsr(n, 0.002, dur, 0, 0.05)

_pl_cache = {}
def pl(m, dur=0.9):
    k = (m, dur)
    if k not in _pl_cache: _pl_cache[k] = pluck(note(m), dur, 0.9)
    return _pl_cache[k]

def boom(dur=1.2, f0=70):
    n = int(dur * SR); t = tvec(n)
    f = f0 * np.exp(-t * 3) + 30
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    return x + 0.3 * lp(rng.standard_normal(n), 300) * np.exp(-t * 8)

def riser(dur):
    n = int(dur * SR); t = tvec(n)
    x = rng.standard_normal(n)
    from scipy.signal import butter, sosfilt
    out = np.zeros(n); seg = int(0.05 * SR)
    for i in range(0, n, seg):
        fc = 300 + 6000 * (i / n) ** 2
        sos = butter(2, [fc * 0.7, fc * 1.3], btype="band", fs=SR, output="sos")
        out[i:i + seg] = sosfilt(sos, x[i:i + seg])
    return out * (t / dur) ** 2

def pad(ms, dur, cutoff=1800, det=0.004):
    n = int(dur * SR)
    x = sum(saw(note(m) * (1 + d), n, ph) for m in ms for d, ph in ((-det, 0.1), (det, 0.6))) / (len(ms) * 2)
    return lp(x, cutoff) * env_adsr(n, 0.6, 0.1, 1, 0.8)

def shaker(n):
    from scipy.signal import butter, sosfilt
    sos = butter(2, 6000, btype="high", fs=SR, output="sos")
    return sosfilt(sos, rng.standard_normal(n)) * env_adsr(n, 0.002, 0.05, 0, 0.01)

def tick():
    n = int(0.05 * SR); return sine(2400, n) * np.exp(-tvec(n) * 120) + 0.3 * shaker(n)

def ding():
    n = int(1.2 * SR); t = tvec(n)
    return (sine(1568, n) + 0.5 * sine(2349, n) + 0.25 * sine(3136, n)) * np.exp(-t * 4) * 0.5

def deflate():
    n = int(1.0 * SR); t = tvec(n)
    f = 420 * np.exp(-t * 2.2) + 80
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.5) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t))

def music():
    m = np.zeros((N, 2))
    beat = 0.5
    # --- A: напряжение 0–34.9 ---
    drone = (saw(55, N) + saw(55 * 1.003, N, 0.3) + 0.6 * saw(82.41, N)) / 2.6
    drone = lp(drone, 380)
    denv = np.interp(tvec(N), [0, 1, 17.3, 23.2, 27.5, 34.9, 34.95], [0.2, 0.55, 0.6, 0.35, 0.45, 0.8, 0])
    add(m, drone * denv, 0, 0.5)
    # пульс-бас восьмыми
    for k in range(int(34.9 / 0.25)):
        t0 = k * 0.25
        if 17.3 <= t0 < 23.2 and k % 2: continue
        n = int(0.22 * SR)
        x = lp(saw(note(33 if (k // 16) % 4 != 3 else 34), n), 900) * env_adsr(n, 0.003, 0.18, 0, 0.02)
        g = 0.32 if t0 > 3.55 else 0.15
        add(m, x, t0, g)
    # удары на каждую долю такта после пожара
    for k in range(int(3.6 / 2), int(34.9 / 2)):
        t0 = k * 2.0
        if 17.3 <= t0 < 23.2: continue
        add(m, boom(1.0, 60), t0, 0.5)
    # тремоло струнных (секунда) — тревога
    n = int((34.9 - 11.35) * SR)
    trem = (sine(note(76), n) * 0.5 + sine(note(77), n) * 0.5) * (0.6 + 0.4 * np.sin(2 * np.pi * 12 * tvec(n)))
    trem *= np.interp(tvec(n), [0, 2, 6, 11, 16, 23.5], [0, 0.6, 0.15, 0.1, 0.5, 0.9])
    add(m, lp(trem, 3000), 11.35, 0.12)
    # хитрая «пиццикато»-тема ZERO (спокоен, читает карточку) 23.2–27.5
    mel = [69, 72, 76, 72, 74, 71, 67, 71, 69, 72, 76, 79, 77, 76, 74, 72, 74]
    for i, mm in enumerate(mel):
        add(m, pl(mm, 0.4), 23.25 + i * 0.25, 0.28, pan=0.3 if i % 2 else -0.3)
    add(m, riser(34.9 - 30.5), 30.5, 0.22)
    # --- B: героика 35.25–43.9 ---
    add(m, pad([57, 61, 64, 69], 43.9 - 35.25, 2600), 35.25, 0.35)
    add(m, boom(1.6, 55), 35.25, 0.9)
    add(m, boom(1.6, 55), 38.0, 0.8)
    add(m, boom(1.2, 60), 41.85, 0.6)
    arp = [57, 61, 64, 69, 64, 61]
    for k in range(int((43.9 - 36.0) / 0.25)):
        add(m, pl(arp[k % 6] + 12, 0.5), 36.0 + k * 0.25, 0.22, pan=0.25 if k % 2 else -0.25)
    # --- C: укулеле «отпуск» 43.9–51.3 и 55.0–57.6 ---
    prog = [(57, 61, 64, 69), (62, 66, 69, 74), (64, 68, 71, 76), (57, 61, 64, 69)]
    strum = [0, 0.5, 0.75, 1.25, 1.5]      # D DU UD
    def uke(t_start, t_end, gain=0.3):
        bar = 2.0; k = 0
        tb = t_start
        while tb < t_end - 0.05:
            ch = prog[k % 4]
            for s_ in strum:
                ts = tb + s_ * 0.5 * 1.0
                if ts >= t_end: break
                for j, mm in enumerate(ch if s_ in (0, 0.75) else ch[::-1]):
                    add(m, pl(mm, 0.8), ts + j * 0.012, gain * (0.8 if s_ % 0.5 else 1.0), pan=-0.2)
            for h in range(8):
                th = tb + h * 0.25
                if th < t_end: add(m, shaker(int(0.08 * SR)), th, 0.06 if h % 2 else 0.1, pan=0.4)
            add(m, boom(0.35, 90), tb, 0.35); add(m, boom(0.35, 90), tb + 1.0, 0.3)
            tb += bar; k += 1
    uke(43.9, 51.3)
    # тревожный аккорд на таймер + тиканье
    add(m, pad([45, 48, 52, 56], 55.0 - 51.38, 900), 51.38, 0.45)
    add(m, boom(1.8, 45), 51.38, 1.0)
    for k in range(int(55.0 - 51.38) * 2 + 1):
        add(m, tick(), 51.38 + k * 0.5, 0.35)
    uke(55.0, 57.15, 0.34)
    add(m, pl(57, 1.5), 57.15, 0.4); add(m, pl(64, 1.5), 57.17, 0.35); add(m, pl(69, 1.5), 57.19, 0.35)
    add(m, boom(1.2, 60), 57.15, 0.7)
    return m

def main():
    sfxd, vo_path, out = sys.argv[1:4]
    S = lambda n: load(f"{sfxd}/{n}.wav")
    fx = np.zeros((N, 2))
    # амбиент полёта 0–3.55: гул реактивных двигателей
    n = int(3.55 * SR)
    jet = lp(rng.standard_normal(n), 500) * 0.8 + lp(rng.standard_normal(n), 2500) * 0.15
    add(fx, jet * env_adsr(n, 0.3, 0.1, 1, 0.1), 0, 0.5)
    events = [
        ("explosion", 3.58, 1.0), ("impact", 3.62, 0.6), ("beeps", 4.0, 0.45), ("whoosh2", 4.5, 0.6),
        ("whoosh1", 5.55, 0.5), ("pop", 5.72, 0.6), ("pop", 5.8, 0.5), ("pop", 5.9, 0.5), ("pop", 6.0, 0.4), ("beeps", 6.3, 0.35),
        ("whoosh2", 7.25, 0.5), ("pop", 7.85, 0.5), ("whoosh1", 9.95, 0.6), ("pop", 10.05, 0.4),
        ("whoosh2", 11.3, 0.6), ("impact", 14.1, 1.0), ("splash", 14.12, 1.0), ("heavy", 14.15, 0.6),
        ("whoosh1", 14.7, 0.5), ("whoosh2", 15.5, 0.55), ("heavy", 16.45, 0.9),
        ("whoosh1", 17.25, 0.5), ("splash", 17.4, 0.45), ("pop", 17.6, 0.4), ("heavy", 19.55, 0.7),
        ("whoosh2", 20.8, 0.5), ("scratch", 21.38, 0.8), ("pop", 21.45, 0.45),
        ("whoosh1", 23.15, 0.5), ("page", 23.35, 0.7), ("page", 25.5, 0.5),
        ("whoosh2", 27.5, 0.5), ("click", 29.5, 0.5), ("pop", 30.7, 0.5),
        ("whoosh1", 32.75, 0.6), ("tear", 32.95, 0.9), ("whoosh1", 33.5, 0.5), ("click", 34.15, 0.8), ("whoosh2", 34.18, 0.7),
        ("impact", 35.25, 1.0), ("pop", 35.3, 0.8), ("ooh", 35.7, 0.7), ("laugh", 36.3, 0.35),
        ("whoosh2", 37.55, 0.6), ("impact", 38.0, 0.6), ("pop", 41.85, 0.5),
        ("whoosh1", 43.85, 0.6), ("pop", 44.0, 0.5), ("laugh", 44.3, 0.4),
        ("whoosh2", 46.2, 0.5), ("click", 48.85, 0.5), ("pop", 49.0, 0.5),
        ("whoosh1", 49.9, 0.6), ("beeps", 51.4, 0.5),
        ("whoosh2", 52.25, 0.5), ("pop", 53.6, 0.5), ("whoosh1", 55.0, 0.7), ("pop", 55.1, 0.4), ("pop", 55.3, 0.4), ("pop", 55.5, 0.4),
    ]
    cache = {}
    for name, t0, g in events:
        if name not in cache: cache[name] = S(name)
        add(fx, cache[name], t0, g)
    add(fx, ding(), 26.95, 0.5)
    add(fx, deflate(), 21.5, 0.5)
    for k in range(9):                       # счётчик 0 → 212
        add(fx, tick(), 41.85 + k * 0.06, 0.25)
    # волны на пляже
    n = int((DUR - 37.6) * SR); tw = tvec(n)
    waves = lp(rng.standard_normal(n), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * tw / 5.5)) ** 2
    wenv = np.interp(tw + 37.6, [37.6, 38.5, 49.9, 50.0, 52.3, 52.6, DUR], [0, 1, 1, 0, 0, 1, 1])
    add(fx, waves * wenv, 37.6, 0.25)

    mus = music()
    vo = load(vo_path)
    voice = np.zeros((N, 2)); add(voice, vo, 0.0, 1.0)
    # дакинг музыки под голос
    from scipy.ndimage import uniform_filter1d
    venv = uniform_filter1d(np.abs(voice[:, 0]), int(0.15 * SR))
    duck = 1 - 0.45 * np.clip(venv / (venv.max() * 0.15), 0, 1)
    mix = voice * 1.0 + mus * duck[:, None] * 0.55 + fx * 0.6
    mix /= np.max(np.abs(mix)) / 0.95
    mix.astype(np.float32).tofile(out + ".f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", out + ".f32",
                    "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), out], check=True)

if __name__ == "__main__":
    main()
