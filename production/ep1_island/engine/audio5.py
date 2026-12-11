"""Звук эпизода 2 (зомби, 8:25): голос пользователя + чистая тональная музыка по частям сюжета
+ синтезированные чистые SFX (стон зомби, школьный звонок) + библиотечные SFX. Без шумовых подложек.
python3 audio5.py <sfx_dir> <vo> <out.wav>"""
import sys, os, subprocess, numpy as np
import audio as A0
import make5 as K
from audio import load, tvec
import audio2 as A2

DUR = K.DUR; SR = A0.SR; N = int(SR * DUR)
A0.N = N; A0.DUR = DUR
def _add(buf, x, t0, gain=1.0, pan=0.0):
    if t0 < 0:
        x = x[int(-t0 * SR):]; t0 = 0.0
    A0.add(buf, x, t0, gain, pan)
T = lambda ph, a=0: K.at(ph, a)

def groan(dur=1.4, f0=95, seed=0):
    """Стон зомби: пила с вибрато через формантные фильтры «уууа» — тональный, без шума."""
    from scipy.signal import butter, sosfilt
    rng = np.random.default_rng(seed); n = int(SR * dur); t = tvec(n)
    f = f0 * (1 + 0.06 * np.sin(2 * np.pi * 5.2 * t) - 0.12 * t / dur) * (1 + 0.03 * rng.standard_normal())
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 18))
    out = np.zeros(n)
    for (fc, bw, g) in ((380, 120, 1.0), (850, 200, 0.6), (2300, 300, 0.15)):
        sos = butter(2, [fc - bw / 2, fc + bw / 2], btype="band", fs=SR, output="sos"); out += g * sosfilt(sos, src)
    env = np.minimum(1, t / 0.18) * np.minimum(1, (dur - t) / 0.4)
    out *= env; return out / (np.max(np.abs(out)) + 1e-9)

def bell(dur=2.0):
    """Школьный пожарный звонок: металлический тон с быстрым «дребезгом»."""
    n = int(SR * dur); t = tvec(n)
    tone = np.sin(2 * np.pi * 1850 * t) + 0.5 * np.sin(2 * np.pi * 2770 * t) + 0.25 * np.sin(2 * np.pi * 4100 * t)
    ring = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 22 * t))
    env = np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.15)
    return tone * ring * env * 0.4

def music():
    A2.N = N; A2.DUR = DUR; A2.m_ = np.zeros((N, 2)); A2.add = _add
    m = A2.m_; pad, cboom, pl = A2.pad, A2.cboom, A2.pl
    # ХУК 0–46: тревога, пульс, удары на ключевых словах
    A2.pulse(None, 0.0, 22.0, 0.22, step=0.25, notes=[33, 33, 36, 34])
    A2.trem(76, 77, 0.0, 22.0, 0.05)
    _add(m, pad([45, 48, 52], 24, 800), 0.0, 0.2)
    for ph in ("his eyes are", "everybody screams", "except you", "you have infinite", "and this is day"):
        _add(m, cboom(1.8, 42), T(ph), 0.8)
    A2.arp([57, 60, 64, 69, 64, 60], T("except you"), T("you have infinite"), 0.14, step=0.25)
    _add(m, pad([45, 52, 57, 60], 8, 1400), T("you have infinite"), 0.24)
    s1 = T("your little sister"); a1 = T("at first its amazing")
    _add(m, pad([45, 48, 52, 55], a1 - s1, 700), s1, 0.2)                       # Мия — грусть
    for i, mm in enumerate([64, 62, 60, 59, 57, 59, 60, 57]):
        _add(m, pl(mm, 1.3), s1 + 1.0 + i * 1.0, 0.14)
    # «Сначала круто» — изобретательная тема
    b1 = T("then it gets bigger")
    A2.uke(a1, a1 + 40, 0.2)
    A2.arp([62, 66, 69, 74, 69, 66], a1 + 40, b1 - 12, 0.13, step=0.5)
    _add(m, pad([50, 54, 57, 62], b1 - a1 - 40, 1300), a1 + 40, 0.15)
    _add(m, pad([57, 61, 64, 69], 12, 1500), b1 - 12, 0.2)                      # кролик — тепло
    # «Потом больше» — масштаб, гимн
    r1 = T("but 400 people")
    _add(m, cboom(2.0, 45), b1, 0.7)
    A2.arp([57, 61, 64, 69, 64, 61], b1, r1, 0.13, step=0.5)
    _add(m, pad([45, 49, 52, 57], r1 - b1, 1400), b1, 0.16)
    A2.pulse(None, b1 + 30, r1, 0.12, step=0.5, notes=[45, 45, 50, 52])
    # Правила — холод, тяжёлая
    c1 = T("on day 41")
    _add(m, cboom(2.2, 40), r1, 0.8)
    _add(m, pad([45, 48, 52], c1 - r1, 700), r1, 0.22)
    A2.pulse(None, r1 + 20, c1, 0.13, step=0.5, notes=[33, 33, 31, 29])
    _add(m, cboom(2.0, 40), T("in the morning"), 0.7)
    # План — решимость
    h1 = T("halfway across")
    A2.pulse(None, c1, h1, 0.16, step=0.5, notes=[38, 38, 36, 41])
    _add(m, pad([50, 53, 57], h1 - c1, 900), c1, 0.16)
    _add(m, cboom(1.8, 42), T("you lock the door"), 0.7)
    # Катастрофа — максимум напряжения
    y1 = T("then you hear it")
    A2.pulse(None, h1, y1, 0.24, step=0.25, notes=[33, 33, 34, 31])
    A2.trem(76, 77, h1, y1, 0.06)
    for ph in ("the power just went", "the zombies start", "you can hear them", "you dont know where"):
        _add(m, cboom(2.0, 40), T(ph), 0.85)
    _add(m, pad([45, 48, 51], y1 - h1, 700), h1, 0.2)
    # Кульминация: тема фургона мороженого → общий план → триумф
    f1 = T("on day 42")
    tune = [72, 72, 74, 72, 77, 76, 72, 72, 74, 72, 79, 77]
    for i, mm in enumerate(tune):
        _add(m, pl(mm, 0.5), T("the ice cream truck") + 0.3 + i * 0.32, 0.2)
    A2.pulse(None, T("somebody is up there"), T("jess skates down"), 0.18, step=0.25, notes=[45, 45, 47, 48])
    _add(m, pad([45, 48, 52, 57], T("jess skates down") - T("somebody is up there"), 1000), T("somebody is up there"), 0.18)
    j1 = T("jess skates down")
    _add(m, cboom(2.2, 45), j1, 0.9)
    A2.arp([57, 61, 64, 69, 64, 61], j1, f1, 0.16, step=0.25)
    A2.pulse(None, j1, f1, 0.2, step=0.25, notes=[45, 47, 49, 50])
    _add(m, cboom(2.4, 40), T("nobody gets hurt", j1), 1.0)
    _add(m, pad([57, 61, 64, 69, 73], f1 - T("nobody gets hurt", j1), 2000), T("nobody gets hurt", j1), 0.26)
    # Финал — тёплый
    A2.uke(f1, DUR - 14, 0.2)
    _add(m, pad([57, 61, 64, 69], 30, 1500), f1, 0.16)
    e1 = T("mia asks you")
    for i, mm in enumerate([69, 71, 73, 76, 73, 71, 69, 64, 66, 69, 71, 73]):
        _add(m, pl(mm, 1.3), e1 + i * 0.95, 0.17, pan=0.2 if i % 2 else -0.2)
    _add(m, pad([57, 61, 64, 69, 76], DUR - e1, 2000), e1, 0.24)
    _add(m, cboom(1.8, 50), T("so would you want"), 0.7)
    return m

def fx_track(sfxd):
    fx = np.zeros((N, 2)); cache = {}
    def S(n):
        if n not in cache: cache[n] = load(f"{sfxd}/{n}.wav")
        return cache[n]
    G = [groan(1.3 + 0.3 * (i % 3), 85 + 12 * (i % 4), i) for i in range(8)]
    prev = None; w = 0; gi = 0; last_g = -9
    for s in K.SH:
        if "off" in s: continue
        T0 = s["t0"]; p = s["p"]
        loc = (s["scene"], p.get("tod"), p.get("bg"), p.get("kind"))
        if loc != prev:
            _add(fx, S("whoosh1" if w % 2 else "whoosh2"), T0 - 0.05, 0.2); w += 1
        prev = loc
        kinds = [f.__qualname__.split(".")[0] for f in s["ov"]]
        if "BT" in kinds: _add(fx, S("pop"), T0 + 0.1, 0.28)
        if "BURST" in kinds: _add(fx, S("impact"), T0 + 0.1, 0.32)
        if "DAY" in kinds: _add(fx, S("click"), T0 + 0.1, 0.25)
        if "BU" in kinds: _add(fx, S("pop"), T0 + 0.15, 0.16)
        if "AURA" in kinds: _add(fx, A0.ding(), T0 + 0.1, 0.22)
        if "STAT" in kinds or "<lambda>" in kinds and s["scene"] == "close": pass
        has_z = bool(p.get("zombies")) or any(c.get("emo", "").startswith("zombie") for c in p.get("chars", []))
        if has_z and T0 - last_g > 2.5 and not p.get("dark"):
            g = G[gi % len(G)]; gi += 1; last_g = T0
            _add(fx, g, T0 + 0.25, 0.16, pan=0.3 if gi % 2 else -0.3)
        ppl = p.get("people") or []
        emos = [e for d in ppl for e in d.get("emos", ())]
        acts = [c.get("act") for c in p.get("chars", [])]
        if "laughing" in emos or "laugh" in acts or "laughing" in (p.get("emos") or ()): _add(fx, S("laugh"), T0 + 0.2, 0.2)
        elif any(a == "cheer" for a in acts) or ("happy" in emos and s["shk"] == 0 and len(ppl) and "YEAH" in str(kinds)): _add(fx, S("ooh"), T0 + 0.2, 0.22)
        if s["shk"]: _add(fx, S("heavy"), T0, 0.28)
        if s["scene"] == "citymap": _add(fx, S("page"), T0 + 0.05, 0.3)
        if s["scene"] == "radio": _add(fx, S("beeps"), T0 + 0.2, 0.18)
    # ключевые события
    b = bell(2.4)
    _add(fx, b, 0.0, 0.18); _add(fx, b, 2.6, 0.12)
    _add(fx, bell(1.6), T("theyre following the") + 0.3, 0.14)
    for k in range(4): _add(fx, bell(0.9), T("you drop them") + 0.4 + k * 0.5, 0.1, pan=(-0.5 + k * 0.33))
    _add(fx, groan(2.2, 80, 99), T("it just groans") + 0.05, 0.45)
    _add(fx, S("splash"), T("every zombie in a mile") + 2.0, 0.35)
    _add(fx, S("heavy"), T("the doors are electric") + 0.2, 0.35)
    _add(fx, S("cheer") if os.path.exists(f"{sfxd}/cheer.wav") else S("ooh"), T("nobody gets hurt", T("jess skates down")) + 0.3, 0.3)
    _add(fx, S("laugh"), T("its a twisted ankle") + 0.4, 0.22)
    return fx

def main():
    sfxd, vo_path, out = sys.argv[1:4]
    mus = music(); fx = fx_track(sfxd)
    vo = load(vo_path)
    voice = np.zeros((N, 2)); _add(voice, vo, 0.0, 1.0)
    from scipy.ndimage import uniform_filter1d
    venv = uniform_filter1d(np.abs(voice[:, 0]), int(0.15 * SR))
    duck = 1 - 0.55 * np.clip(venv / (np.percentile(venv, 99) * 0.15), 0, 1)
    mix = voice * 1.0 + mus * duck[:, None] * 0.45 + fx * 0.42
    fade = np.clip((DUR - tvec(N)) / 0.8, 0, 1); mix *= fade[:, None]
    mix /= np.max(np.abs(mix)) / 0.95
    mix.astype(np.float32).tofile(out + ".f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", out + ".f32",
                    "-af", "highpass=f=35,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), out], check=True)
    os.remove(out + ".f32")

if __name__ == "__main__":
    main()
