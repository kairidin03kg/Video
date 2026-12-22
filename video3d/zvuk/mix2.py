# Звук части 2 «Тучка в автобусе» (записи из zvuk/raw + синтез звонка). python3 -I zvuk/mix2.py → zvuk/микс_часть2.wav
# Сведение звука по событиям анимации (только настоящие записи из zvuk/raw, см. источники.md).
# Запуск: python3 -I zvuk/mix.py  → zvuk/атмосфера.wav, эффекты.wav, музыка.wav, микс.wav (48 кГц, стерео, −14 LUFS)
import json, subprocess, numpy as np, os
SR = 48000; DUR = 30.0; N = int(SR * DUR)
D = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(D, 'raw')
rng = np.random.default_rng(7)

def load(n):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(RAW, n + '.flac'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)
A = {n[:-5]: load(n[:-5]) for n in os.listdir(RAW) if n.endswith('.flac')}
db = lambda g: 10 ** (g / 20)
def cut(x, a, b, fi=.005, fo=.03):
    y = x[int(a * SR):int(b * SR)].copy(); n1, n2 = int(fi * SR), int(fo * SR)
    if n1: y[:n1] *= np.linspace(0, 1, n1)
    if n2: y[-n2:] *= np.linspace(1, 0, n2)
    return y
def rate(x, r):  # r<1: медленнее и ниже (замедление)
    if abs(r - 1) < 1e-3: return x
    t = np.arange(0, len(x) - 1, r); return np.interp(t, np.arange(len(x)), x)
def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def place(bus, x, t, g=0., pan=0., r=1.):
    x = rate(x, r) * db(g); i = int(t * SR)
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i); L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    bus[0, i:i + n] += x[:n] * L * 1.414; bus[1, i:i + n] += x[:n] * R * 1.414
def loop(x, length):
    out = np.zeros(int(length * SR)); i = 0; xf = 2400
    while i < len(out):
        n = min(len(x), len(out) - i); seg = x[:n].copy()
        if i: seg[:xf] *= np.linspace(0, 1, xf)
        seg[-xf:] *= np.linspace(1, 0, xf) if n == len(x) else 1
        out[i:i + n] += seg; i += len(x) - xf
    return out
def env(length, pts):  # огибающая громкости по точкам (t, дБ)
    t = np.arange(int(length * SR)) / SR; tt, gg = zip(*pts); return db(np.interp(t, tt, gg))

amb, fx, mus = (np.zeros((2, N)) for _ in range(3))
# время выхода (с) ключевых событий части 2 (см. part2/motion2.js, W(t))
T = dict(close=.25, startle=.52, go=1.0, sway=5.4, bump=8.0, land=10.3, five=12.92, laugh=13.55, laugh1=14.9, brake=18.2, stop=19.15, open=19.3,
         run=19.95, hop=21.75, hopLand=22.1, bell=23.2, schoolDoor=24.4, inside=24.75, peek=26.6, thumb=27.3)
def bell(dur=1.7):
    t = np.arange(int(dur * SR)) / SR; y = np.zeros_like(t)
    for f, a, d in [(1180, 1, 2.2), (2830, .5, 3.5), (4610, .3, 5), (6100, .15, 7)]: y += a * np.sin(2 * np.pi * f * t) * np.exp(-t * d)
    trem = .55 + .45 * np.maximum(0, np.sin(2 * np.pi * 22 * t)) ** 3; y *= trem * np.minimum(1, (dur - t) * 4); return y / np.max(np.abs(y)) * .6
# --- атмосфера: птицы снаружи, гул детей в салоне
b1 = loop(A['birds1'], DUR); place(amb, b1 * env(DUR, [(0, -24), (19, -24), (21.5, -18), (30, -16)]), 0, 0, -.3)
kp = loop(A['kidsplay'], DUR) * env(DUR, [(0, -40), (1.5, -30), (8, -30), (8.1, -22), (9, -30), (19.2, -30), (21.5, -40), (30, -36)]); place(amb, kp, 0, 0, .2)
# --- автобус: двигатель весь путь, старт, тормоз, двери
place(fx, cut(A['metro'], 3.6, 5.4, .02, .3), T['close'] - .25, -2, .3)           # шипение дверей
place(fx, cut(A['knock'], 0, .6), T['close'] + .27, -1, .3, .7)                    # створки сошлись
idl = loop(A['idle'], DUR) * env(DUR, [(0, -16), (1, -12), (5, -14), (18.2, -14), (19.2, -18), (22, -24), (30, -30)]); place(fx, idl, 0, 2, .4)
place(fx, cut(A['vehicle'], 2.8, 9.1, .3, 1.5), T['go'] - .3, 0, .3)                # поехали
place(fx, cut(A['vehicle'], 4.2, 9.1, .2, 1.0), 16.3, -4, .5)                       # дрон: мимо
place(fx, cut(A['metro'], 8.7, 10.6, .05, .4), T['brake'], -4, .4)                  # тормоз
place(fx, cut(A['metro'], 11.8, 13.4, .02, .3), T['open'] - .1, -3, .5)             # двери открылись
# --- поворот: скрип, кочка: удар + всеобщее «ой»
place(fx, A['squeak'][:int(.8 * SR)], T['sway'] + .1, -8, -.2, .8)
place(fx, cut(A['knock'], 0, .6), T['bump'] - .02, 4, 0, .45)                       # бах в яме
place(fx, cut(A['knock'], 0, .6), T['bump'] + .25, -2, 0, .5)
place(fx, A['wow'], T['bump'] + .1, -4, 0, .55)                                     # «оой» замедленно
place(fx, A['wh3'], T['bump'] + .2, -2, -.2, .45); place(fx, A['wh1'], T['bump'] + .9, -6, .2, .5)
place(fx, cut(A['knock'], 0, .5), T['land'], -2, .1, .9)                            # плюх на сиденье
# --- «дай пять» и смех
place(fx, A['wh2'], T['five'] - .35, -6, 0, .7); place(fx, A['slap'], T['five'] - .02, 2, 0, .6)
place(fx, A['wow'], T['laugh'] + .05, -8, -.2, 1.15)
# --- шаги: ходьба по салону, бег к двери, бег к школе
x = A['run1']; hop = 480; r = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
on = [i for i in range(1, len(r)) if r[i] > db(-48) and r[i - 1] <= db(-48)]
steps = [cut(x, max(0, o * hop / SR - .01), o * hop / SR + .22) for o in on]; steps = [s / (np.max(np.abs(s)) + 1e-9) * .5 for s in steps if len(s) > 1000]
k = 0
for a, b, rate_, g in [(1.75, 5.4, 1.9, -12), (6.7, 8.0, 1.9, -12), (T['run'] + .1, T['hop'], 3.3, -7), (T['hopLand'] + .3, T['inside'], 3.5, -6)]:
    t = a
    while t < b: place(fx, steps[k % len(steps)], t, g + rng.uniform(-2, 1), (-.2 if k % 2 else .2), rng.uniform(.95, 1.08)); t += 1 / rate_; k += 1
place(fx, A['wh2'], T['hop'] - .05, -6, 0); place(fx, cut(A['knock'], 0, .4), T['hopLand'], -6, 0, 1.1)
# --- школа: звонок, дверь, выглядывает
place(fx, bell(), T['bell'], -3, .3); place(fx, bell(.9), T['bell'] + 1.75, -9, .3)
place(fx, cut(A['knock'], 0, .6), T['schoolDoor'] + .55, 0, -.1, .8)
place(fx, A['squeak'][:int(.6 * SR)], T['peek'] - .05, -8, 0, 1.2)
place(fx, A['wh1'], T['thumb'] - .1, -6, 0, .9); place(fx, A['wow'], T['thumb'] + .2, -10, .2, 1.05)
# --- музыка: бодрая поездка, «под водой» в полёте, затих при торможении, финал
mr = A['m_run']; m1 = loop(mr, 19.6) * env(19.6, [(0, -16), (1, -10), (7.9, -10), (8.1, -16), (10.3, -16), (10.5, -10), (17.9, -10), (18.4, -20), (19.6, -60)])
m1[int(8.0 * SR):int(10.4 * SR)] = lowpass(m1[int(8.0 * SR):int(10.4 * SR)], 800); place(mus, m1, 0, 0)
m2 = loop(mr, 5.3) * env(5.3, [(0, -60), (.2, -10), (4.6, -10), (5.3, -60)]); place(mus, m2, 19.6, 0)
nb = A['m_newbeg']; m3 = nb[int(2.0 * SR):]; m3 = m3[:int(5.6 * SR)] if len(m3) > 5.6 * SR else m3; L = len(m3) / SR
m3 = m3 * env(L, [(0, -8), (.3, -2), (L - 1.2, -2), (L, -60)]); place(mus, m3, 24.6, 0)
def wav(name, x):
    p = os.path.join(D, name); y = np.clip(x, -1, 1).T.astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', p], input=y.tobytes()); return p
mix = amb + fx + mus; pk = np.max(np.abs(mix)); mix = np.tanh(mix / max(pk, 1e-9) * 1.6) / np.tanh(1.6) * .9
tmp = wav('_pre.wav', mix)
st = subprocess.run(['ffmpeg', '-v', 'info', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(st[st.rfind('{'):st.rfind('}') + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', os.path.join(D, 'микс_часть2.wav')]); os.remove(tmp)
print('ok', j['input_i'])
