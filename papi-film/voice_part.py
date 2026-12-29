"""python3 voice_part.py N : голос части N (parts.json) -> audio/voiceN.wav, src/film/timelineN.json"""
import json,subprocess,numpy as np,wave,sys
n=sys.argv[1];C=json.load(open('parts.json'))[n]
M='/root/.claude/uploads/da32c353-2341-5b8a-a542-7c8ef653db3e/a92fbe5f-ElevenLabs_2026-12-29T15_31_46_Rudy_-_Storyteller_eleven_v4.mp3'
SR=44100;raw=subprocess.run(['ffmpeg','-v','error','-i',M,'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout;v=np.frombuffer(raw,'<i2')/32768
W=[w for w in json.load(open('words.json')) if C['from']<=w[0]<C['to']-.05];S=C['lines'];TEMPO=1.04;h=441
e=np.array([np.sqrt((v[i:i+h]**2).mean()) for i in range(0,len(v)-h,h)])
def edge(t,d):
    i=int(t*100)
    if d<0:
        while i>0 and e[i-1]>.006:i-=1
    else:
        while i<len(e)-1 and e[i]>.006:i+=1
    return i/100
L=[];t=0.05;tmp=[]
for k,(i,s,g) in enumerate(S):
    nx=S[k+1][1] if k+1<len(S) else C['to'];ws=[list(w) for w in W if s-.06<=w[0]<nx-.06]
    for w_ in ws:
        j=int(w_[0]*100)
        while j<len(e)-1 and e[j]<.01 and j/100<w_[1]-.03:j+=1
        w_[0]=max(w_[0],j/100)
    a=max(0,edge(ws[0][0]+.05,-1)-.03);b=min(edge(ws[-1][1]-.05,1)+.06,nx-.02)
    if k and a<pb:a=pb
    pb=b;cuts=[]
    for q,r in zip(ws,ws[1:]):
        g0,g1=edge(q[1]-.04,1),edge(r[0]+.04,-1)
        if g1-g0>.24:cuts.append((g0+.08,g1-.08))
    mp=lambda z:z-a-sum(min(max(z-c0,0),c1-c0) for c0,c1 in cuts)
    keep=[];p=a
    for c0,c1 in cuts:keep.append((p,c0));p=c1
    keep.append((p,b));seg=[]
    for c0,c1 in keep:
        y=v[int(c0*SR):int(c1*SR)].copy();m=min(200,len(y)//2);y[:m]*=np.linspace(0,1,m);y[-m:]*=np.linspace(1,0,m);seg.append(y)
    y=np.concatenate(seg);t+=g if k else 0
    L.append(dict(id=i,s=t,e=t+len(y)/SR,words=[[t+mp(w[0]),t+mp(w[1]),w[2].strip()] for w in ws]));tmp.append((t,y));t+=len(y)/SR
D=t+C['tail'];o=np.zeros(int(D*SR)+9)
for s,y in tmp:o[int(s*SR):int(s*SR)+len(y)]+=y
def wr(f,o):
    w=wave.open(f,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes());w.close()
wr(f'audio/v{n}.wav',o)
subprocess.run(['ffmpeg','-v','error','-y','-i',f'audio/v{n}.wav','-af',f'atempo={TEMPO},highpass=f=70,loudnorm=I=-16:TP=-2:LRA=7','-ar',str(SR),'-ac','1',f'audio/voice{n}.wav'],check=True)
w=wave.open(f'audio/voice{n}.wav');z=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;D=len(z)/SR;f=lambda q:round(q/TEMPO,3)
for l in L:
    l['s']=f(l['s']);l['e']=f(l['e']);l['words']=[[f(a),f(b),c] for a,b,c in l['words']]
    l['env']=[round(float(np.sqrt((z[int((l['s']+i/30)*SR):int((l['s']+(i+1)/30)*SR)]**2).mean()+1e-12)),3) for i in range(int((l['e']-l['s'])*30))]
json.dump(dict(dur=round(D,3),lines=L),open(f'src/film/timeline{n}.json','w'),ensure_ascii=False)
print('dur',D)
for l in L:print(l['id'],round(l['s']*30),round(l['e']*30),' '.join(f"{i}:{x[2]}@{round(x[0]*30)}" for i,x in enumerate(l['words'])))
