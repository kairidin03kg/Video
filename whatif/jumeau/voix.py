# python3 jumeau/voix.py full.wav words.json : the author's own recording, one take; every sentence gets its time, length and loudness.
# words.json = [[start, end, word], ...] from faster-whisper. Long pauses are shortened, the few dramatic ones are set by hand in jumeau/pauses.json.
# Writes jumeau/voice/film.wav, jumeau/voice/N/lines.json (times from the start of the chapter), jumeau/voice/film.json (chapter starts, in frames), jumeau/voice/N/mots.json.
import sys,json,re,os,difflib,unicodedata,numpy as np,soundfile as sf
base=os.path.dirname(os.path.abspath(__file__));x,sr=sf.read(sys.argv[1]);FPS=24
nrm=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower().replace('œ','oe')).encode('ascii','ignore').decode())
cut=lambda s:[q for q in re.split(r"[\s\-'’]+",s) if nrm(q)]
DIG={'1995':'mille neuf cent quatre vingt quinze','300':'trois cents','400':'quatre cents','390':'trois cent quatre vingt dix','240':'deux cent quarante','130':'cent trente','200':'deux cents','100':'cent','112':'cent douze','26':'vingt six','18':'dix huit','16':'seize','40':'quarante','km':'kilometres','50':'cinquante','30':'trente','13':'treize'}
W=[]
for a,b,w in json.load(open(sys.argv[2])):
    q=[v for k in cut(w) for v in DIG.get(nrm(k),nrm(k)).split()]
    for i,k in enumerate(q):W.append([a+(b-a)*i/len(q),a+(b-a)*(i+1)/len(q),k])
CH=[p.strip() for p in open(base+'/texte_voix.txt').read().split('\n\n') if p.strip()];S=[]
for c,p in enumerate(CH):
    for q in re.findall(r'[^.!?…]+(?:\.\.\.|[.!?…]+)(?:\s*»)?(?:\s*,? (?:dit|répond) [^.]+\.)?',p.replace('\n',' ').replace(' : «','. «')):
        if nrm(q):S.append([c+1,q.strip(' ,')])
T=[];own=[]
for i,(c,q) in enumerate(S):
    for w in cut(q):T.append(w);own.append(i)
NUM={'un':'1','une':'1','deux':'2','trois':'3','quatre':'4','cinq':'5','dix':'10','six':'6','neuf':'9','onze':'11','sept':'7','huit':'8','douze':'12','trente':'30','vingt':'20','cent':'100'};z=lambda w:NUM.get(nrm(w),nrm(w))
m=difflib.SequenceMatcher(None,[z(w) for w in T],[z(w[2]) for w in W],autojunk=False);at=[None]*len(T)
for a,b,n in m.get_matching_blocks():
    for k in range(n):at[a+k]=W[b+k]
print('words',len(T),'found',sum(a is not None for a in at));print('not heard:',' '.join(f'{own[i]}:{T[i]}' for i,a in enumerate(at) if a is None))
h=int(.01*sr);e=np.sqrt(np.convolve(x**2,np.ones(h)/h,'same'))[::h];on=e>.0035;runs=[];i=0
while i<len(on):# silences
    if on[i]:i+=1;continue
    j=i
    while j<len(on) and not on[j]:j+=1
    if j-i>=6:runs.append([i/100,j/100])
    i=j
B=[[0,0] for _ in S];C=.068
def known(i,first):
    I=[k for k in range(len(T)) if own[k]==i];G=[k for k in I if at[k]]
    if not G:return None
    k=G[0] if first else G[-1];r=sum(len(nrm(T[q]))+1 for q in I if (q<k if first else q>k))*C;return (at[k][0]-r) if first else (at[k][1]+r)
for i in range(1,len(S)):# the pause between two sentences: the best silence near where one ends and the next begins
    a=known(i-1,False);b=known(i,True)
    if a is None or b is None:print('no word heard near',S[i][1]);a=b=a or b or B[i-1][0]+.6
    want=(a+b)/2;g=max(runs,key=lambda r:min(.55,r[1]-r[0])-1.1*max(0,r[0]-want,want-r[1]));B[i-1][1],B[i][0]=g
B[0][0]=float(np.argmax(on))/100;B[-1][1]=float(len(on)-np.argmax(on[::-1]))/100
bad=[(q[1],b[0],round(b[1]-b[0],2)) for q,b in zip(S,B) if b[1]-b[0]<.16 or not .035<(b[1]-b[0])/len(nrm(q[1]))<.15];print('odd',bad)
# pauses: {"start of a sentence": seconds before it}
PZ=json.load(open(base+'/pauses.json')) if os.path.exists(base+'/pauses.json') else {};used=set();y=[];last=0;MAP=[(0,0)];out=0
LEAD=.36;first={B[i][0]:i for i in range(len(S))}
def want(r):
    p=r[1]-r[0];i=first.get(r[1])
    if i is not None and i>0:
        for k,v in PZ.items():
            c,s=(k.split(':',1) if re.match(r'\d+:',k) else (None,k))
            if S[i][1].startswith(s) and (c is None or int(c)==S[i][0]):used.add(k);return v
        if S[i][0]!=S[i-1][0]:return .62
    return p if p<.24 else .24+(p-.24)*.42
for r in runs:
    p=r[1]-r[0];w=want(r)
    if r[0]<=0:w=LEAD
    if r[1]>=len(on)/100-.02:w=min(p,.3)
    a,b=int(r[0]*sr),int(r[1]*sr);seg=x[last:a];y.append(seg);out+=len(seg);MAP.append((a/sr,out/sr));n=int(w*sr);q=x[a:b]
    if n<=len(q):f=int(.02*sr);k=n//2;q=np.concatenate([q[:k],q[len(q)-(n-k):]])
    else:q=np.concatenate([q[:len(q)//2],np.zeros(n-len(q)),q[len(q)//2:]])
    y.append(q);out+=len(q);MAP.append((b/sr,out/sr));last=b
y.append(x[last:]);x=np.concatenate(y);MAP.append((MAP[-1][0]+99,MAP[-1][1]+99));mp=lambda t:float(np.interp(t,*zip(*MAP)))
if set(PZ)-used:print('pauses not used',set(PZ)-used)
sf.write(base+'/voice/film.wav',x,sr);ST={}
for c in range(1,len(CH)+1):i=min(i for i,s in enumerate(S) if s[0]==c);ST[c]=0 if c==1 else round((mp(B[i][0])-.10)*FPS)
END=round((mp(B[-1][1])+float(PZ.get('END',2.4)))*FPS);n=sr/FPS;json.dump({'start':ST,'end':END},open(base+'/voice/film.json','w'));x=np.pad(x,(0,max(0,int(END/FPS*sr)-len(x))));sf.write(base+'/voice/film.wav',x,sr)
for c in ST:
    os.makedirs(f'{base}/voice/{c}',exist_ok=True);L=[];t0=ST[c]/FPS;t1=ST.get(c+1,END)/FPS
    for q,b in zip(S,B):
        if q[0]!=c:continue
        a0,a1=mp(b[0]),mp(b[1]);v=np.array([np.sqrt((x[int((a0+j/FPS)*sr):int((a0+(j+1)/FPS)*sr)]**2).mean()+1e-12) for j in range(int((a1-a0)*FPS))]);L.append(dict(text=q[1],t=round(a0-t0,3),dur=round(a1-a0,3),env=[round(float(k),2) for k in np.minimum(1,v/(np.percentile(v,95)+1e-6))] if len(v) else []))
    json.dump(L,open(f'{base}/voice/{c}/lines.json','w'),ensure_ascii=False);json.dump([[round(mp(w[0])-t0,2),round(mp(w[1])-t0,2),w[2]] for w in W if t0-.05<=mp(w[0])<t1],open(f'{base}/voice/{c}/mots.json','w'));print(f'== {c}: {t1-t0:.2f} s');print(' | '.join(f"{i} {l['t']:.2f}-{l['t']+l['dur']:.2f} {l['text']}" for i,l in enumerate(L)))
