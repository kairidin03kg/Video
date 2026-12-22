# Ombre: сведение — голос + синтезированная музыка по настроению сцен + шумовые эффекты.
import numpy as np, subprocess, json, sys, os
SR = 44100; DUR = 601.0; N = int(SR * DUR)
RAW = '/home/user/Video/video3d/zvuk/raw'; S2 = sys.argv[1] if len(sys.argv) > 1 else RAW
OUT = sys.argv[2] if len(sys.argv) > 2 else 'mix_ombre.wav'
rng = np.random.default_rng(7)

def load(path):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.float32).astype(np.float64)
def norm(x, peak=.9): m = np.max(np.abs(x)) + 1e-9; return x / m * peak
def env_ad(n, a=.005, d=.3):
    t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

voice = load('/home/user/Video/ombre/voix.mp3'); assert len(voice) > SR * 590, 'voice missing'; voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
mus = np.zeros(N); sfx = np.zeros(N); amb = np.zeros(N)

def put(buf, x, t, g=1.0, fade=0.0):
    i = int(t * SR); x = x.copy()
    if fade > 0: f = int(fade * SR); f = min(f, len(x) // 2); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
    L = len(buf); j = min(L, i + len(x))
    if i >= L or j <= 0: return
    buf[max(0, i):j] += g * x[max(0, -i):j - i]
def loop(x, dur):
    n = int(dur * SR); r = np.tile(x, n // len(x) + 1)[:n]; return r
def bed(buf, x, t0, t1, g, fade=1.5): put(buf, loop(x, t1 - t0), t0, g, fade)

# ---------- музыка (синтез)
def note_f(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(f, d=.6, bright=.5):
    n = int(d * SR); t = np.arange(n) / SR
    x = sum((bright ** (k - 1)) * np.sin(2 * np.pi * f * k * t) / k for k in range(1, 6)); return x * env_ad(n, .003, d / 3.5)
def bell(f, d=1.2):
    n = int(d * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 9); return x * env_ad(n, .002, d / 3)
def pad(fs, d):
    n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f in fs:
        for det in (-.004, .004): x += np.sin(2 * np.pi * f * (1 + det) * t + rng.uniform(0, 6)) + .3 * np.sin(2 * np.pi * 2 * f * (1 + det) * t)
    a = int(min(.8, d / 3) * SR); e = np.ones(n); e[:a] = np.linspace(0, 1, a); e[-a:] = np.linspace(1, 0, a); return x * e / len(fs) / 2
def bass(f, d): n = int(d * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)) * env_ad(n, .01, d * .8)
def shaker(d=.08): n = int(d * SR); return rng.normal(0, 1, n) * env_ad(n, .002, .02) * .25
def tick(d=.05): n = int(d * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * 2400 * t) * env_ad(n, .001, .008)

CH = {'C': [60, 64, 67], 'G': [55, 59, 62], 'Am': [57, 60, 64], 'F': [53, 57, 60], 'Dm': [50, 53, 57], 'Em': [52, 55, 59], 'E': [52, 56, 59], 'Bb': [58, 62, 65]}
MOODS = {
  'play':    dict(bpm=104, prog=['C', 'G', 'Am', 'F'], inst='pluck', g=.55, bass=True, shk=True, oct=12),
  'bounce':  dict(bpm=118, prog=['F', 'C', 'G', 'C'], inst='pluck', g=.55, bass=True, shk=True, oct=12),
  'myst':    dict(bpm=76, prog=['Am', 'F', 'Dm', 'E'], inst='bell', g=.45, bass=True, shk=False, oct=12),
  'night':   dict(bpm=66, prog=['Am', 'F', 'C', 'G'], inst='bell', g=.42, bass=False, shk=False, oct=24),
  'hope':    dict(bpm=72, prog=['F', 'G', 'Am', 'C'], inst='pluck', g=.45, bass=True, shk=False, oct=12),
  'tense':   dict(bpm=84, prog=['Dm', 'Dm', 'Bb', 'Am'], inst='pulse', g=.5, bass=True, shk=False, oct=0),
  'build':   dict(bpm=92, prog=['F', 'G', 'Am', 'C'], inst='pluck', g=.55, bass=True, shk=True, oct=12),
  'clock':   dict(bpm=60, prog=['Dm', 'Dm', 'Dm', 'Dm'], inst='tick', g=.45, bass=False, shk=False, oct=0),
  'emo':     dict(bpm=66, prog=['F', 'C', 'Dm', 'Bb'], inst='bell', g=.5, bass=True, shk=False, oct=12),
}
SECT = [(0, 3.0, 'myst'), (3.0, 31.6, 'play'), (31.6, 44, 'myst'), (44, 90.6, 'play'), (90.6, 144.4, 'bounce'), (144.4, 170.8, 'play'), (170.8, 202.9, 'night'),
        (202.9, 243.3, 'bounce'), (243.3, 281.7, 'play'), (281.7, 320.3, 'night'), (320.3, 352.0, 'hope'), (352.0, 398.5, 'tense'), (398.5, 437.3, 'build'),
        (437.3, 474.5, 'build'), (474.5, 482.6, 'clock'), (482.6, 517.5, 'emo'), (517.5, 567.1, 'night'), (567.1, 601, 'play')]
for (t0, t1, m) in SECT:
    M = MOODS[m]; beat = 60 / M['bpm']; bar = beat * 4; t = t0; k = 0
    sec = np.zeros(int((t1 - t0 + 3) * SR))
    while t < t1:
        c = CH[M['prog'][k % 4]]; tl = t - t0
        if M['inst'] != 'tick': put(sec, pad([note_f(n) for n in c], bar + .4) * .35, tl)
        if M['bass']: put(sec, bass(note_f(c[0] - 24), bar * .9) * .5, tl); put(sec, bass(note_f(c[0] - 24), beat * 1.5) * .3, tl + beat * 2)
        for s in range(8):
            ts = tl + s * beat / 2
            if M['inst'] == 'pluck': nn = c[[0, 1, 2, 1, 0, 2, 1, 2][s]] + M['oct'] + (12 if s == 5 else 0); put(sec, pluck(note_f(nn), .5) * .45, ts)
            elif M['inst'] == 'bell' and s % 2 == 0: nn = c[[0, 2, 1, 2][s // 2]] + M['oct']; put(sec, bell(note_f(nn), 1.4) * .3, ts)
            elif M['inst'] == 'pulse': put(sec, bass(note_f(c[0] - 12), beat * .45) * .35, ts)
            elif M['inst'] == 'tick' and s % 2 == 0: put(sec, tick() * .5, ts)
            if M['shk']: put(sec, shaker(), ts + beat / 4)
        if M['inst'] == 'tick': put(sec, pad([note_f(c[0] - 12), note_f(c[0])], bar + .4) * .25, tl)
        t += bar; k += 1
    sec = sec[:int((t1 - t0 + 1.2) * SR)]; f = int(1.2 * SR); sec[-f:] *= np.linspace(1, 0, f); fi = int(.6 * SR); sec[:fi] *= np.linspace(0, 1, fi)
    put(mus, norm(sec, 1) * M['g'], t0)

# ---------- эффекты
def F(name):
    p = f'{S2}/{name}.flac' if os.path.exists(f'{S2}/{name}.flac') else f'{RAW}/{name}.flac'; return norm(load(p))
def cut(x, a, b): return x[int(a * SR):int(b * SR)]
alarm, bark, applause, crickets, kick, wow, walla, glass, click, klaugh, magic, sparkle, door = [F(n) for n in ['alarm', 'bark', 'applause', 'crickets', 'kick', 'wow', 'schoolwalla', 'glass', 'click', 'kidslaugh', 'magic', 'sparkle', 'door']]
knock, birds, kidsplay, run, vehicle, wh1, wh2, wh3, spray, slap, sigh = [F(n) for n in ['knock', 'birds1', 'kidsplay', 'run1', 'vehicle', 'wh1', 'wh2', 'wh3', 'spray', 'slap', 'sigh']]
def pch(): x = cut(spray, 0, .7); return x * np.linspace(1, 0, len(x)) ** .5
def quack(): n = int(.22 * SR); t = np.arange(n) / SR; f = 520 - 300 * t; x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + rng.normal(0, .1, n); return x * env_ad(n, .01, .08)
def squeal(d=2.0): n = int(d * SR); t = np.arange(n) / SR; f = 2100 + 200 * np.sin(t * 13); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * np.sin(t * 40)) + rng.normal(0, .3, n); e = np.minimum(1, t / .3) * np.minimum(1, (d - t) / .4); return x * e * .4
def hit(): n = int(.5 * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * 60 * t) * np.exp(-t * 8) + rng.normal(0, .4, n) * np.exp(-t * 30))
WH = [wh1, wh2, wh3]
# будильник и утро
put(sfx, cut(alarm, 0, 4.6), 3.04, .55, .05); put(sfx, click, 7.6, .5); put(sfx, wh2, 10.6, .35); put(amb, birds, 0, .12, 1.5)
for i, tc in enumerate([0, .42, .84, 1.22, 1.6, 1.92]): put(sfx, cut(WH[i % 3], 0, .45), max(0, tc - .05), .45, .02)
put(sfx, hit(), 2.2, .35)  # удар на конце хука
# кухня
for tt in [19.0, 20.5, 22.0, 79.7, 80.9]: put(sfx, cut(slap, 0, .15), tt, .12)
put(sfx, sigh, 27.6, .0)
# чердак
put(sfx, door, 32.2, .35); put(sfx, click, 43.08, .7); put(sfx, magic, 43.15, .5); put(sfx, wh3, 44.1, .4); put(sfx, sparkle, 46.0, .3)
for tt in [53.4, 58.3, 66.9]: put(sfx, wh2, tt, .35)
put(sfx, click, 60.4, .4); put(sfx, click, 61.6, .4); put(sfx, sparkle, 82.6, .35)
# автобус
bed(amb, cut(vehicle, 2, 8), 90.6, 119.3, .18); bed(amb, birds, 90.6, 119.3, .1)
for tt in [95.6, 108.5, 110.96, 119.1]: put(sfx, pch(), tt, .55)
for tt in [109.9, 112.16]: put(sfx, cut(door, 0, .6), tt, .3)
put(sfx, wh1, 101.0, .25); put(sfx, cut(run, 0, 8), 108.4, .3, .2); put(sfx, wh3, 105.4, .35)
for tt in [113.8, 114.3, 114.8]: put(sfx, cut(knock, 0, .3), tt, .4)
bed(amb, cut(vehicle, 2, 10), 119.3, 144.4, .22); bed(amb, walla, 119.5, 144.4, .1)
put(sfx, wh2, 137.9, .3); put(sfx, cut(klaugh, 1, 3), 136, .12)
# класс
bed(amb, walla, 144.4, 170.8, .07)
for tt in [153.5, 154.4, 155.5]: put(sfx, sparkle, tt, .25)
put(sfx, wh1, 157.8, .35); put(sfx, cut(klaugh, 0, 3.5), 167.3, .35, .3)
# ночь, ночник
bed(amb, crickets, 170.8, 202.9, .14); put(sfx, glass, 174.25, .6); put(sfx, hit() * .5, 174.25, .5)
for tt in [186.7, 187.1, 187.5, 197.2, 197.75, 198.3]: put(sfx, cut(knock, 0, .35), tt, .45)
for tt in [190.7, 191.1, 191.5, 200.1, 200.9, 201.7]: put(sfx, cut(knock, 0, .35), tt, .55)
# вторник
bed(amb, birds, 202.9, 213.7, .14)
for tt in [204.1, 206.9, 209.3, 211.4, 213.3]: put(sfx, wh3, tt - .1, .3)
put(sfx, wh2, 221.6, .4)
bed(amb, crickets, 222.3, 234.4, .1)
for k, tt in enumerate([224.35, 226.35, 227.65, 228.95, 230.25, 231.55, 232.85]): put(sfx, WH[k % 3], tt - .15, .25)
bed(amb, cut(vehicle, 2, 6), 234.4, 243.2, .05); put(sfx, sparkle, 238.3, .3)
# стадион
bed(amb, kidsplay, 243.3, 281.7, .12); put(sfx, wh1, 253.7, .3); put(sfx, wh3, 261.0, .45); put(sfx, kick, 264.0, .7)
put(sfx, wh2, 264.1, .3); put(sfx, wh3, 266.7, .45); put(sfx, hit(), 267.6, .5); put(sfx, cut(slap, 0, .2), 267.6, .5); put(sfx, wow, 267.9, .4); put(sfx, cut(klaugh, 0, 3), 274.3, .25)
# четверг
bed(amb, crickets, 281.7, 320.3, .07)
for tt in [286.5, 291.6, 293.7]: put(sfx, sparkle, tt, .25)
# пятница, парк
bed(amb, birds, 320.3, 398.5, .12);
for tt in [352.2, 353.0, 353.5]: put(sfx, quack(), tt, .25)
for tt in [354.4, 355.0, 355.6, 356.3, 358.6, 360.2]: put(sfx, cut(bark, 0, .45), tt, .5)
put(sfx, wh1, 356.8, .3); [put(sfx, WH[k % 3], tt, .3) for k, tt in enumerate([349.1, 349.7, 350.3, 350.9])]; put(sfx, cut(run, 0, 6), 364.3, .35, .2); put(sfx, cut(run, 2, 8), 365.0, .3, .2)
for tt in [378.5, 379.1, 379.7]: put(sfx, cut(knock, 0, .35), tt, .2)
put(sfx, click, 382.74, .6); put(sfx, click, 383.4, .4)
bed(amb, crickets, 392, 601 - 34, .0)
bed(amb, crickets, 395.0, 437.3, .07)
put(amb, cut(vehicle, 0, 6), 414.0, .35, .5); put(sfx, squeal(2.2), 417.4, .35); put(sfx, pch(), 419.6, .6)
put(sfx, click, 420.1, .4); put(sfx, cut(door, 0, .8), 422.8, .35)
bed(amb, walla, 428.4, 437.3, .12)
for i in range(20): put(sfx, cut(click, 0, .1), 430.1 + i * .24, .2)
for k in range(10): tt = 440.4 + k * .79; put(sfx, WH[k % 3], tt - .1, .3)
put(sfx, click, 465.8, .5); put(sfx, magic, 465.85, .55); put(sfx, wh3, 470.7, .4)
bed(amb, crickets, 437.3, 482.6, .06)
put(sfx, sparkle, 482.6, .35); put(sfx, cut(bark, 0, .4), 489.0, .3); put(sfx, cut(wow, 0, 1.2), 486.0, .3)
for tt in [504.9, 505.4, 505.9]: put(sfx, cut(knock, 0, .35), tt, .4)
for tt in [506.9, 507.4, 507.9]: put(sfx, cut(knock, 0, .3), tt, .3)
put(sfx, applause, 509.7, .5, .4)
bed(amb, crickets, 482.6, 527.3, .1)
# ночь у Ноэ
bed(amb, crickets, 527.3, 567.1, .08); put(sfx, magic, 558.0, .3); bed(amb, birds, 556.6, 560.4, .14, .6)
for tt in [563.8, 564.3, 564.8]: put(sfx, cut(knock, 0, .35), tt, .45)
# автобус финал
bed(amb, cut(vehicle, 2, 10), 567.1, 584.9, .2); bed(amb, walla, 567.1, 584.9, .07); put(sfx, pch(), 581.94, .6); put(sfx, cut(door, 0, .6), 582.76, .3)
# сад
bed(amb, birds, 584.9, 601, .16)
for tt in [590.0, 591.6, 592.8]: put(sfx, cut(bark, 0, .4), tt, .18)

# ---------- сведение: музыка уходит под голос (сайдчейн по огибающей голоса)
def envf(x, win=.25):
    k = int(win * SR); c = np.cumsum(np.concatenate([[0], np.abs(x)])); y = (c[k:] - c[:-k]) / k; return np.pad(y, (k // 2, len(x) - len(y) - k // 2), mode='edge')
ve = envf(voice); ve = ve / (np.percentile(ve, 98) + 1e-9); duck = 1 - .6 * np.clip(ve * 2.5, 0, 1)
mix = voice * 1.0 + mus * .22 * duck + amb * .8 * (1 - .3 * np.clip(ve * 2, 0, 1)) + sfx * .6
if os.environ.get('STEMS'):
    for nm, x in [('v', voice), ('m', mus * .22 * duck), ('a', amb * .8 * (1 - .3 * np.clip(ve * 2, 0, 1))), ('s', sfx * .6)]:
        r = lambda a, b: np.sqrt(np.mean(x[int(a * SR):int(b * SR)] ** 2)) + 1e-12
        print(nm, ' '.join(f'{20*np.log10(r(a, a+20)):.0f}' for a in range(0, 600, 60)))
mix = mix / (np.max(np.abs(mix)) + 1e-9) * .95
import wave
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(OUT, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', OUT, len(mix) / SR)
