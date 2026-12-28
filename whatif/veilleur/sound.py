# The sound of the film, made with numers only: wind, snow, wood, hoofs, metal, breath, one small tune.
import json, sys, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; SH={s['id']:s['t0'] for s in json.load(open('shots.json'))['shots']}; DUR=60.0; N=int(SR*DUR)
R=np.random.default_rng(7); dry=np.zeros((N,2)); wet=np.zeros((N,2)); mus=np.zeros((N,2)); mw=np.zeros((N,2))
def T(d): return np.arange(int(SR*d))/SR
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def noise(d): return R.standard_normal(int(SR*d))
def env(n,a,r): # soft start, soft end
    e=np.ones(n); A=max(1,int(a*SR)); r_=max(1,int(r*SR)); A=min(A,n); r_=min(r_,n); e[:A]*=np.sin(np.linspace(0,np.pi/2,A))**2; e[-r_:]*=np.cos(np.linspace(0,np.pi/2,r_))**2; return e
def put(x,t,g=1,pan=0,rv=.25,bus=None,bw=None):
    i=int(t*SR); 
    if i>=N: return
    if i<0: x=x[-i:]; i=0
    x=x[:N-i]*g; l=np.cos((pan+1)*np.pi/4)*1.2; r=np.sin((pan+1)*np.pi/4)*1.2; B=dry if bus is None else bus; W=wet if bw is None else bw
    B[i:i+len(x),0]+=x*l; B[i:i+len(x),1]+=x*r; W[i:i+len(x),0]+=x*l*rv; W[i:i+len(x),1]+=x*r*rv
def nm(x): return x/(np.max(np.abs(x))+1e-9)
# ---- small sounds
def crunch(d=.14,lo=380,hi=2300,n=26): # snow under a boot : many small grains, no hiss
    x=np.zeros(int(SR*d)); 
    for _ in range(n):
        L=int(SR*R.uniform(.004,.013)); i=int(R.beta(1.3,2.4)*(len(x)-L)); x[i:i+L]+=R.standard_normal(L)*np.hanning(L)*R.uniform(.3,1)
    x=bp(x,lo,hi); th=np.sin(2*np.pi*np.cumsum(np.linspace(95,60,len(x)))/SR)*np.exp(-T(d)[:len(x)]*38); return nm(x)*.8*env(len(x),.002,.05)+th*.45
def thud(f0=70,f1=34,d=.8,k=6,body=.35,cut=420):
    t=T(d); f=f1+(f0-f1)*np.exp(-t*16); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k); b=lp(noise(d),cut)*np.exp(-t*24); return nm(x)+body*nm(b)
def creak(d,f0,f1,rate0=26,rate1=60,res=(420,760,1180),seed=1): # wood : sticks and slips through a hollow body
    r=np.random.default_rng(seed); n=int(SR*d); x=np.zeros(n); t=0
    while t<d-.03:
        u=t/d; x[int(t*SR)]=r.uniform(.4,1); t+=1/(rate0+(rate1-rate0)*u)*r.uniform(.75,1.3)
    m=f0+(f1-f0)*np.linspace(0,1,n); y=np.zeros(n)
    for i,f in enumerate(res):
        s=f*f0/420; L=int(.06*SR); k=np.exp(-np.arange(L)/SR*(60+22*i))*np.sin(2*np.pi*s*(1+.10*(f1/f0-1))*np.arange(L)/SR); y+=fftconvolve(x,k)[:n]*(1/(1+i*.7))
    return nm(lp(y,2600))*env(n,.05,.12)
def metal(f,d=.5,g=(1,.6,.42,.25),k=9): # lantern iron : uneven partials
    t=T(d); r=(1,2.32,3.87,5.41); return nm(sum(a*np.sin(2*np.pi*f*q*t+i)*np.exp(-t*k*(1+.55*i)) for i,(a,q) in enumerate(zip(g,r))))*env(len(t),.001,.05)
def breath(d,lo=140,hi=620,up=.35,sh=1.6): # air through a big nose, low and round
    n=int(SR*d); u=np.linspace(0,1,n); e=np.where(u<up,(u/up)**sh,((1-u)/(1-up))**1.5); x=bp(noise(d),lo,hi); f=1+.12*np.sin(2*np.pi*7*T(d)[:n]); return nm(x*e*f)
def growl(d,f0=52,bend=.22): # voice of the giant
    n=int(SR*d); t=np.arange(n)/SR; u=t/d; f=f0*(1+bend*np.sin(np.pi*u))*(1+.012*np.sin(2*np.pi*5.1*t)+.02*lp(R.standard_normal(n),9)*6); ph=np.cumsum(f)/SR; s=2*(ph%1)-1; s=s*(.72+.28*np.sin(np.pi*2*np.cumsum(f)/SR*.5)); y=1.0*bp(s,90,190)+.85*bp(s,260,420)+.42*bp(s,620,900)+.16*bp(noise(d),120,520); return nm(y)*np.sin(np.pi*np.clip(u,0,1))**.8
def pop(f=420,d=.09): t=T(d); return np.sin(2*np.pi*np.cumsum(f*(1+1.6*np.exp(-t*70)))/SR)*np.exp(-t*52)*env(len(t),.0008,.02)
def twang(f=165,d=.62,w=15): # a springy leaf, like a ruler on a table
    t=T(d); ff=f*(1+.20*np.sin(2*np.pi*w*t)*np.exp(-t*6)); p=2*np.pi*np.cumsum(ff)/SR; return nm((np.sin(p)+.45*np.sin(2*p+.4)+.2*np.sin(3*p))*np.exp(-t*6.2))*env(len(t),.002,.06)
def fwoom(d=.5,g=1): # a flame catches
    t=T(d); x=lp(noise(d),520)*np.minimum(1,t/.05)*np.exp(-t*9); b=np.sin(2*np.pi*np.cumsum(60+55*np.exp(-t*9))/SR)*np.exp(-t*9)*np.minimum(1,t/.02); return nm(x)*.6+b*.8
def bite(d=.32,n=34): # crisp leaf between big teeth
    x=np.zeros(int(SR*d))
    for i in range(n):
        L=int(SR*R.uniform(.002,.010)); k=int(R.beta(1.1,2.6)*(len(x)-L)); x[k:k+L]+=R.standard_normal(L)*np.hanning(L)*R.uniform(.4,1)
    return nm(bp(x,420,3300))*.8+.8*np.pad(thud(120,52,.25,18,.2),(0,max(0,len(x)-int(.25*SR))))[:len(x)]
def heart(g=1): a=thud(58,40,.24,17,.05,160); return a
# ---- wind : a low soft howl, breathing slowly, almost nothing above 900 Hz
t=T(DUR); w=np.zeros((N,2))
for c in range(2):
    for f,q,a,s in((190,60,1.0,.11),(330,70,.55,.17),(520,80,.26,.23)):
        x=bp(R.standard_normal(N),f-q,f+q); m=.5+.5*np.sin(2*np.pi*s*t+c*.9+f); w[:,c]+=x*a*(.25+.75*m**2)
w/=np.sqrt(np.mean(w**2)); P=[(0,.030),(8,.036),(14.9,.034),(20.3,.026),(23.2,.016),(23.88,0),(24.95,0),(25.6,.014),(31.5,.013),(36,.011),(47.7,.010),(52.6,.010),(58.9,.009),(58.97,.004),(60,0)]
w*=np.interp(t,[p[0] for p in P],[p[1] for p in P])[:,None]; dry+=w
s=SH
# 1 trees
for k in range(7): put(crunch(),s['arbres']+.05+k*.355,.20,.05,.12)
for k in range(5): put(crunch(.17,260,1700),s['arbres']+.22+k*.5,.26,-.25,.12)
for k in range(6): put(metal(1250+R.uniform(-60,60),.22,k=22),.12+k*.36,.035,.05,.3)
put(creak(2.1,300,390,14,40,seed=3),1.0,.34,.35,.55); put(creak(1.5,210,290,10,26,seed=5),1.45,.30,.1,.6); put(lp(noise(2.4),110)*env(int(2.4*SR),.6,1.0)*3,1.0,.55,.2,.3)
for q,g in((1.30,.30),(1.62,.34),(1.80,.30),(2.12,.24),(2.45,.2)): put(thud(85,45,.4,12,.8,700),q,g,.35,.4)
put(growl(1.35,44,.10),2.35,.30,.25,.6)
# 2 the look
a=s['regard']; put(heart(),a+.10,.5,0,.1); put(heart(),a+.36,.34,0,.1); put(heart(),a+.95,.6,0,.1); put(heart(),a+1.20,.42,0,.1); put(breath(.34,420,1300,.75,1.2),a+1.16,.12,0,.15); put(growl(1.6,46,.12),a+.25,.34,.4,.6); put(creak(.9,260,240,10,18,seed=17),a+.5,.16,.5,.6)
# 2b the heap of snow
a=s['flocon']; put(thud(120,55,.42,13,1.0,900),a+.52,.62,-.05,.18); put(crunch(.26,300,1900,46),a+.52,.40,-.05,.15); put(crunch(.2,300,1500,14),a+.95,.10,-.1,.15); put(twang(150,.75,14),a+2.02,.34,0,.18); put(thud(100,50,.3,14,1,800),a+2.52,.24,-.3,.2)
# 3 the giant
a=s['geant']; put(growl(1.9,49,.30),a+.12,.95,0,.55); put(growl(1.8,92,.25),a+.18,.55,.1,.55); put(crunch(.2),a+1.02,.35,-.3,.15); put(crunch(.2),a+1.05,.30,.25,.15); put(thud(90,50,.3,14,.6),a+1.03,.35,-.1,.2)
# 4 the run
a=s['course']; 
for k in range(13): put(crunch(.12),a+k*.184,.30,.05,.1)
for k in range(10): put(crunch(.16,260,1700),a+.06+k*.246,.36,-.35,.1)
for k in range(8): put(metal(1180+R.uniform(-90,90),.2,k=24),a+k*.29,.05,.05,.25)
for k in range(5): put(breath(.17,380,1200,.5),a+.15+k*.46,.05,.05,.1)
put(thud(74,27,1.7,3.0,.9,520),a+1.13,1.25,.15,.45); put(crunch(.5,240,2200,100),a+1.14,.95,.2,.3); put(thud(170,80,.35,14,1.6,1500),a+1.13,.85,.15,.3); put(thud(66,30,1.1,4.2,.7),a+2.27,.6,.1,.4)
# 5 the fall
a=s['chute']; put(crunch(.12),a+.02,.3,0,.1); put(crunch(.1),a+.14,.25,-.4,.1); put(crunch(.1),a+.32,.2,-.6,.1); put(thud(110,48,.5,11,1.0,800),a+.52,.75,0,.2); put(crunch(.34,260,1800,60),a+.53,.45,0,.2)
for q,f,g in((.66,900,.32),(.68,1430,.18),(.92,840,.24),(.94,1350,.13),(1.08,1010,.10),(1.20,930,.09),(1.32,1040,.07),(1.44,900,.05),(1.56,980,.035)): put(metal(f,.7,k=8),a+q,g,.05,.45)
for k in range(9): put(lp(noise(.06),700)*np.hanning(int(.06*SR)),a+.95+k*.095+R.uniform(-.02,.02),.05,.05,.1)
put(fwoom(.4),a+1.80,.10,.05,.35)
# 5b hands against the hoof
a=s['sabot']; put(growl(.55,60,.35),a-.02,.35,.3,.4); 
for k in range(3): put(crunch(.15,260,1700),a+.10+k*.13,.36,-.4+.12*k,.1)
put(thud(82,25,2.0,2.7,.9,600),a+.50,1.45,.1,.5); put(thud(170,80,.35,14,1.6,1500),a+.50,1.0,0,.25); put(crunch(.6,260,2300,130),a+.51,1.05,0,.3); put(creak(.35,380,300,60,30,(420,760,1180),21),a+.52,.45,.1,.3); put(crunch(.42,240,1300,60)*env(int(.42*SR),.02,.25),a+.62,.40,-.1,.2)
put(creak(2.3,250,330,30,54,seed=8),a+.75,.52,.15,.3); put(lp(noise(2.6),85)*env(int(2.6*SR),.3,.5)*3.2,a+.6,.60,0,.2)
for q in(1.25,1.7,2.15): put(crunch(.18,280,1900,22),a+q,.34,-.1,.12)
put(growl(.5,66,.2),a+2.95,.28,.3,.4); put(thud(120,45,.5,9,.6),a+3.12,.62,.15,.35); put(growl(.9,84,-.25),a+3.35,.42,.4,.5); put(thud(66,30,1.2,4,.8),a+4.28,.55,.5,.45)
for q in(3.96,4.30,4.65): put(bp(noise(.05),500,1900)*np.exp(-T(.05)*90),a+q,.20,0,.15); put(thud(190,120,.08,40,.2),a+q,.20,0,.1)
# 6 the dark
a=s['noir']
for q in(.35,.55,1.10,1.30): put(breath(.16,420,1200,.4),a+q,.045,.05,.12)
put(breath(1.35,110,480,.28,1.1),a+1.95,.34,0,.4); put(growl(1.2,40,.08),a+1.9,.16,0,.5); put(breath(.30,420,1250,.8),a+2.30,.06,-.2,.12)
put(heart(),a+2.55,.5,0,.08); put(heart(),a+2.80,.34,0,.08); put(heart(),a+3.15,.45,0,.05)
# 7 the eye : one second of nothing, then a heart that slows down
a=s['oeil']; put(heart(),a+1.12,.42,0,.1); put(heart(),a+1.40,.28,0,.1)
# 7b the leaf
a=s['pousse']; put(breath(.7,110,430,.4),a+.25,.13,.45,.3)
for q in(1.05,1.88): put(breath(.40,240,900,.72,1.2),a+q,.20,.35,.2)
put(creak(.42,330,250,40,24,seed=11),a+2.12,.20,.35,.25); put(bite(.34,46),a+2.62,.85,.1,.2); put(creak(.56,300,640,60,150,seed=13),a+2.70,.24,0,.15)
put(pop(330,.11),a+3.25,.62,0,.2); put(twang(118,.5,11),a+3.27,.24,-.05,.2)
for k in range(3): put(bite(.22,20),a+3.55+.34+k*.683,.26-.03*k,.55,.2)
# 8 the breath
a=s['souffle']; put(breath(.5,120,460,.8),a+.18,.14,.4,.35); put(breath(1.5,120,560,.22,1.0),a+.72,.36,.3,.5); put(fwoom(.7),a+1.58,.42,-.05,.4)
G=lambda f,d=1.4:nm(sum(q*np.sin(2*np.pi*f*r*T(d))*np.exp(-T(d)*(3.2+2.6*i)) for i,(r,q) in enumerate(((1,1),(2.756,.32),(5.40,.10)))))*env(int(d*SR),.003,.1)
# 9 lanterns, one by one
a=s['lanternes']; put(growl(1.2,46,.18),a+.35,.20,.05,.6)
for k in range(26): q=.78+2.9*(k/25)**.9; put(fwoom(.26),a+q,.13*R.uniform(.6,1),R.uniform(-.8,.8),.35); put(metal(1500+R.uniform(-250,500),.3,k=17),a+q+.01,.018,R.uniform(-.8,.8),.5)
# 9b the ride : D/V=2 s
a=s['balade']
for k,ph in enumerate((0,.5,.72,.22)):
    for n in range(0,6):
        q=(n-ph)*2.0
        if 0<=q<6.6: put(thud(62,31,.9,5,.8,420),a+q,.44+.12*min(1,q/3),(.12,-.12,.2,-.2)[k],.35); put(crunch(.3,200,1300,40),a+q,.16,(.12,-.12,.2,-.2)[k],.2)
for k in range(16): put(metal(1350+R.uniform(-200,350),.35,k=13),a+k*.41+R.uniform(0,.15),.022*(1-k/22),R.uniform(-.8,.8),.5)
# 10 home
a=s['maison']; put(growl(2.2,38,.06),a+.9,.12,.4,.4); put(breath(1.9,100,380,.35),a+2.5,.12,.4,.35)
# 11 the leaf again
a=s['fin']; put(pop(520,.10),a+1.60,.62,0,.22); put(twang(210,.6,16),a+1.63,.26,0,.2)
put(thud(62,32,.8,6,.5),a+3.30,.16,.6,.35)
for q in(4.55,5.335): put(breath(.36,240,900,.72,1.2),a+q,.20,.35,.2)
put(creak(.44,330,250,40,24,seed=11),a+5.56,.20,.4,.25); put(bite(.36,52),a+6.33,1.05,0,.18); put(thud(90,40,.5,10,.6),a+6.33,.6,0,.2)
for q in(6.72,7.0): put(bite(.2,18),a+q,.18,.1,.2)
# ---- the tune : a small music box, then strings
M=lambda n:440*2**((n-69)/12)
def box(n,d=2.2,v=1): 
    f=M(n); t=T(d); x=sum(q*np.sin(2*np.pi*f*r*t+i)*np.exp(-t*k) for i,(r,q,k) in enumerate(((1,1,2.1),(2.0,.22,3.4),(3.01,.10,6),(5.43,.05,12)))); return x*env(len(t),.004,.3)*v
def strg(n,d,v=1,a=.5,r=.7,cut=1500):
    f=M(n); L=int(SR*(d+r)); t=np.arange(L)/SR; x=np.zeros(L)
    for k,dt in enumerate((-.0042,-.0015,.0013,.0040)): p=f*(1+dt)*t+.0022*np.sin(2*np.pi*(5.0+.2*k)*t+k)*np.minimum(1,t/.8)*f/ (2*np.pi*5)*6+R.random(); x+=2*(p%1)-1
    x=lp(x,cut,2); x=lp(x,cut*1.6,2); return x*.25*env(L,a,r)*v
def pizz(n,v=1): f=M(n); t=T(.7); x=sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(5+3.2*k))/k**1.2 for k in range(1,7)); return x*env(len(t),.003,.1)*v
def m(x,t,g,pan=0,rv=.5): put(x,t,g,pan,rv,mus,mw)
B=.80 # one beat
TH=[(0,69,1),(1,74,1),(2,76,1),(3,77,2),(5,76,.5),(5.5,74,.5),(6,72,1),(7,74,1),(8,69,1),(9,77,1),(10,79,1),(11,81,2),(13,79,.5),(13.5,77,.5),(14,76,1),(15,74,1)]
for b,n,d in TH[:4]: m(box(n),.15+b*.70,.13,.1,.7)
# danger : low strings, pulse of the run
m(strg(38,2.0,1,.4,.5,420),s['geant']+.0,.55,-.1,.3); m(strg(39,1.9,1,.5,.4,520),s['geant']+.3,.36,.2,.3)
for k in range(12):
    q=s['course']+k*.20
    m(strg((38,38,41,38,38,43)[k%6],.13,1,.012,.06,900),q,.42,-.2,.2); m(strg((50,50,53,50,50,55)[k%6],.11,1,.012,.06,1300),q,.20,.25,.2)
m(strg(37,1.7,1,.02,.9,380),s['chute']+.5,.42,0,.3)
for k in range(11): q=s['sabot']+.62+k*.155; m(strg(38+k*.5,.12,1,.012,.05,800),q,.40+.035*k,-.15,.2); m(strg(45+k*.5,.12,1,.012,.05,1100),q,.24+.022*k,.2,.2)
m(pizz(50),s['sabot']+2.40,.30,0,.2); m(pizz(57),s['sabot']+2.62,.26,.1,.2)
for i,n in enumerate((38,45,50,54,57)): m(strg(n,.55,1,.015,.5,1500),s['sabot']+3.16,.30/(1+.25*i),(-.3,.3,-.2,.2,0)[i],.45)
for q,n in((3.98,62),(4.31,66),(4.65,69)): m(pizz(n),s['sabot']+q,.18,.05,.3)
m(strg(38,2.2,1,.8,1.0,300),s['noir']+.1,.26,0,.4)
# the nibble : a few plucked notes
a=s['pousse']
for q,n in((.35,45),(.75,48),(1.30,50),(1.70,51),(2.10,52)): m(pizz(n),a+q,.26,-.15,.25)
for q,n in((4.48,45),(4.86,38)): m(pizz(n),a+q,.34,-.05,.3)
# the flame comes back : the tune, alone
a=s['souffle']+1.68
for b,n,d in TH[:4]: m(box(n),a+b*.62,.17,.1,.8)
# the lanterns and the ride : everything
a=s['lanternes']+.85
CH=[(0,(50,57,62,65)),(4,(48,55,60,64)),(8,(46,53,62,65)),(12,(45,52,61,64)),(16,(50,57,62,66))]
def full(a,g,beats=16,B=B,cut=1700,bell=1,low=1):
    for b,n,d in TH:
        if b>=beats: continue
        m(box(n+12,2.4),a+b*B,.11*g*bell,.15,.9); m(box(n,2.4),a+b*B,.13*g*bell,-.1,.9); m(strg(n,d*B,1,.10,.45,cut*1.35),a+b*B,.27*g,.12,.7)
    for b,c in CH:
        if b>=beats: continue
        L=min(3.9,beats-b-.05)
        for i,n in enumerate(c): m(strg(n,L*B,1,.35,.8,cut*.8),a+b*B,.17*g/(1+.12*i),(-.4,.35,-.2,.2)[i],.7)
        m(strg(c[0]-12,L*B,1,.2,.8,380),a+b*B,.42*g*low,0,.3)
        for h in[h for h in(0,2) if h<L]: put(thud(64,40,.9,5,.15,220),a+(b+h)*B,.26*g*low,0,.4,mus,mw)
        for h in range(int(L*2+.2)): m(box(c[1+h%3]+12,1.2),a+(b+h*.5)*B,.040*g*bell,(-.5,.5)[h%2],.9)
full(a,.80,14)
i0=int((s['maison']+.35)*SR)
# home : softer, the end of the tune
a=a+14*B
for b,n,d in((0,76,1),(1.0,74,2),(3,69,1),(4,74,3)): m(box(n,2.8),a+b*.9,.15,.05,.9); m(strg(n-12,d*.9,1,.25,.8,900),a+b*.9,.14,-.1,.7)
for n in(38,50,57,62,66): m(strg(n,3.6,1,.8,1.3,800),a+.2,.11,0,.7)
# the end : a joke
a=s['fin']
for q,n in((.35,69),(.95,65)): m(box(n),a+q,.12,.05,.7)
for q,n in((2.10,74),(2.36,76),(2.62,78),(2.95,81),(3.32,78),(3.58,81)): m(box(n,1.6),a+q,.13,.05,.6); m(pizz(n-24),a+q,.12,-.1,.3)
for q,n in((4.60,45),(4.95,44),(5.35,43),(5.70,42)): m(pizz(n),a+q,.26,-.1,.25)
m(pizz(38),a+7.12,.30,0,.35)
# ---- room
L=int(SR*1.9); te=np.arange(L)/SR; ir=np.stack([lp(np.random.default_rng(90+c).standard_normal(L),2600)*np.exp(-te*3.4)*np.minimum(1,te/.012) for c in range(2)],1); ir/=np.sqrt(np.sum(ir**2,0)); L2=int(SR*2.6); te=np.arange(L2)/SR; ir2=np.stack([lp(np.random.default_rng(70+c).standard_normal(L2),3400)*np.exp(-te*2.5)*np.minimum(1,te/.02) for c in range(2)],1); ir2/=np.sqrt(np.sum(ir2**2,0))
rv=np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in range(2)],1)*.8; mr=np.stack([fftconvolve(mw[:,c],ir2[:,c])[:N] for c in range(2)],1)*.8
mix=dry+rv+(mus+mr)*1.0
# a slow hand on the volume: quiet places a little up, loud places a little down
e=np.sqrt(fftconvolve(hp(mix.mean(1),90)**2,np.hanning(int(.7*SR))/np.hanning(int(.7*SR)).sum(),'same').clip(0))+1e-6; ref=np.median(e); mix*=np.clip((ref/e)**.38,.62,2.0)[:,None]
# one full second of nothing before the giant's eye turns kind; and the cut to black
g=np.ones(N); 
def gate(a,b,fi,fo,lv=0): 
    x=np.interp(t,[a-fi,a,b,b+fo],[1,lv,lv,1],left=1,right=1); g[:]=np.minimum(g,x)
gate(SH['oeil']+.02,SH['oeil']+1.06,.10,.03); gate(59.93,60.1,.25,.01); mix*=g[:,None]
mix=hp(mix.T,26).T; mix=lp(mix.T,9500,2).T
pk=np.max(np.abs(mix)); mix=np.tanh(mix/pk*2.1)/np.tanh(2.1)*.87
import wave
q=(np.clip(mix,-1,1)*32767).astype('<i2'); f=wave.open(sys.argv[1] if len(sys.argv)>1 else 'son.wav','wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(q.tobytes()); f.close()
rms=lambda a,b:20*np.log10(np.sqrt(np.mean(mix[int(a*SR):int(b*SR)]**2))+1e-9)
print('peak dB',round(20*np.log10(np.max(np.abs(mix))),2)); ids=list(SH); 
for i,k in enumerate(ids): a=SH[k]; b=SH[ids[i+1]] if i+1<len(ids) else 60; F=np.abs(np.fft.rfft(mix[int(a*SR):int(b*SR),0]))**2; fr=np.fft.rfftfreq(int(b*SR)-int(a*SR),1/SR); print(f'{k:10s} {rms(a,b):6.1f} dB  above 4k {100*F[fr>4000].sum()/F.sum():.2f}%')
print('silence',round(rms(SH['oeil']+.05,SH['oeil']+1.0),1))
