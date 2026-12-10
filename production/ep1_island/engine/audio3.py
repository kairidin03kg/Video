"""Звук v3: голос пользователя + музыка/SFX из audio2, сдвинутые под его тайминг (обратное выравнивание),
+ чистый тональный звук самолёта (без шума). python3 audio3.py <sfx_dir> <vo> <out.wav>"""
import sys, subprocess, numpy as np
import audio as A0
import make3
DUR = make3.DUR
SR = A0.SR
N = int(SR * DUR)
INV = [(b, a) for a, b in make3.ANCH]
def inv(tv):
    for (b0, a0), (b1, a1) in zip(INV, INV[1:]):
        if tv <= b1: return a0 + (a1 - a0) * (tv - b0) / max(1e-6, b1 - b0)
    return INV[-1][1]
_add = A0.add
def add_w(buf, x, t0, gain=1.0, pan=0.0):
    return _add(buf, x, inv(t0), gain, pan)
import audio2 as A2
A2.add = add_w
A2.N = A0.N = N; A2.DUR = DUR
A2.m_ = np.zeros((N, 2))
from audio import load, tvec

def jet(dur, f_whine0, f_whine1, f_fan=95.0, swell=(0.3, 1.0, 0.6)):
    """Тональный «реактивный» звук: гармоники вентилятора + свист турбины, без шумовой составляющей."""
    n = int(dur * SR); t = tvec(n)
    fw = np.linspace(f_whine0, f_whine1, n) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t))
    whine = np.sin(2 * np.pi * np.cumsum(fw) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(fw * 1.5) / SR)
    ff = f_fan * fw / f_whine0
    fan = sum((0.9 ** k) * np.sin(2 * np.pi * np.cumsum(ff * k) / SR + k) for k in range(1, 7)) / 3
    env = np.interp(t, [0, dur * 0.25, dur * 0.8, dur], swell + (0.0,))
    x = (0.18 * whine + 0.8 * fan) * env
    return A0.lp(x, 4000)

def main():
    sfxd, vo_path, out = sys.argv[1:4]
    # музыка
    mus = A2.music()
    # эффекты из audio2 (их таймлайн в v2-времени, add сдвигает)
    fx = np.zeros((N, 2))
    S = lambda n: load(f"{sfxd}/{n}.wav")
    cache = {}
    src = open(A2.__file__).read()
    ev = eval(src[src.index("events = [") + 9: src.index("]\n    cache = {}") + 1])
    for name, t0, g in ev:
        if name not in cache: cache[name] = S(name)
        add_w(fx, cache[name], t0, g)
    add_w(fx, A0.ding(), 31.05, 0.45)
    add_w(fx, A0.deflate(), 27.4, 0.35)
    # самолёт: пикирование 0–2.6 (свист падает по высоте), приводнение (v2 17.75–19.25)
    _add(fx, jet(2.8, 3300, 2300, 120, (0.6, 1.0, 0.9)), 0.0, 0.55)
    j = jet(inv(19.25) - inv(17.75) + 0.3, 2400, 1500, 90, (0.2, 0.8, 1.0))
    _add(fx, j, inv(17.75), 0.5)
    _add(fx, load(f"{sfxd}/laugh.wav"), inv(49.4), 0.35)
    vo = load(vo_path)
    voice = np.zeros((N, 2)); _add(voice, vo, 0.0, 1.0)
    from scipy.ndimage import uniform_filter1d
    venv = uniform_filter1d(np.abs(voice[:, 0]), int(0.15 * SR))
    duck = 1 - 0.5 * np.clip(venv / (venv.max() * 0.15), 0, 1)
    mix = voice * 1.0 + mus * duck[:, None] * 0.5 + fx * 0.45
    fade = np.clip((DUR - tvec(N)) / 0.5, 0, 1); mix *= fade[:, None]
    mix /= np.max(np.abs(mix)) / 0.95
    mix.astype(np.float32).tofile(out + ".f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", out + ".f32",
                    "-af", "highpass=f=35,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), out], check=True)
    import os; os.remove(out + ".f32")

if __name__ == "__main__":
    main()
