"""script.txt + words.json -> parts.json (lines cut at the sentences, times of the voice), words of the script instead of the words of whisper"""
import json,re,difflib,unicodedata
W=json.load(open('words_raw.json'));n=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
# split whisper words at apostrophes/hyphens like the script
txt=open('script.txt').read();paras=[]
START=["Son las tres de","Tercera cosa rara:","Son las dos y","Tres soldados entran","Pero entonces los hombres","En una de las","Lo que pasó en","Llega el viernes."]
toks=[]  # (word, para, sentence)
sent=0
for pi,p in enumerate([q for q in txt.split('\n')]):
    if not p.strip():toks.append(None);continue
    for t in p.split():
        t2=re.sub('[«»]','',t)
        if not n(t2):
            continue
        toks.append([t2,pi,sent])
        if re.search(r'[.?!…:]»?[.,]?$|»\.$',t):sent+=1
    sent+=1
T=[];gap=[];blank=False
for t in toks:
    if t is None:blank=True;continue
    T.append(t+[blank]);blank=False
a=[n(t[0]) for t in T];b=[n(w[2]) for w in W]
A=''.join(a);Bs=''.join(b);ia=[];ib=[]
for i,x in enumerate(a):ia+=[i]*len(x)
for i,x in enumerate(b):ib+=[i]*len(x)
tm=[[None,None] for _ in T]
def tb(k,end):  # time of char k of the voice
    w=W[ib[k]];s0=ib.index(ib[k]);L=len(b[ib[k]]);return w[0]+(w[1]-w[0])*(k-s0+(1 if end else 0))/L
for i0,j0,l in difflib.SequenceMatcher(None,A,Bs,autojunk=False).get_matching_blocks():
    for q in range(l):
        i=ia[i0+q];t0,t1=tb(j0+q,0),tb(j0+q,1)
        if l<3:continue
        if tm[i][0] is None:tm[i][0]=t0
        tm[i][1]=t1
bad=[i for i,t in enumerate(tm) if t[0] is None]
for i in bad:
    p=tm[i-1][1];k=i
    while k<len(tm) and tm[k][0] is None:k+=1
    nx=tm[k][0] if k<len(tm) else p+.3*(k-i);tm[i]=[p,p+(nx-p)/(k-i+0.0001)]
print('not heard:',[(T[i][0],round(tm[i][0],2)) for i in bad])
NEW,PAR,SEN=.85,.3,.12
P={};out=[];cur=None;pn=0
full=' '.join(t[0] for t in T)
lines=[];last=None
for t,(s,e) in zip(T,tm):
    if t[2]!=last:lines.append(dict(w=[],new=t[3],para=t[1]));last=t[2]
    lines[-1]['w'].append([round(s,2),round(max(e,s+.04),2),t[0]])
for l in lines:
    x=' '.join(w[2] for w in l['w'])
    if pn<8 and x.startswith(START[pn]):pn+=1;P[pn]=[]
    P[pn].append(l)
R={};al=[]
for p in P:
    L=[];pp=None
    for i,l in enumerate(P[p]):
        g=0 if i==0 else NEW if l['new'] else PAR if l['para']!=pp else SEN
        pp=l['para'];L.append([f'l{i+1}',l['w'][0][0],g]);al+=l['w']
    R[p]=dict(**{'from':P[p][0]['w'][0][0]-.03,'to':P[p+1][0]['w'][0][0]-.03 if p<8 else 781.9,'tail':.9 if p<8 else 2.6},lines=L)
json.dump({str(k):v for k,v in R.items()},open('parts.json','w'),ensure_ascii=False);json.dump(al,open('words.json','w'),ensure_ascii=False)
for p in R:print(p,round(R[p]['from'],1),round(R[p]['to'],1),len(R[p]['lines']))
