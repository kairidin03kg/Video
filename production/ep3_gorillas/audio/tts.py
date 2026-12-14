import re, json, numpy as np, soundfile as sf, sys
from huggingface_hub import hf_hub_download
from kokoro_onnx import Kokoro
k = Kokoro(hf_hub_download('fastrtc/kokoro-onnx','kokoro-v1.0.onnx'), hf_hub_download('fastrtc/kokoro-onnx','voices-v1.0.bin'))
VOICE = sys.argv[1] if len(sys.argv) > 1 else 'am_michael'
txt = open('/home/user/Video/production/ep3_gorillas/VOICEOVER.txt').read().strip()
paras = [p.strip() for p in txt.split('\n\n') if p.strip()]
SR = 24000; out = []; lines = []; t = 0.0
for pi, p in enumerate(paras):
    sents = re.split(r'(?<=[.!?])\s+(?=[A-Z"“])', p)
    for si, s in enumerate(sents):
        a, sr = k.create(s, voice=VOICE, speed=0.96, lang='en-us')
        # обрезаем тишину по краям
        nz = np.where(np.abs(a) > 0.01)[0]
        if len(nz): a = a[max(0, nz[0]-240): nz[-1]+480]
        lines.append(dict(start=round(t,3), end=round(t+len(a)/SR,3), text=s, para=pi))
        out.append(a); t += len(a)/SR
        gap = 0.72 if si == len(sents)-1 else (0.42 if s.endswith(('?','...')) else 0.24)
        if pi == 0 and si == 0: gap = 0.7
        out.append(np.zeros(int(gap*SR), dtype=np.float32)); t += gap
    print(pi, round(t,1), flush=True)
sf.write('/tmp/claude-0/s/274430776234/scratchpad/ep3/vo_raw.wav', np.concatenate(out), SR)
json.dump(lines, open('/home/user/Video/production/ep3_gorillas/audio/lines.json','w'), indent=0)
print('DONE', t)
