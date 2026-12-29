import json,wave,numpy as np,subprocess,re,difflib,unicodedata
R=json.load(open('lines.json'));sr=48000
rd=lambda i:np.frombuffer(wave.open(f'l{i:02}.wav').readframes(10**9),np.int16).astype(float)
def onset(x): return np.argmax(np.abs(x)>600)/sr
durs={r[0]:len(rd(r[0]))/sr for r in R}
pos={};S1=0.5;t=S1
for i in (0,1,2): pos[i]=t;t+=durs[i]+.35
zero0=t+.4
start={2:zero0,3:zero0+20,4:zero0+35,5:zero0+55+1.0}
def lay(sc,end=None):
    rs=[r for r in R if r[1]==sc];tot=sum(durs[r[0]] for r in rs)
    g=.35 if end is None or len(rs)<2 else min(.9,(end-start[sc]-tot)/(len(rs)-1))
    print('scene',sc,'gap',round(g,2)); t=start[sc]
    for r in rs: pos[r[0]]=t;t+=durs[r[0]]+g
    return t-g
print('ends',lay(2,start[3]-.4),start[3]);print(lay(3,start[4]-.4),start[4]);print(lay(4,zero0+54.6),zero0+55);end=lay(5)+1.2
a=np.zeros(int(end*sr))
for i,p in pos.items():
    x=rd(i);k=int(p*sr);a[k:k+len(x)]+=x
w=wave.open('voice_fr.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(np.clip(a,-32767,32767).astype(np.int16).tobytes());w.close()
from faster_whisper import WhisperModel
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
n=lambda s:re.sub(r'\W','',unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode())
out=[]
for r in R:
    i,s,who,d,text=r
    seg,_=m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'l{i:02}.wav','-ar','16000','-ac','1','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32),language='fr',word_timestamps=True,beam_size=3)
    H=[x for q in seg for x in q.words]; W=text.replace(' ?','?').replace(' !','!').split()
    print(i,who,''.join(x.word for x in H))
    A=[(c,k) for k,x in enumerate(W) for c in n(x)]
    B=[(c,x.start+(x.end-x.start)*q/len(n(x.word)),x.start+(x.end-x.start)*(q+1)/len(n(x.word))) for x in H for q,c in enumerate(n(x.word))]
    M=[None]*len(A)
    for bl in difflib.SequenceMatcher(None,[c for c,_ in A],[b[0] for b in B],autojunk=False).get_matching_blocks():
        for q in range(bl.size): M[bl.a+q]=B[bl.b+q][1:]
    kn=[(q,v) for q,v in enumerate(M) if v]
    xs=[q for q,_ in kn]+[q+1 for q,_ in kn]; ys=[v[0] for _,v in kn]+[v[1] for _,v in kn]
    if xs[0]>0: xs.append(0);ys.append(0)
    if max(xs)<len(A): xs.append(len(A));ys.append(durs[i])
    sx,ix=np.unique(xs,return_index=True); sy=np.maximum.accumulate(np.array(ys)[ix])
    T=[]
    for k in range(len(W)):
        q=[z for z,(c,kk) in enumerate(A) if kk==k]
        ok=sum(M[z] is not None for z in q)/len(q)>=.5
        z=(float(np.interp(q[0],sx,sy)),float(np.interp(q[-1]+1,sx,sy))); T.append(z if ok else z+('~',))
    for x,z in zip(W,T): out.append(dict(start=round(pos[i]+z[0],2),end=round(pos[i]+z[1],2),word=x,who=who,scene=s,estimated=len(z)>2))
json.dump(dict(duration=round(end,2),timer_start=round(zero0,2),timer_zero=round(zero0+55,2),scenes={'1':0,**{str(k):round(v,2) for k,v in start.items()}},words=out),open('words_fr.json','w'),ensure_ascii=False,indent=1)
print('dur',end,'zero',zero0+55,'words',len(out),'est',[o['word'] for o in out if o['estimated']])
