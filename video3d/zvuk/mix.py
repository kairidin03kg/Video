# Сведение звука по событиям анимации (только настоящие записи из zvuk/raw, см. источники.md).
# Запуск: python3 -I zvuk/mix.py  → zvuk/атмосфера.wav, эффекты.wav, музыка.wav, микс.wav (48 кГц, стерео, −14 LUFS)
import json, subprocess, numpy as np, os
SR = 48000; DUR = 30.0; N = int(SR * DUR)
D = os.path.dirname(os.path.abspath(__file__)); RAW = os.path.join(D, 'raw')
E = json.load(open(os.path.join(D, 'events.json'))); EV = E['EV']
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
speed = lambda t: next((s['sp'] for s in E['strikes'] if abs(s['t'] - t) < 1e-6), 1)

# --- атмосфера: птицы весь ролик, разбрызгиватель у лужи, дети вдали в конце
b1 = loop(A['birds1'], DUR); place(amb, b1 * env(DUR, [(0, -20), (24, -20), (30, -16)]), 0, 0, -.3)
b2 = loop(A['birds2'], DUR); place(amb, b2 * env(DUR, [(0, -30), (30, -30)]), 0, 0, .4)
sp = loop(A['spray'], 7.5) * env(7.5, [(0, -60), (1.2, -30), (2.6, -22), (4.3, -22), (5.8, -34), (7.5, -60)]); place(amb, sp, 3.4, 0, .25)
kp = loop(A['kidsplay'], 13.5) * env(13.5, [(0, -60), (1, -34), (6, -32), (13.5, -26)]); place(amb, kp, 16.5, 0, -.2)

# --- шаги: одиночные удары из записи бега, по моментам касания стоп
x = A['run1']; hop = 480; r = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)])
on = [i for i in range(1, len(r)) if r[i] > db(-48) and r[i - 1] <= db(-48)]
steps = [cut(x, max(0, o * hop / SR - .01), o * hop / SR + .22) for o in on]
steps = [s / (np.max(np.abs(s)) + 1e-9) * .5 for s in steps if len(s) > 1000]
prev = -1
for k, s in enumerate(E['strikes']):
    t = s['t']
    if t - prev < .05: continue
    prev = t; spd = min(1, max(.35, s['sp'])); g = -6 if t < 12.5 else -4
    if 17.48 < t < 19.48: g = -2           # рывок в замедлении — шаги крупно
    place(fx, steps[k % len(steps)], t, g + rng.uniform(-2, 1), (-.25 if s['f'] == 'L' else .25), spd * rng.uniform(.94, 1.06))

# --- брызги в первой луже (замедление → ниже), прыжок, приземление, скольжение
place(fx, cut(A['splash1'], .3, 1.9, fo=.4), EV['splash'] - .03, -2, 0, .55)
place(fx, cut(A['splash2'], 0, 1.38, fo=.3), EV['splash'] - .02, -6, .1, .5)
place(fx, A['wh3'], EV['takeoff'] - .05, -4, -.2, .45)                       # мах ногой при толчке (замедленно)
place(fx, A['wh1'], 6.0, -8, 0, .7)                                          # вход в замедление
place(fx, cut(A['splash2'], 0, 1.38, fo=.3), EV['land'] + .02, -6, .2, .9)    # приземление на мокрый край
place(fx, A['squeak'][:int(.8 * SR)], EV['land'] + .12, -6, .2, 1.15)       # подошва скользит
place(fx, cut(A['knock'], 0, .4), EV['land'] + .35, -10, .2, .8)

# --- автобус
idl = loop(A['idle'], 12.8) * env(12.8, [(0, -26), (8, -20), (11.5, -12), (12.6, -14), (12.8, -60)]); place(fx, idl, 0, 6, .5)
met = A['metro']
place(fx, cut(met, 3.6, 5.4, .02, .3), EV['doorsClose1'] - .25, -2, .45)    # шипение дверей
place(fx, cut(A['knock'], 0, .6), EV['doorsClose1'] + .33, -2, .4, .7)       # створки сошлись
place(fx, A['slap'], EV['slap'] - .03, 2, .3, .62)                           # хлоп ладонью (в замедлении)
place(fx, cut(A['knock'], 0, .6), EV['slap'] - .02, -4, .3, .55)
veh = A['vehicle']
place(fx, cut(veh, 4.2, 9.1, .2, 1.0), EV['busLeave'] - .1, 0, .6)           # уезжает
place(fx, cut(met, 8.7, 10.6, .05, .4), EV['busBrake'], -6, .7)              # тормоз впереди
idl2 = loop(A['idle'], 8.2) * env(8.2, [(0, -60), (.5, -24), (7.7, -18), (8.2, -60)]); place(fx, idl2, EV['busBrake'] + .1, 6, .6)
place(fx, cut(met, 11.8, 13.4, .02, .3), EV['doorsOpen'] - .1, -4, .6)        # двери открылись
place(fx, A['wow'], EV['doorsOpen'] + .55, -6, .5)                           # дети: «вау»
place(fx, cut(met, 3.6, 5.4, .02, .3), EV['doorsClose2'] - .2, -4, .2)
place(fx, cut(A['knock'], 0, .6), EV['doorsClose2'] + .32, -6, .2, .7)
place(fx, cut(veh, 2.8, 9.1, .3, 1.5), EV['busGo'] - .3, 0, .3)                # поехали

# --- дыхание и вздох, акценты на титрах
place(fx, A['pant'], EV['knees0'] + .05, -6, 0)
place(fx, A['pant'], EV['knees0'] + 3.4, -12, 0, .97)
place(fx, A['sigh'], EV['sigh0'] + .15, -2, 0, .92)
place(fx, A['wh2'], 1.0, -6, -.4); place(fx, A['wh1'], 17.42, -6, 0, .6); place(fx, A['wh2'], 26.25, -4, 0, .8); place(fx, A['wow'], 26.4, -10, -.3, 1.05)

# --- музыка: погоня → тишина (автобус уехал) → погоня снова → радостный финал
mr = A['m_run']; mrl = loop(mr, 12.75)
m1 = mrl * env(12.75, [(0, -14), (.4, -9), (5.9, -9), (6.1, -15), (8.0, -15), (8.2, -9), (12.45, -9), (12.75, -60)])
m1[int(6.05 * SR):int(8.1 * SR)] = lowpass(m1[int(6.05 * SR):int(8.1 * SR)], 900)    # в замедлении музыка «под водой»
place(mus, m1, 0, 0)
m2 = loop(mr, 6.9) * env(6.9, [(0, -60), (.15, -9), (1.1, -13), (3.0, -13), (3.2, -9), (6.5, -9), (6.9, -60)]); place(mus, m2, 16.35, 0)
nb = A['m_newbeg']; m3 = nb[int(2.0 * SR):]; m3 = m3 * env(len(m3) / SR, [(0, -6), (.3, 0), (6.3, 0), (len(m3) / SR, -60)]); place(mus, m3, 23.0, 2)

def wav(name, x):
    p = os.path.join(D, name); y = np.clip(x, -1, 1).T.astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', p], input=y.tobytes()); return p
wav('атмосфера.wav', amb); wav('эффекты.wav', fx); wav('музыка.wav', mus)
mix = amb + fx + mus; pk = np.max(np.abs(mix)); mix = np.tanh(mix / max(pk, 1e-9) * 1.6) / np.tanh(1.6) * .9
tmp = wav('_pre.wav', mix)
st = subprocess.run(['ffmpeg', '-v', 'info', '-i', tmp, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(st[st.rfind('{'):st.rfind('}') + 1])
af = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ar', str(SR), '-c:a', 'pcm_s16le', os.path.join(D, 'микс.wav')]); os.remove(tmp)
print('ok', j['input_i'])
