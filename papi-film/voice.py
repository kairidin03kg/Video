"""Голос пользователя: первые 78.8 с, паузы ужаты -> audio/voice.wav, src/film/timeline.json"""
import json,subprocess,numpy as np,wave,re
P='/tmp/claude-0/s/213645152305/scratchpad/papi/';M='/root/.claude/uploads/da32c353-2341-5b8a-a542-7c8ef653db3e/a92fbe5f-ElevenLabs_2026-12-29T15_31_46_Rudy_-_Storyteller_eleven_v4.mp3'
SR=44100;raw=subprocess.run(['ffmpeg','-v','error','-i',M,'-t','82','-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout;v=np.frombuffer(raw,'<i2')/32768
W=[w for w in json.load(open(P+'words.json')) if w[0]<78.75]
# id, время начала (исходное), пауза перед ней (с)
S=[('lost',0.0,.0),('days',3.86,.12),('nul',5.98,.16),('secret',10.42,.22),('who',13.24,.18),('world',16.28,.22),('five',19.92,.42),('cake',22.08,.16),('bag',23.92,.2),('go',27.78,.2),('truc',28.98,.16),('pull',31.24,.28),('play',32.66,.16),('look1',34.58,.24),('look2',36.18,.16),('sits',39.98,.24),('blow',41.42,.2),('elbow',44.46,.12),('arm',46.5,.26),('warn',47.66,.2),('even',50.5,.24),('above',52.36,.14),('sec',54.98,.42),('touch',56.18,.3),('never',57.4,.45),('garage',60.78,.4),('chalk',62.38,.16),('score',65.1,.22),('ward',68.8,.3),('what',72.96,.26),('rule1',74.24,.22),('rule2',75.58,.16),('key',76.96,.22)]
[w.__setitem__(0,57.88) for w in W if w[0]==57.24];S=[(a,57.9,c) if a=='never' else (a,b,c) for a,b,c in S]
h=441;e=np.array([np.sqrt((v[i:i+h]**2).mean()) for i in range(0,len(v)-h,h)])
def edge(t,d):  # граница речи возле t
    i=int(t*100)
    if d<0:
        while i>0 and e[i-1]>.006:i-=1
    else:
        while i<len(e)-1 and e[i]>.006:i+=1
    return i/100
T=1.0*0;out=np.zeros(0);L=[];t=0.05;TEMPO=1.04
tmp=[]
for k,(i,s,g) in enumerate(S):
    nx=S[k+1][1] if k+1<len(S) else 79.0
    ws=[w for w in W if s-.06<=w[0]<nx-.06];ws=[list(w) for w in ws]
    for w_ in ws:
        j=int(w_[0]*100)
        while j<len(e)-1 and e[j]<.01 and j/100<w_[1]-.03:j+=1
        w_[0]=max(w_[0],j/100)
    a=max(0,edge(ws[0][0]+.05,-1)-.03);b=min(edge(ws[-1][1]-.05,1)+.06,nx-.02 if k+1<len(S) else 79.1)
    # длинные паузы внутри фразы ужимаем до .16
    seg=[];pos=[];c=0;x=a
    cuts=[]
    for q,r in zip(ws,ws[1:]):
        g0,g1=edge(q[1]-.04,1),edge(r[0]+.04,-1)
        if g1-g0>.24:cuts.append((g0+.08,g1-.08))
    def mp(z):return z-a-sum(min(max(z-c0,0),c1-c0) for c0,c1 in cuts)
    keep=[];p=a
    for c0,c1 in cuts:keep.append((p,c0));p=c1
    keep.append((p,b))
    for c0,c1 in keep:
        y=v[int(c0*SR):int(c1*SR)].copy();n=min(200,len(y)//2);y[:n]*=np.linspace(0,1,n);y[-n:]*=np.linspace(1,0,n);seg.append(y)
    y=np.concatenate(seg);t+=g if k else 0
    L.append(dict(id=i,s=t,e=t+len(y)/SR,words=[[round(t+mp(w[0]),3),round(t+mp(w[1]),3),w[2].strip()] for w in ws]));tmp.append((t,y));t+=len(y)/SR
D=t+1.5;o=np.zeros(int(D*SR)+9)
for s,y in tmp:o[int(s*SR):int(s*SR)+len(y)]+=y
w=wave.open('audio/v0.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(o,-1,1)*32767).astype('<i2').tobytes());w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i','audio/v0.wav','-af',f'atempo={TEMPO},highpass=f=70,loudnorm=I=-16:TP=-2:LRA=7','-ar',str(SR),'-ac','1','audio/voice.wav'],check=True)
w=wave.open('audio/voice.wav');z=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;D=len(z)/SR;f=lambda q:round(q/TEMPO,3)
for l in L:
    l['s']=f(l['s']);l['e']=f(l['e']);l['words']=[[f(a),f(b),c] for a,b,c in l['words']]
    l['env']=[round(float(np.sqrt((z[int((l['s']+i/30)*SR):int((l['s']+(i+1)/30)*SR)]**2).mean()+1e-12)),3) for i in range(int((l['e']-l['s'])*30))]
json.dump(dict(dur=round(D,3),lines=L),open('src/film/timeline.json','w'),ensure_ascii=False)
print('dur',D)
for l in L:print(l['id'],l['s'],l['e'],' '.join(f"{i}:{x[2]}" for i,x in enumerate(l['words'])), 'max',max(l['env']))
