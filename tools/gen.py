import re, json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D='/tmp/claude-0/s/099095494752/scratchpad/tts/'
k=Kokoro(D+'kokoro-v1.0.onnx',D+'voices-v1.0.bin')
paras=[p.strip() for p in open('/home/user/Video/output/episode1/script_full.txt').read().split('\n\n') if p.strip()]
SR=24000
def sents(p):
    s=re.split(r'(?<=[.!?…])["”]?\s+(?=["“A-Z0-9])', p)
    # re-attach closing quotes lost by split
    out=[];
    q=re.sub(r'\b(Mr|Ms|Mrs|Dr|St)\.',r'\1§',p)
    parts=re.findall(r'.+?(?:[.!?]["”]?(?=\s|$)|$)', q)
    return [x.strip().replace('§','.') for x in parts if x.strip()]
audio=[]; caps=[]; t=0.0
gap_s=np.zeros(int(0.22*SR),dtype=np.float32); gap_p=np.zeros(int(0.55*SR),dtype=np.float32)
total=sum(len(sents(p)) for p in paras); n=0
for pi,p in enumerate(paras):
    for s in sents(p):
        spoken=s.replace('…','...')
        a,sr=k.create(spoken,voice='af_heart',speed=1.0,lang='en-us')
        a=a.astype(np.float32)
        # trim leading/trailing silence
        nz=np.where(np.abs(a)>0.003)[0]
        if len(nz): a=a[max(0,nz[0]-240):nz[-1]+480]
        caps.append({'text':s,'start':t,'end':t+len(a)/SR,'para':pi})
        audio.append(a); t+=len(a)/SR
        audio.append(gap_s); t+=len(gap_s)/SR
        n+=1
        if n%20==0: print(f'{n}/{total} t={t/60:.1f}min',flush=True)
    audio.append(gap_p); t+=len(gap_p)/SR
sf.write(D+'out/voice.wav',np.concatenate(audio),SR)
json.dump(caps,open(D+'out/caps.json','w'))
print('DONE',t/60,'min',n,'sentences')
