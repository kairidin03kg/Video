"""Звук эпизода 4 (прятать IQ, 9:36). Основа — эпизод 3 (гориллы, 14:37): голос Kokoro + чистая тональная музыка по частям сюжета
+ синтезированные тональные SFX (удары в грудь, рёв, барабан-бревно, дрон, вертолёт, пчёлы)
+ библиотечные SFX (whoosh/pop/impact). Без шумовых подложек (дождь не шумом).
python3 audio6.py <sfx_dir> <vo> <out.wav>"""
import sys, os, subprocess, numpy as np
import audio as A0
import make7 as K
from audio import load, tvec
import audio2 as A2
from audio5 import groan

DUR = K.DUR; SR = A0.SR; N = int(SR * DUR)
A0.N = N; A0.DUR = DUR
def _add(buf, x, t0, gain=1.0, pan=0.0):
    if t0 < 0:
        x = x[int(-t0 * SR):]; t0 = 0.0
    if t0 >= DUR - 0.05: return
    A0.add(buf, x, t0, gain, pan)
T = lambda ph, a=0: (K.CUR.__setitem__(0, 0), K.at(ph, a))[1]

def env(n, a, r):
    t = tvec(n); d = n / SR
    return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t)) / r)

def thump(f0=70, dur=0.35):
    """Глухой удар (грудь гориллы): синус с падающей частотой."""
    n = int(SR * dur); t = tvec(n)
    f = f0 * (1 + 1.2 * np.exp(-t * 30)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * np.exp(-t * 11) * env(n, 0.003, 0.05)

def chest(n=6, rate=0.11, f0=72):
    out = np.zeros(int(SR * (n * rate + 0.5)))
    for k in range(n):
        x = thump(f0 * (1 if k % 2 else 1.08)); i = int(k * rate * SR); out[i:i + len(x)] += x * (0.8 + 0.2 * (k % 2))
    return out / np.max(np.abs(out))

def logdrum(f0=95):
    """Полое бревно: тон + обертон 2.7x, длинный хвост."""
    n = int(SR * 1.4); t = tvec(n)
    f = f0 * (1 + 0.5 * np.exp(-t * 25))
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 4.5) + 0.35 * np.sin(2.7 * ph) * np.exp(-t * 9) + 0.15 * np.sin(4.1 * ph) * np.exp(-t * 14)
    return x * env(n, 0.002, 0.2) / 1.2

def grunt(f0=110, dur=0.5, seed=0):
    return groan(dur, f0, seed)

def roar():
    g = groan(1.6, 75, 7) + 0.6 * groan(1.6, 112, 8)
    return g / np.max(np.abs(g))

def drone_buzz(dur=3.0):
    n = int(SR * dur); t = tvec(n)
    f = 210 * (1 + 0.01 * np.sin(2 * np.pi * 7 * t)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k ** 1.3 for k in range(1, 10))
    return x * env(n, 0.6, 0.8) * 0.25

def heli(dur=5.0):
    """Вертолёт: низкий тон, промодулированный частотой лопастей (тонально, без шума)."""
    n = int(SR * dur); t = tvec(n)
    blade = 0.5 + 0.5 * np.maximum(0, np.sin(2 * np.pi * 11 * t)) ** 3
    x = (np.sin(2 * np.pi * 58 * t) + 0.5 * np.sin(2 * np.pi * 116 * t) + 0.2 * np.sin(2 * np.pi * 174 * t)) * blade
    return x * env(n, 1.0, 1.2) * 0.6

def bees(dur=3.0):
    n = int(SR * dur); t = tvec(n); out = np.zeros(n)
    for k, f0 in enumerate((230, 245, 262, 280, 300)):
        f = f0 * (1 + 0.03 * np.sin(2 * np.pi * (5 + k) * t + k)); ph = 2 * np.pi * np.cumsum(f) / SR
        out += sum(np.sin(j * ph) / j ** 1.5 for j in range(1, 7))
    return out * env(n, 0.3, 0.6) / 10

def skip_plip(f0=900):
    n = int(SR * 0.12); t = tvec(n)
    f = f0 * (1 + 1.5 * np.exp(-t * 60)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 40)

def alarm(dur=3.0):
    """Пожарная тревога: чередование тонов (мягкий квадрат), без шума."""
    n = int(SR * dur); t = tvec(n)
    f = np.where((t * 2.5) % 1 < 0.5, 880.0, 660.0); ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k for k in (1, 3, 5))
    return x * env(n, 0.05, 0.3) * 0.5

def engine(dur=3.0, f0=48):
    n = int(SR * dur); t = tvec(n)
    f = f0 * (1 + 0.25 * np.clip(t / dur, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t))
    return x * env(n, 0.3, 0.8) * 0.5

def tick(dur=4.0, rate=0.5):
    n = int(SR * dur); out = np.zeros(n); k = 0
    while int(k * rate * SR) < n - 2000:
        x = skip_plip(1800 if k % 2 else 1500)[:1500] * 0.6; i = int(k * rate * SR); out[i:i + len(x)] += x; k += 1
    return out

def music():
    A2.N = N; A2.DUR = DUR; A2.m_ = np.zeros((N, 2)); A2.add = _add
    m = A2.m_; pad, cboom, pl = A2.pad, A2.cboom, A2.pl
    # ХУК 0–48: напряжённый пульс, удары на поворотах
    A2.pulse(None, 0.0, 31.7, 0.18, step=0.25, notes=[45, 45, 48, 47])
    _add(m, pad([57, 60, 64], 31.7, 900), 0.0, 0.16)
    for t0 in (0.0, 6.7, 13.2, 17.6):
        _add(m, cboom(1.8, 42), t0, 0.7)
    _add(m, cboom(2.4, 38), 31.7, 0.9)
    _add(m, pad([45, 48, 51], 46.8 - 31.7, 700), 31.7, 0.24)
    A2.trem(76, 77, 31.7, 46.8, 0.05)
    A2.pulse(None, 34.5, 46.8, 0.14, step=0.5, notes=[33, 33, 31, 32])
    _add(m, pad([57, 61, 64, 69], 48.6 - 46.8, 1500), 46.8, 0.2)
    # Правило 48–59
    _add(m, cboom(2.2, 40), 48.6, 0.8)
    _add(m, pad([45, 52, 57], 59.1 - 48.6, 900), 48.6, 0.2)
    _add(m, cboom(2.0, 38), 53.0, 0.8)
    # Предыстория 59–96: загадочно
    _add(m, pad([50, 53, 57, 60], 96.0 - 59.1, 1000), 59.1, 0.15)
    A2.arp([62, 65, 69, 72, 69, 65], 59.1, 68.9, 0.11, step=0.5)
    _add(m, cboom(2.0, 40), 68.9, 0.7)
    A2.pulse(None, 68.9, 90.2, 0.12, step=0.5, notes=[38, 38, 36, 37])
    for i, t0 in enumerate((90.2, 91.3, 92.3)):
        _add(m, cboom(1.2, 45 + i * 2), t0, 0.5)
    # «Сначала круто» 96–182: игриво
    _add(m, cboom(1.8, 45), 96.0, 0.6)
    A2.uke(96.0, 154.2, 0.2)
    A2.arp([62, 66, 69, 74, 69, 66], 115.8, 136.7, 0.12, step=0.5)
    _add(m, pad([50, 54, 57, 62], 154.2 - 96.0, 1300), 96.0, 0.12)
    _add(m, pad([57, 61, 64, 69], 182.5 - 154.2, 1500), 154.2, 0.16)
    for i, mm in enumerate([69, 71, 73, 76, 73, 71, 69, 64]):
        _add(m, pl(mm, 1.3), 158 + i * 1.4, 0.13, pan=0.2 if i % 2 else -0.2)
    # «Дальше больше» 182–252: нарастание
    _add(m, cboom(2.0, 42), 182.5, 0.7)
    A2.uke(184.4, 230.5, 0.18)
    A2.arp([57, 61, 64, 69, 64, 61], 201.9, 230.5, 0.13, step=0.25)
    _add(m, pad([45, 49, 52, 57], 230.5 - 184.4, 1300), 184.4, 0.14)
    _add(m, cboom(2.0, 42), 230.5, 0.7)
    A2.pulse(None, 230.5, 244.8, 0.14, step=0.5, notes=[45, 47, 49, 50])
    _add(m, cboom(2.4, 38), 244.8, 0.9)
    _add(m, pad([45, 48, 51], 253.1 - 244.8, 700), 244.8, 0.22)
    A2.trem(76, 77, 244.8, 252.4, 0.05)
    # Цена 253–337: грусть
    _add(m, pad([50, 53, 57, 60], 337.9 - 253.1, 1100), 253.1, 0.18)
    for i, mm in enumerate([69, 67, 65, 64, 62, 64, 65, 62, 60, 62]):
        _add(m, pl(mm, 1.8), 255 + i * 2.2, 0.12, pan=0.2 if i % 2 else -0.2)
    A2.arp([62, 65, 69, 72, 69, 65], 288.0, 308.1, 0.09, step=0.5)
    for i, mm in enumerate([64, 62, 60, 57, 60, 62, 57, 55, 57]):
        _add(m, pl(mm, 2.0), 309 + i * 2.6, 0.12)
    _add(m, cboom(2.4, 38), 334.6, 0.9)
    # Лаборатория 338–437: тревога → бег → спасение
    A2.pulse(None, 337.9, 349.7, 0.12, step=0.5, notes=[45, 45, 43, 44])
    _add(m, pad([45, 48, 51], 382.5 - 343.5, 700), 343.5, 0.22)
    for t0 in (345.6, 349.7, 358.9, 364.2):
        _add(m, cboom(2.0, 40), t0, 0.85)
    A2.trem(76, 77, 349.7, 382.5, 0.06)
    A2.pulse(None, 349.7, 382.5, 0.22, step=0.25, notes=[33, 33, 34, 31])
    _add(m, cboom(2.4, 38), 384.5, 1.0)
    A2.pulse(None, 384.5, 418.0, 0.24, step=0.25, notes=[33, 36, 38, 36])
    A2.arp([57, 60, 64, 69, 64, 60], 394.6, 418.0, 0.13, step=0.25)
    _add(m, pad([45, 48, 52], 418.0 - 384.5, 800), 384.5, 0.18)
    _add(m, cboom(2.4, 45), 420.8, 0.9)
    _add(m, pad([57, 61, 64, 69], 437.8 - 420.8, 1700), 420.8, 0.22)
    _add(m, cboom(2.2, 45), 434.4, 0.8)
    # Кабинет 438–493: холодно, угроза
    _add(m, pad([45, 48, 51], 477.8 - 437.8, 700), 437.8, 0.2)
    A2.pulse(None, 441.5, 477.8, 0.14, step=0.5, notes=[33, 33, 31, 32])
    for t0 in (453.1, 458.4, 459.6, 460.8, 473.2):
        _add(m, cboom(1.6, 42), t0, 0.6)
    A2.trem(76, 77, 462.0, 477.8, 0.05)
    _add(m, cboom(2.2, 42), 477.8, 0.8)
    A2.arp([57, 60, 64, 69, 64, 60], 477.8, 493.3, 0.13, step=0.25)
    _add(m, pad([45, 52, 57, 60], 493.3 - 477.8, 1300), 477.8, 0.16)
    # Новости 493–532: подъём, триумф
    _add(m, cboom(2.0, 45), 493.3, 0.7)
    A2.pulse(None, 493.3, 509.7, 0.2, step=0.25, notes=[45, 47, 49, 50])
    A2.arp([57, 61, 64, 69, 64, 61], 501.8, 517.6, 0.15, step=0.25)
    _add(m, cboom(2.4, 40), 509.7, 0.9)
    _add(m, pad([57, 61, 64, 69, 73], 532.2 - 509.7, 2000), 509.7, 0.24)
    for i, mm in enumerate([69, 71, 73, 76, 78, 76, 73, 71]):
        _add(m, pl(mm, 1.5), 518 + i * 1.5, 0.15)
    # Колбэки и финал 532–конец: тепло
    A2.uke(532.2, DUR - 6, 0.2)
    _add(m, pad([57, 61, 64, 69], DUR - 532.2, 1500), 532.2, 0.16)
    for i, mm in enumerate([69, 71, 73, 76, 73, 71, 69, 64, 66, 69, 71, 73]):
        _add(m, pl(mm, 1.3), 555.2 + i * 0.85, 0.15, pan=0.2 if i % 2 else -0.2)
    _add(m, cboom(1.8, 50), 566.3, 0.6)
    return m

def fx_track(sfxd):
    fx = np.zeros((N, 2)); cache = {}
    def S(n):
        if n not in cache: cache[n] = load(f"{sfxd}/{n}.wav")
        return cache[n]
    prev = None; w = 0
    for s in K.SH:
        if "off" in s: continue
        T0 = s["t0"]; p = s["p"]
        loc = (s["scene"], p.get("kind"), p.get("bg"))
        if loc != prev:
            _add(fx, S("whoosh1" if w % 2 else "whoosh2"), T0 - 0.05, 0.16); w += 1
        prev = loc
        kinds = [f.__qualname__.split(".")[0] for f in s["ov"]]
        if "BT" in kinds: _add(fx, S("pop"), T0 + 0.1, 0.26)
        if "BURST" in kinds: _add(fx, S("impact"), T0 + 0.1, 0.26)
        if "PK" in kinds or "PL" in kinds: _add(fx, S("click"), T0 + 0.15, 0.14)
        if "BU" in kinds: _add(fx, S("pop"), T0 + 0.15, 0.15)
        if "AURA" in kinds: _add(fx, A0.ding(), T0 + 0.1, 0.2)
        if "TIMER" in kinds: _add(fx, tick(1.2, 0.1), T0 + 0.1, 0.25)
        acts = [c.get("act") for c in p.get("chars", [])]
        if "laugh" in acts: _add(fx, S("laugh"), T0 + 0.2, 0.16)
        if s["scene"] == "paper": _add(fx, S("page"), T0 + 0.05, 0.28)
        if s["scene"] == "paper" and p.get("erase"): _add(fx, S("scratch"), T0 + 0.3, 0.2)
        if s["scene"] == "street" and p.get("flash"):
            for k in range(5): _add(fx, S("click"), T0 + 0.2 + k * 0.37, 0.12, pan=0.4 if k % 2 else -0.4)
        if s["scene"] == "street" and isinstance(p.get("car"), tuple): _add(fx, engine(3.0), T0, 0.35)
        if p.get("alarm") and s["scene"] in ("room", "hallway", "keypad"): _add(fx, alarm(min(3.0, 2.4)), T0, 0.16)
        if s["shk"]: _add(fx, S("heavy"), T0, 0.24)
    # ключевые события
    _add(fx, tick(2.4, 0.2), 0.0, 0.25)
    _add(fx, S("ooh"), T("The class goes wild") + 0.1, 0.3)
    _add(fx, S("ooh"), T("medal from the mayor") + 0.2, 0.22)
    _add(fx, S("pop"), T("Now it gives two bags") + 0.5, 0.25); _add(fx, S("pop"), T("Now it gives two bags") + 1.0, 0.25)
    _add(fx, S("click"), T("you open it with a paperclip") + 0.8, 0.3)
    _add(fx, S("whoosh2"), T("There's a hiss") + 0.1, 0.3)
    _add(fx, S("click"), T("Click.") + 0.05, 0.5)
    _add(fx, S("whoosh1"), T("You grab the fire extinguisher|out in four") + 0.1, 0.45)
    _add(fx, S("whoosh2"), T("You grab the fire extinguisher|out in four") + 0.5, 0.35)
    _add(fx, A0.ding(), 420.9, 0.3)
    _add(fx, S("ooh"), T("forty million views") + 0.2, 0.25)
    return fx

def main():
    sfxd, vo_path, out = sys.argv[1:4]
    mus = music(); fx = fx_track(sfxd)
    vo = load(vo_path)
    voice = np.zeros((N, 2)); _add(voice, vo, 0.0, 1.0)
    from scipy.ndimage import uniform_filter1d
    venv = uniform_filter1d(np.abs(voice[:, 0]), int(0.15 * SR))
    duck = 1 - 0.55 * np.clip(venv / (np.percentile(venv, 99) * 0.15), 0, 1)
    mix = voice * 1.0 + mus * duck[:, None] * 0.42 + fx * 0.42
    fade = np.clip((DUR - tvec(N)) / 0.8, 0, 1); mix *= fade[:, None]
    mix /= np.max(np.abs(mix)) / 0.95
    mix.astype(np.float32).tofile(out + ".f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", out + ".f32",
                    "-af", "highpass=f=35,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), out], check=True)
    os.remove(out + ".f32")

if __name__ == "__main__":
    main()
