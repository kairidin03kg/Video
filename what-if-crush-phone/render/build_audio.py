"""TTS (piper, one voice per character) + synthesized score + SFX -> out/mix.wav + out/timeline.json"""
import json, os, sys, wave, io, hashlib
import numpy as np
from piper import PiperVoice, SynthesisConfig

SR = 44100
FPS = 30
VD = '/tmp/claude-0/s/296260451033/scratchpad/voices/'
VOICES = {
    'nar': ('en_US-ryan-high', 1.13, 0.667, 0.8),
    'you': ('en_US-bryce-medium', 1.0, 0.6, 0.8),
    'maya': ('en_US-amy-medium', 1.0, 0.6, 0.8),
    'theo': ('en_US-joe-medium', 0.98, 0.6, 0.8),
    'dad': ('en_US-norman-medium', 1.02, 0.6, 0.8),
    'repair': ('en_GB-alan-medium', 1.0, 0.6, 0.8),
}
os.makedirs('out/vo', exist_ok=True)
beats = json.load(open('beats.json'))
loaded = {}

def tts(who, text):
    name, ls, ns, nw = VOICES[who]
    key = hashlib.md5(f'{name}|{ls}|{text}'.encode()).hexdigest()[:16]
    path = f'out/vo/{key}.wav'
    if not os.path.exists(path):
        if name not in loaded:
            loaded[name] = PiperVoice.load(VD + name + '.onnx')
        clean = text.replace('...', ', ').replace('…', ', ').replace('"', '')
        with wave.open(path, 'wb') as w:
            loaded[name].synthesize_wav(clean, w, syn_config=SynthesisConfig(length_scale=ls, noise_scale=ns, noise_w_scale=nw, sentence_silence=0.28))
    with wave.open(path) as w:
        sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    # trim silence
    nz = np.where(np.abs(a) > 0.01)[0]
    if len(nz): a = a[max(0, nz[0] - 200): nz[-1] + 800]
    # resample to SR
    n = int(len(a) * SR / sr)
    a = np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a)
    return a / (np.max(np.abs(a)) + 1e-9) * 0.82

# ---------------- timeline ----------------
t = 0.6
segs = []
prev_sec = None
for i, b in enumerate(beats):
    a = tts(b['who'], b['text'])
    gap = 0.0
    if prev_sec is not None and b['sec'] != prev_sec: gap = 0.55
    if b.get('title'): gap += 0.2
    t += gap
    dur_v = len(a) / SR
    lead = 0.12
    hold = 0.62 if b['who'] == 'nar' else 0.5
    if b.get('pop') or b.get('title') or b.get('bigT'): hold += 0.35
    if b.get('sfx') == 'boom': hold += 0.25
    dur = max(1.7, lead + dur_v + hold)
    if b.get('title'): dur = max(dur, 3.6)
    env = []
    hop = SR // FPS
    for f in range(int(dur_v * FPS) + 1):
        seg = a[f * hop:(f + 1) * hop]
        env.append(round(float(np.sqrt(np.mean(seg ** 2))) * 4 if len(seg) else 0, 3))
    segs.append(dict(i=i, start=round(t, 3), dur=round(dur, 3), vstart=round(t + lead, 3), vdur=round(dur_v, 3), env=env, audio=a))
    t += dur
    prev_sec = b['sec']
TOTAL = t + 4.5  # end card tail
print('total', TOTAL / 60, 'min', file=sys.stderr)

N = int(TOTAL * SR) + SR
voice = np.zeros(N, np.float32)
for s in segs:
    st = int(s['vstart'] * SR); voice[st:st + len(s['audio'])] += s['audio']

# ---------------- helpers ----------------
rng = np.random.default_rng(7)
def tt(d): return np.arange(int(d * SR)) / SR
def adsr(n, a=0.01, r=0.3):
    e = np.ones(n); ai = max(1, int(a * SR)); ri = min(n, max(1, int(r * SR)))
    e[:ai] = np.linspace(0, 1, ai); e[-ri:] *= np.linspace(1, 0, ri) ** 2; return e
def shaped_noise(d, lo, hi, tilt=0.0):
    n = int(d * SR); X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    m = ((f > lo) & (f < hi)).astype(float) * (1 / (1 + f / 1000)) ** tilt
    y = np.fft.irfft(X * m, n); return y / (np.max(np.abs(y)) + 1e-9)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def tone(f, d, harm=(1, .5, .25), decay=3.0, a=0.005):
    x = tt(d); y = sum(h * np.sin(2 * np.pi * f * (k + 1) * x) / (k + 1) ** 0.3 for k, h in enumerate(harm))
    return y * np.exp(-decay * x) * adsr(len(x), a, min(0.2, d / 3))
def pad(fs, d, bright=0.3):
    x = tt(d); y = np.zeros(len(x))
    for f in fs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            y += np.sin(2 * np.pi * ff * x) + bright * np.sin(4 * np.pi * ff * x) * 0.5
    y /= len(fs) * 3; atk = min(1.2, d / 3)
    return y * adsr(len(x), atk, atk)

# ---------------- SFX ----------------
def sfx(name):
    if name == 'pop':
        x = tt(0.18); f = 500 + 900 * x / 0.18; return 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-18 * x)
    if name == 'boom':
        x = tt(1.6); f = 90 * np.exp(-1.5 * x) + 35
        return 0.9 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-2.2 * x) + 0.25 * shaped_noise(1.6, 20, 400) * np.exp(-4 * x)
    if name == 'whoosh':
        d = 1.2; n = shaped_noise(d, 300, 6000, 0.5); x = tt(d); return 0.5 * n * np.sin(np.pi * x / d) ** 2
    if name == 'crack':
        d = 0.5; x = tt(d); y = shaped_noise(d, 1000, 12000) * np.exp(-14 * x) * 0.8
        for k in range(6): p = int((0.02 + 0.05 * k) * SR); y[p:p + 300] += rng.standard_normal(300) * 0.6 * np.exp(-np.arange(300) / 60)
        return y
    if name == 'buzz':
        x = tt(1.0); return 0.4 * np.sign(np.sin(2 * np.pi * 150 * x)) * (np.sin(2 * np.pi * 3 * x) > 0) * 0.5
    if name == 'type':
        y = np.zeros(int(1.6 * SR))
        for k in range(14):
            p = int((k * 0.1 + rng.random() * 0.04) * SR); c = shaped_noise(0.02, 2000, 9000) * np.exp(-np.arange(int(0.02 * SR)) / 150)
            y[p:p + len(c)] += c * 0.25
        return y
    if name in ('ding',):
        return 0.4 * (tone(hz(88), 1.2, (1, .3), 3) + tone(hz(95), 1.2, (1, .2), 3) * 0.6)
    if name == 'ting':
        return 0.3 * tone(hz(100), 0.8, (1,), 5)
    if name == 'record':
        x = tt(0.6); f = 900 * np.exp(-4 * x) + 80; return 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(len(x), 0.01, 0.2) + 0.2 * shaped_noise(0.6, 500, 3000) * np.exp(-5 * x)
    if name == 'flutter':
        x = tt(1.0); return 0.25 * shaped_noise(1.0, 100, 1500) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * x))
    if name == 'thud':
        x = tt(0.5); return 0.8 * np.sin(2 * np.pi * (60 + 60 * np.exp(-20 * x)) * x) * np.exp(-9 * x)
    if name == 'click':
        return 0.5 * shaped_noise(0.03, 1500, 8000) * np.exp(-np.arange(int(0.03 * SR)) / 200)
    if name == 'knock':
        y = np.zeros(int(0.9 * SR)); k = sfx('thud')[:int(0.15 * SR)] * 0.8
        for p in (0, 0.22, 0.44): y[int(p * SR):int(p * SR) + len(k)] += k
        return y
    if name == 'ring':
        x = tt(1.8); r = (np.sin(2 * np.pi * 440 * x) + np.sin(2 * np.pi * 480 * x)) * 0.2
        return r * ((x % 0.9) < 0.6)
    if name == 'cheer':
        d = 2.0; x = tt(d); return 0.35 * shaped_noise(d, 300, 5000) * np.sin(np.pi * x / d)
    if name == 'laugh':
        d = 1.6; x = tt(d); return 0.12 * shaped_noise(d, 300, 3000) * np.abs(np.sin(2 * np.pi * 4.5 * x)) * np.sin(np.pi * x / d)
    if name == 'ooh':
        x = tt(1.4); return 0.15 * sum(np.sin(2 * np.pi * f * x) for f in (220, 277, 330)) * np.sin(np.pi * x / 1.4) * (1 + 0.1 * np.sin(2 * np.pi * 5 * x))
    if name in ('guitar', 'guitarbad'):
        y = np.zeros(int(2.4 * SR)); ch = [52, 59, 64, 67, 71, 76]
        for k, m in enumerate(ch):
            f = hz(m) * (2 ** ((rng.random() - .5) * (0.9 if name == 'guitarbad' else 0.05) / 12)); p = int(k * 0.03 * SR)
            s = tone(f, 2.0, (1, .6, .3, .15), 2.5); y[p:p + len(s)] += s * 0.12
        return y
    if name == 'rimshot':
        y = np.zeros(int(1.2 * SR))
        for k, p in enumerate((0, 0.18, 0.36)):
            c = shaped_noise(0.25 if k < 2 else 0.8, 800 if k < 2 else 4000, 9000) * np.exp(-np.arange(int((0.25 if k < 2 else 0.8) * SR)) / (2000 if k < 2 else 9000))
            y[int(p * SR):int(p * SR) + len(c)] += c * 0.3
        return y
    if name == 'drop':
        x = tt(0.9); f = 600 * np.exp(-2.5 * x) + 90; return 0.35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(len(x), 0.01, 0.4)
    return np.zeros(10)

fxtrack = np.zeros(N, np.float32)
amb = np.zeros(N, np.float32)
rain = shaped_noise(8.0, 400, 9000, 0.7) * 0.10
for s in segs:
    b = beats[s['i']]
    if b.get('sfx'):
        y = sfx(b['sfx']); st = int((s['start'] + 0.05) * SR); fxtrack[st:st + len(y)] += y[:N - st]
    if b.get('scr') and b['scr'].get('k') == 'boot':
        y = sfx('pop'); st = int((s['start'] + 0.3) * SR); fxtrack[st:st + len(y)] += y * 0.7
    if b.get('fx') in ('rain', 'rainwin'):
        st = int(s['start'] * SR); n = int(s['dur'] * SR)
        reps = np.tile(rain, n // len(rain) + 2)[:n] * (0.5 if b['fx'] == 'rainwin' else 1)
        amb[st:st + n] += reps
    if b.get('title'):
        y = sfx('boom') * 0.7; st = int((s['start'] + 0.1) * SR); fxtrack[st:st + len(y)] += y

# ---------------- MUSIC ----------------
PROG = {
    'mystery': (72, [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], 'bells'),
    'title': (90, [[57, 60, 64]], 'hit'),
    'light': (96, [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]], 'arp'),
    'happy': (108, [[48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60]], 'arpbeat'),
    'tension': (84, [[50, 53, 57], [50, 53, 58], [50, 53, 57], [49, 53, 56]], 'pulse'),
    'sad': (66, [[57, 60, 64], [53, 57, 60], [48, 52, 55], [52, 55, 59]], 'piano'),
    'run': (132, [[52, 55, 59], [48, 52, 55], [50, 54, 57], [47, 50, 54]], 'drive'),
    'truth': (60, [[57, 60, 64], [53, 57, 60]], 'piano'),
    'hope': (80, [[53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64]], 'arp'),
    'love': (88, [[48, 52, 55, 59], [57, 60, 64], [53, 57, 60, 64], [55, 59, 62]], 'bellarp'),
}
def render_mood(mood, d):
    bpm, chords, style = PROG[mood]; beat = 60 / bpm; bar = beat * 4
    y = np.zeros(int(d * SR) + SR * 3)
    nb = int(d / bar) + 1
    for bi in range(nb):
        ch = chords[bi % len(chords)]; t0 = bi * bar; p0 = int(t0 * SR)
        pd = pad([hz(m - 12) for m in ch] + [hz(ch[0] - 24)], bar + 0.6, 0.2) * 0.35
        y[p0:p0 + len(pd)] += pd[:len(y) - p0]
        if style in ('arp', 'arpbeat', 'bellarp', 'bells'):
            step = beat / 2 if style != 'bells' else beat
            seq = ch + [ch[0] + 12] if style != 'bells' else [ch[2] + 12, ch[0] + 12, ch[1] + 12, ch[2] + 24]
            for k in range(int(bar / step)):
                m = seq[k % len(seq)] + (12 if style in ('bellarp', 'bells') else 0)
                s = tone(hz(m), 0.9, (1, .2) if 'bell' in style else (1, .5, .2), 4) * (0.14 if 'bell' in style else 0.12)
                p = p0 + int(k * step * SR); y[p:p + len(s)] += s[:len(y) - p]
        if style == 'arpbeat':
            for k in range(4):
                p = p0 + int(k * beat * SR); kk = np.sin(2 * np.pi * (50 + 80 * np.exp(-30 * tt(0.25))) * tt(0.25)) * np.exp(-12 * tt(0.25)) * 0.35
                y[p:p + len(kk)] += kk[:len(y) - p]
                if k % 2 == 1:
                    sn = shaped_noise(0.15, 1500, 8000) * np.exp(-25 * tt(0.15)) * 0.12; y[p:p + len(sn)] += sn[:len(y) - p]
        if style == 'pulse':
            for k in range(8):
                p = p0 + int(k * beat / 2 * SR); s = tone(hz(ch[0] - 12), 0.25, (1, .6, .4), 10) * 0.18
                y[p:p + len(s)] += s[:len(y) - p]
            tk = shaped_noise(0.03, 3000, 9000) * 0.06
            for k in range(4): p = p0 + int(k * beat * SR); y[p:p + len(tk)] += tk[:len(y) - p]
        if style == 'piano':
            for k, m in enumerate([ch[0], ch[2], ch[1] + 12, ch[2]]):
                s = tone(hz(m + 12), 2.5, (1, .4, .15), 1.6) * 0.16; p = p0 + int(k * beat * SR); y[p:p + len(s)] += s[:len(y) - p]
        if style == 'drive':
            for k in range(8):
                p = p0 + int(k * beat / 2 * SR); s = tone(hz(ch[0] - 12), 0.2, (1, .7, .5, .3), 8) * 0.22; y[p:p + len(s)] += s[:len(y) - p]
            for k in range(4):
                p = p0 + int(k * beat * SR); kk = np.sin(2 * np.pi * (50 + 90 * np.exp(-30 * tt(0.25))) * tt(0.25)) * np.exp(-10 * tt(0.25)) * 0.45
                y[p:p + len(kk)] += kk[:len(y) - p]
                hh = shaped_noise(0.05, 6000, 14000) * np.exp(-60 * tt(0.05)) * 0.08; p2 = p + int(beat / 2 * SR); y[p2:p2 + len(hh)] += hh[:len(y) - p2]
        if style == 'hit' and bi == 0:
            s = pad([hz(m) for m in ch], 3.0, 0.6) * 0.4; y[:len(s)] += s
    return y

music = np.zeros(N, np.float32)
# group consecutive beats by mood
runs = []
for s in segs:
    m = beats[s['i']].get('music') or 'light'
    if runs and runs[-1][0] == m: runs[-1][2] = s['start'] + s['dur']
    else: runs.append([m, s['start'], s['start'] + s['dur']])
runs[-1][2] = TOTAL
for m, a, b in runs:
    if m == 'stop': continue
    d = b - a + 1.5; y = render_mood(m, d)[:int(d * SR)]
    fi = int(0.8 * SR); fo = int(1.5 * SR); e = np.ones(len(y)); e[:fi] = np.linspace(0, 1, fi); e[-fo:] = np.linspace(1, 0, fo)
    st = int(max(0, a - 0.3) * SR); y = (y * e)[:N - st]; music[st:st + len(y)] += y
# sidechain duck under voice
env = np.abs(voice); k = int(0.25 * SR)
sm = np.convolve(env, np.ones(k) / k, mode='same')
duck = 1 - 0.55 * np.clip(sm * 12, 0, 1)
mix = voice * 1.0 + music * 0.42 * duck + fxtrack * 0.8 + amb * duck
mix = np.tanh(mix * 1.1) * 0.92
os.makedirs('out', exist_ok=True)
with wave.open('out/mix.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
for s in segs: del s['audio']
json.dump(dict(total=TOTAL, fps=FPS, segs=segs), open('out/timeline.json', 'w'))
print('done', len(segs))
