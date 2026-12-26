# python3 mix_jumeau.py workdir out.wav [bed.wav] [chapters, e.g. 1 or 1,2,3] : voice, effects and music of the twin film.
# workdir/N/timeline.json comes from render.js; the voice is one recording, jumeau/voice/film.wav, cut by jumeau/voice/film.json.
import json,sys,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
FJ=json.load(open('jumeau/voice/film.json'));CH_=[int(c) for c in(sys.argv[4] if len(sys.argv)>4 else '1').split(',')];SR=48000;rg=np.random.default_rng(7)
START={int(k):v/24 for k,v in FJ['start'].items()};START[max(START)+1]=FJ['end']/24;J=[];OFF={};n=0
for c in CH_:
    j=json.load(open(f'{sys.argv[1]}/{c}/timeline.json'));OFF[c]=n;n+=j['frames']/24;J.append((c,j))
TOT=n;N=int(TOT*SR)
def lib(f):s=open(f).read().split('\n');return s,lambda p:next(i for i,l in enumerate(s) if l.startswith(p))
fx=np.zeros((N,2));mu=np.zeros((N,2));vo=np.zeros((N,2))
s,ix=lib('mix_maman.py');exec('\n'.join(s[ix('def load('):ix("S={# name")]));exec('\n'.join(s[ix('def hz('):ix('v=lambda c')]))
s,ix=lib('mix_fight.py');exec('\n'.join(s[ix('bn=lambda'):ix('def saw(')+1]));exec('\n'.join(s[ix('def boom('):ix('def plip(')]));exec(s[ix('def rise(')])
def chalk(d=.5,n=5):
    r=np.random.default_rng(int(d*100)+n);return L(*[(i*d/n,L((0,bn(d/n*.85,1700,6500,.01,.05),-3),(0,tone(r.uniform(1500,2300),.03,80),-9),(0,bn(.012,900,5000,.0005,.011),0)),-3*r.random()) for i in range(n)])
def snore():
    t=T(.75);p=np.cumsum(70+18*np.sin(np.pi*t/.75))/SR;x=((p%1)*2-1)*(.5+.5*np.sin(2*np.pi*27*t))+.25*rg.normal(size=len(t));return st(env(bp(x,140,1500),.25,.3))
def moan():
    t=T(1.15);p=np.cumsum(150*(1+.35*np.sin(np.pi*np.minimum(1,t/.8))-.18*t))/SR;x=((p%1)*2-1)+.4*((p*.5%1)*2-1)+.12*rg.normal(size=len(t));o=sum(g*sosfilt(butter(2,[a*.85,a*1.2],'band',fs=SR,output='sos'),x) for a,g in((300,1),(620,.8),(1300,.3)));return verb(st(env(o,.18,.5)),2.0,.6)
def deep(d=1.7,f=58):return L((0,roar(d,f),0),(.02,roar(d*.9,f*1.5),-7),(0,F('boom'),-6))
A={'HIT':(lambda:L((0,hit(.9),0),(0,land(),-1)),4),'crumble':(lambda:F('gravel')[:int(1.2*SR)],-10),'whoosh':(lambda:F('whoosh'),-7),'whooshlong':(lambda:F('whooshlong'),-8),'whooshmid':(lambda:F('whooshmid'),-9),'whip2':(lambda:F('whip2'),-11),'roar':(lambda:(lambda x:x*np.interp(np.arange(len(x))/SR,[0,.30,.55,3],[1,1,.42,.30])[:,None])(deep()),1),
'clac':(lambda:L((0,rate(F('crack'),1.7)[:int(.2*SR)],-4),(0,tone(420,.09,40),0),(0,boom(130,.3,9),-1)),-4),'snore':(snore,-11),'heavy':(lambda:L((0,boom(92,.4,8),0),(0,rate(F('step'),.6),-5),(.01,rate(F('rock'),.9),-12)),-4),'wind':(lambda:F('wind'),-13),
'boom':(lambda:L((0,F('boom'),0),(0,boom(120,.7,5),0)),-3),'boomfar':(lambda:bp(rate(F('boom'),.6),None,260),-4),'stone':(lambda:F('stone'),-6),'crowd':(lambda:crowd(4,0),-17),'bell':(lambda:L((0,bell(1320,1.4),0),(.22,bell(1050,1.6),-1)),-16),'thud':(lambda:rate(F('fist'),1.2)[:SR//2],-4),
'strain':(lambda:st((lambda t:voicey(150,.55,((420,1),(900,.5),(2200,.15)),4)*(.7+.3*np.sin(2*np.pi*19*t)))(T(.55))),-11),'slide':(lambda:F('slide')[:int(.6*SR)],-9),'cris':(lambda:verb(st(gl(520,900,.75,1.1)[:,0]*0+voicey(560,.75,AH,3)),.8,.3),-10),
'panier':(lambda:L((0,rate(F('chair'),1.2)[:int(.6*SR)],-3),(0,sum(tone(f,.8,8)*g for f,g in((311,1),(803,.6),(1377,.4))),-4),(.03,bn(.35,1500,7000,.03,.25),-10)),-2),'boing':(lambda:st(env(np.sin(2*np.pi*(180*T(.6)+9*np.sin(2*np.pi*11*T(.6))*np.exp(-T(.6)*4))),.004,.3)),-10),
'craie':(lambda:chalk(.5,5),-9),'craieboum':(lambda:L((0,rate(F('fist'),1.8)[:int(.2*SR)],0),(0,bn(.05,1200,8000,.0005,.045),0),(0,boom(150,.35,9),-3)),-3),'eponge':(lambda:L((0,bn(.5,500,5200,.06,.12),0),(.05,F('whoosh')[:int(.5*SR)],-6)),-7),
'tablecasse':(lambda:L((0,F('chair'),0),(.02,F('crack2'),-1),(0,rate(F('crack'),.8),-2),(.12,rate(F('chair'),.75),-5),(.34,rate(F('step'),.9),-7)),-1),'riser':(lambda:F('riser'),-9),'etoile':(lambda:L((0,bell(2093,1.8),0),(.07,bell(3136,1.6),-4),(.16,bell(4186,1.5),-8)),-14),
'crickets':(crickets,-27),'ignite':(lambda:L((0,rise(.3,80,4),-6),(.0,bn(1.3,90,1800,.02,1.1),-2),(.02,boom(110,1.2,3),0)),-3),'rumble':(lambda:st(bp(noise(2.5),None,110)*np.exp(-T(2.5)*.8)),-3),'gemit':(moan,-8)}
# more sounds of the later chapters live in mix_dino_more.py
try:exec(open('mix_dino_more.py').read())
except FileNotFoundError:pass
def splash():return L((0,bn(.95,280,6500,.004,.75),0),(0,boom(92,.5,7),-3),(.10,bn(1.2,900,8500,.12,1.0),-7),(.45,bn(.9,1600,9000,.2,.6),-14))
def bulles_():r=np.random.default_rng(5);return verb(L(*[(i*.055+.02*r.random(),gl(r.uniform(260,520),r.uniform(620,1250),.075,20),-6*r.random()) for i in range(11)]),.7,.3)
def cles_():r=np.random.default_rng(3);return verb(L(*[(q,L(*[(0,tone(f*r.uniform(.98,1.02),.35,13),g) for f,g in((2650,-2),(4130,-4),(5870,-7),(7420,-11))]),-5*r.random()) for q in(0,.045,.11,.15,.24,.31,.42,.50)]),1.4,.35)
A.update({'splash':(splash,-6),'bulle':(bulles_,-17),'cles7':(cles_,-19)})
# the house and the boat
A.update({'snap':(lambda:seq([(0,rate(F('crack'),1.5),0),(0,rate(F('whip2'),1.2),-8)],.9),-4),'plate':(lambda:sum(tone(f,.7,8)*g for f,g in((523,1),(1290,.6),(2475,.3))),-12),'glass':(glass,-8),'pour':(lambda:blow(1.1,500,3500,.1,.3),-13),'water':(lambda:F('drops')[:SR*3],-15),'engine':(engine,-17),'laughs':(laughs,-10)})
LOOP={'wind','crowd','crickets','rain','engine','fire','water'};M={};miss=set()
def snd(n):
    if n not in M:M[n]=nz(np.asarray(A[n][0]()))
    return M[n]
def loop(x,d):
    k=int(.4*SR);f=np.linspace(0,1,k)[:,None];y=x
    while len(y)<d*SR:y=np.concatenate([y[:-k],y[-k:]*(1-f)+x[:k]*f,x[k:]])
    return y
MUS=[]
for c,j in J:
    o=OFF[c]
    for q in j['sfx']:
        n=q['n'];e=q.get('end');e=None if e is None else o+e;t=o+q['t']
        if n=='mus':MUS.append({**q,'t':t,'end':e});continue
        if n not in A:miss.add(f'{c}:{n}');continue
        x=snd(n);r=q.get('r') or 1;x=rate(x,r) if r!=1 else x
        if n in LOOP and e and e-t>len(x)/SR:x=loop(x,e-t)
        put(fx,x,t,A[n][1]+q.get('db',0),.12 if n in LOOP else 0,.35 if n in LOOP else .05,.2*np.sin(t*7.3) if n not in('HIT','roar') else 0,e)
if miss:sys.exit('no sound for '+', '.join(sorted(miss)))
# ---- voice: one recording, so only its level is touched
a,r=sf.read('jumeau/voice/film.wav')
if a.ndim>1:a=a.mean(1)
for c,j in J:
    s0,s1=START[c],START[c+1];x=a[int(s0*r):int(s1*r)];k=int(len(x)*SR/r);x=np.interp(np.arange(k)*r/SR,np.arange(len(x)),x) if r!=SR else x;put(vo,st(x),OFF[c],0,.003,.003)
vo=bp(vo,75);vo=vo+.25*bp(vo,2800,7500);p=np.sqrt(fftconvolve(vo[:,0]**2,np.ones(int(.12*SR))/int(.12*SR),'same').clip(1e-12));vo/=np.percentile(p,97);p/=np.percentile(p,97);th=np.percentile(p[p>.08],55);g=np.where(p>th,(p/th)**-.45,1);vo*=g[:,None];vo=np.tanh(vo*.33)*2.2;vo/=abs(vo).max()
# ---- music, as the chapters ask for it
def drums(s,e,bpm=132,db=0):
    b=60/bpm;t=s
    while t<e-.05:
        for h,v in((0,0),(.75,-5),(1.5,-3),(2,0),(2.5,-6),(3,-2),(3.5,-4)):
            if t+h*b<e:put(mu,tom,t+h*b,-9+v+db,pan=.25*np.sin(h*3),end=e+.3)
        for h in(0,2):
            if t+h*b<e:put(mu,kick,t+h*b,-5+db)
        t+=4*b
for q in MUS:
    k=q['kind'];s0,e0,db=q['t'],q['end'],q.get('db',0)
    if k=='drums':drums(s0,e0,q.get('bpm',132),db)
    elif k=='drone':put(mu,drone(e0-s0+.6,q.get('f',55)),s0,-16+db,.3,.4)
    elif k=='gong':put(mu,F('gong'),s0,-12+db)
    else:music(s0,e0,k,q.get('prog',['Am','F']),q.get('bpm',100),db)
# ---- the voice comes first: everything else steps back while somebody speaks
k=int(.09*SR);w=np.hanning(2*k);w/=w.sum();on=fftconvolve((p>.02).astype(float),w,'same').clip(0,1)[:,None]
fx=np.tanh(fx*.9)/.9;bed=fx*.62*10**(-on*8.5/20)+mu*.60*10**(-on*6.0/20)
# where the voice lives (300-4000 Hz) the bed always stays 14 dB under the word being said; the lows and the sparkle stay
from scipy.signal import sosfiltfilt
from scipy.ndimage import maximum_filter1d,uniform_filter1d
_f=butter(3,(260,4400),'band',fs=SR,output='sos');_H=48;_n=N//_H*_H
def _e(x,ms):e=(sosfiltfilt(_f,x,axis=0)[:_n]**2).mean(1).reshape(-1,_H).mean(1);return np.sqrt(uniform_filter1d(e,ms)+1e-12)
_v=maximum_filter1d(_e(vo*.80,60),260);_b=maximum_filter1d(_e(bed,40),60);_o=on[:_n:_H,0][:len(_v)]
_g=np.clip(_v*10**(-14/20)/_b,.05,1);_g=1-(1-_g)*np.clip(_o*3,0,1);_g=uniform_filter1d(_g,70);_g=np.interp(np.arange(N),np.arange(len(_g))*_H+_H/2,_g)[:,None]
_m=sosfiltfilt(_f,bed,axis=0);bed=bed-_m+_m*_g;out=vo*.80+bed
for q in(out,bed):q[:int(.004*SR)]*=np.linspace(0,1,int(.004*SR))[:,None];q[-int(.25*SR):]*=np.linspace(1,0,int(.25*SR))[:,None]
pk=abs(out).max();sf.write(sys.argv[2],out/pk*.9,SR);print('peak',round(pk,2))
if len(sys.argv)>3:# how far each line stands above the rest, 300-4000 Hz
    sf.write(sys.argv[3],bed/pk*.9,SR)
    f=butter(4,(300,4000),'band',fs=SR,output='sos');b=sosfilt(f,bed,axis=0);a=sosfilt(f,vo*.8,axis=0);E=lambda x:(x**2).mean()+1e-12
    for c,j in J:
        for i,l in enumerate(json.load(open(f'jumeau/voice/{c}/lines.json'))):
            i0,i1=int((OFF[c]+l['t'])*SR),int((OFF[c]+l['t']+l['dur'])*SR);W=int(.1*SR);D=[10*np.log10(E(a[k:k+W])/E(b[k:k+W])) for k in range(i0,max(i0+1,i1-W),W) if E(a[k:k+W])>.0004];q=100*np.mean(np.array(D or [99])<3);v=10*np.log10(E(a[i0:i1])/E(b[i0:i1]))
            if q>20 or v<8:print(f'chapter {c} line {i}: {v:.1f} dB above the rest, {q:.0f} % of it under 3 dB')
