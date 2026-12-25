# python3 cata/cut_voice.py full.wav words0.json words1.json ... : the author's recording stays in one piece; every sentence gets its time, length and loudness.
# writes cata/voice/N/lines.json (times from the start of the chapter) and cata/voice/film.json (where each chapter starts, in frames)
import sys,json,re,os,difflib,unicodedata,numpy as np,soundfile as sf
base=os.path.dirname(os.path.abspath(__file__));x,sr=sf.read(sys.argv[1]);FPS=24
nrm=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower().replace('œ','oe')).encode('ascii','ignore').decode())
W=[]
for f in sys.argv[2:]:
    for s in json.load(open(f)):
        for a,b,w in(s[3] or[]):
            if W and a<W[-1][1]-.05:continue
            for q in re.split(r"[\s\-'’]+",w):
                if nrm(q):W.append([a,b,nrm(q)])
CH=[p.strip() for p in open(base+'/../catacombes/texte_voix.txt').read().split('\n\n') if p.strip()];S=[]
for c,p in enumerate(CH):
    for q in re.findall(r'[^.!?…]+(?:\.\.\.|[.!?…]+)(?:\s*»)?',p.replace('Il attrape...','Il attrape,').replace('\n',' ')):
        if nrm(q):S.append([c+1,q.strip()])
T=[];own=[]
for i,(c,q) in enumerate(S):
    for w in re.split(r"[\s\-'’]+",q):
        if nrm(w):T.append(nrm(w));own.append(i)
NUM={'un':'1','deux':'2','trois':'3','quatre':'4','cinq':'5','dix':'10','six':'6','neuf':'9','onze':'11','quatorze':'14','sept':'7','huit':'8','douze':'12','quinze':'15','trente':'30','vingt':'20'};z=lambda w:NUM.get(w,w)
m=difflib.SequenceMatcher(None,[z(w) for w in T],[z(w[2]) for w in W],autojunk=False);at=[None]*len(T)
for a,b,n in m.get_matching_blocks():
    for k in range(n):at[a+k]=W[b+k]
print('words',len(T),'found',sum(a is not None for a in at))
h=int(.01*sr);e=np.sqrt(np.convolve(x**2,np.ones(h)/h,'same'))[::h];on=e>.010;C=.068
for i in range(len(S)):
    I=[k for k in range(len(T)) if own[k]==i];G=[k for k in I if at[k]]
    if not G:S[i]+=[None,None,0,0];continue
    S[i]+=[at[G[0]][0],at[G[-1]][1],sum(len(T[k])+1 for k in I if k<G[0])*C,sum(len(T[k])+1 for k in I if k>G[-1])*C]
print('sentences with no word heard',[(i,q[1]) for i,q in enumerate(S) if q[2] is None])
B=[[None,None] for _ in S]
i=0
while i<len(S):# the pause between two sentences is the best silence between their known words
    j=i+1
    while j<len(S) and S[j][2] is None:j+=1
    if j>=len(S):break
    if S[i][2] is None:i=j;continue
    lo,hi=S[i][3],S[j][2];mid=[S[i][5]]+[len(nrm(S[k][1]))*C+.35 for k in range(i+1,j)];tot=S[i][5]+S[j][4]+sum(mid[1:]);pos=lo;a0=int(max(0,lo-.25)*100);b0=int(hi*100)+25;runs=[];r=None
    for q in range(a0,min(b0,len(on))):
        if not on[q]:r=[q,q+1] if r is None else [r[0],q+1]
        elif r:runs.append(r);r=None
    if r:runs.append(r)
    prev=0
    for k in range(i,j):
        prev+=mid[k-i];want=lo+prev/max(tot,.01)*(hi-lo) if tot else (lo+hi)/2;ok=[r for r in runs if r[0]/100>=(B[k][0] or 0)+.12]
        if ok:g=max(ok,key=lambda r:min(.5,(r[1]-r[0])/100)-.45*abs((r[0]+r[1])/200-want));B[k][1]=g[0]/100;B[k+1][0]=g[1]/100;runs=[r for r in runs if r[0]>g[0]]
        else:B[k][1]=want-.01;B[k+1][0]=want+.01
    i=j
B[0][0]=float(np.argmax(on))/100;B[-1][1]=float(len(on)-np.argmax(on[::-1]))/100
for q,b in zip(S,B):q[2],q[3]=b
bad=[(q[1],q[2],round(q[3]-q[2],2),round((q[3]-q[2])/len(nrm(q[1])),3)) for q in S if q[3]-q[2]<.16 or not .035<(q[3]-q[2])/len(nrm(q[1]))<.17];print('odd',bad)
PZ=json.load(open(base+'/pauses.json')) if os.path.exists(base+'/pauses.json') else {}
if PZ:
    y=[];last=0;sh=0
    for i,q in enumerate(S):
        p=PZ.get(str(i),0)
        if p:
            c=int((S[i-1][3]+q[2])/2*sr);y+=[x[last:c],np.zeros(int(p*sr))];last=c;sh+=p
        q[2]+=sh;q[3]+=sh
    y.append(x[last:]);x=np.concatenate(y)
sf.write(base+'/voice/film.wav',x,sr)
ST={};k=0
for c in range(1,len(CH)+1):f=min(s[2] for s in S if s[0]==c);ST[c]=0 if c==1 else round((f-.30)*FPS)
END=round((len(x)/sr+2.6)*FPS);n=int(sr/FPS);F={'start':ST,'end':END}
json.dump(F,open(base+'/voice/film.json','w'))
for c in ST:
    os.makedirs(f'{base}/voice/{c}',exist_ok=True);L=[];t0=ST[c]/FPS;t1=ST.get(c+1,END)/FPS
    for q in S:
        if q[0]!=c:continue
        a=x[int(q[2]*sr):int(q[3]*sr)];v=np.array([np.sqrt((a[j:j+n]**2).mean()) for j in range(0,len(a),n)]);L.append(dict(text=q[1],t=round(q[2]-t0,3),dur=round(q[3]-q[2],3),env=[round(float(y),2) for y in np.minimum(1,v/(np.percentile(v,95)+1e-6))] if len(v) else []))
    json.dump(L,open(f'{base}/voice/{c}/lines.json','w'),ensure_ascii=False);print(f'== {c}: {t1-t0:.2f} s');print(' | '.join(f"{i} {l['t']:.2f}-{l['t']+l['dur']:.2f} {l['text']}" for i,l in enumerate(L)))
