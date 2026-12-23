"""story.json -> voice.wav + beats.json. Free local voice (Kokoro). Needs: pip install kokoro-onnx soundfile
Model files (free, ~340 MB, put them in this folder): kokoro-v1.0.onnx and voices-v1.0.bin
from https://github.com/thewh1teagle/kokoro-onnx/releases
usage: python make_voice.py [voice=af_heart] [speed=1.12] [model_folder=.]"""
import sys, json, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
here = os.path.dirname(os.path.abspath(__file__)); a = sys.argv[1:] + [None] * 3
voice, speed, models = a[0] or 'af_heart', float(a[1] or 1.12), a[2] or here
k = Kokoro(os.path.join(models, 'kokoro-v1.0.onnx'), os.path.join(models, 'voices-v1.0.bin')); sr = 24000
out, t, beats = [np.zeros(int(.04 * sr))], .04, []
for text, gap in json.load(open(os.path.join(here, 'story.json'), encoding='utf8')):
    x, _ = k.create(text, voice=voice, speed=speed, lang='en-us')
    e = np.abs(x) > .012; i, j = np.argmax(e), len(x) - np.argmax(e[::-1])          # trim silence around the line
    x = x[max(0, i - int(.03 * sr)):min(len(x), j + int(.07 * sr))].copy(); n = int(.012 * sr)
    x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    beats.append(dict(text=text, s=round(t, 3), e=round(t + len(x) / sr, 3))); out += [x, np.zeros(int(gap * sr))]; t += len(x) / sr + gap
o = np.concatenate(out); sf.write(os.path.join(here, 'voice.wav'), o / np.abs(o).max() * .9, sr)
json.dump(beats, open(os.path.join(here, 'beats.json'), 'w'), indent=1); print('voice.wav', round(t, 2), 's')
