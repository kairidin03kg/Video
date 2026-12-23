import json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin'); sr = 24000
L = json.load(open('story.json')); out, t, beats, words = [np.zeros(int(.15*sr))], .15, [], []
for li, (text, gap) in enumerate(L):
    x, _ = k.create(text, voice='ff_siwis', speed=.88, lang='fr-fr')
    e = np.abs(x) > .012; i, j = np.argmax(e), len(x) - np.argmax(e[::-1]); x = x[max(0, i-int(.03*sr)):min(len(x), j+int(.07*sr))].copy()
    d = len(x)/sr; beats.append([round(t,3), round(t+d,3)])
    # word times: by syllable-ish weight (vowel groups), punctuation adds pause weight
    ws = text.split(); wt = [max(1, len(re.findall(r'[aeiouyàâéèêëîïôûùœ]+', w.lower()))) + (0.8 if re.search(r'[,.:;!?…]$', w) else 0) for w in ws]
    tot = sum(wt); c = t
    for w, q in zip(ws, wt): dur = d*q/tot; words.append([w, round(c,2), round(c+dur,2), li]); c += dur
    out += [x, np.zeros(int(gap*sr))]; t += d + gap
o = np.concatenate(out); sf.write('voice.wav', o/np.abs(o).max()*.9, sr)
open('vo.js','w').write('export const WORDS='+json.dumps(words, ensure_ascii=False)+';\nexport const BEATS='+json.dumps(beats)+';\n')
print(round(t,2)); [print(i, b) for i, b in enumerate(beats)]
