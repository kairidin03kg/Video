# python3 mix_jumeau.py workdir out.wav [bed.wav] [chapters, e.g. 1 or 1,2,3] : voice, effects and music of the twin film.
# What is heard, and when, is written in jumeau/son/cN.py; the recordings are listed in jumeau/son/SOURCES.md.
# The voice is one recording, jumeau/voice/film.wav, cut by jumeau/voice/film.json.
import json,sys,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
FJ=json.load(open('jumeau/voice/film.json'));CH_=[int(c) for c in(sys.argv[4] if len(sys.argv)>4 else '1').split(',')];SR=48000;rg=np.random.default_rng(7)
START={int(k):v/24 for k,v in FJ['start'].items()};START[max(START)+1]=FJ['end']/24;J=[];OFF={};n=0
for c in CH_:
    j={'frames':(FJ['start'].get(str(c+1)) or FJ['end'])-FJ['start'][str(c)]};OFF[c]=n;n+=j['frames']/24;J.append((c,j))
TOT=n;N=int(TOT*SR)
def lib(f):s=open(f).read().split('\n');return s,lambda p:next(i for i,l in enumerate(s) if l.startswith(p))
fx=np.zeros((N,2));mu=np.zeros((N,2));vo=np.zeros((N,2))
s,ix=lib('mix_maman.py');exec('\n'.join(s[ix('def load('):ix("S={# name")]));exec('\n'.join(s[ix('def hz('):ix('v=lambda c')]))
s,ix=lib('mix_fight.py');exec('\n'.join(s[ix('bn=lambda'):ix('def saw(')+1]));exec('\n'.join(s[ix('def boom('):ix('def plip(')]));exec(s[ix('def rise(')])

# ---- real recordings. A sound is levelled by its loudest tenth of a second, so that dB in the score means dB against the voice
def lev(x):k=int(.1*SR);m=(x**2).mean(1);return np.sqrt(fftconvolve(m,np.ones(k)/k,'same').max()+1e-12) if len(x)>k else np.sqrt(m.mean()+1e-12)
RC={};PLACE=('mer','ressac','pluie','poele','moteur','torche','long','gravats','explose','foule')
def clean(x,w=2048):# the hiss of the room it was recorded in: what is there in the quietest tenth of the recording is taken away everywhere
    from scipy.signal import stft,istft
    if len(x)<w*4:return x
    o=[]
    for c in x.T:
        _,_,z=stft(c,SR,nperseg=w,noverlap=w*3//4);m=abs(z);fl=np.percentile(m,10,axis=1)[:,None]*1.9;g=np.clip((m-fl)/(m+1e-12),.06,1);g=(g+np.roll(g,1,1)+np.roll(g,-1,1))/3;_,y=istft(z*g,SR,nperseg=w,noverlap=w*3//4);y=y[:len(c)];o.append(np.pad(y,(0,len(c)-len(y))))
    return np.stack(o,1)
def R(n,a=0,b=None,lo=None,hi=None,r=1):
    if n not in RC:RC[n]=load(f'assets/sfx/vrai/{n}.wav') if n in PLACE else clean(load(f'assets/sfx/vrai/{n}.wav'))
    x=RC[n];i0,i1=max(0,int((a-.05)*SR)),len(x) if b is None else int(b*SR);x=bp(x[i0:i1],lo,hi)[int(a*SR)-i0:];return rate(np.concatenate([x,x[-1:],x[-1:]]),r) if r!=1 else x
def wide(x,d=.61):# one recording read twice, so that a place surrounds the listener
    k=int(d*SR)%max(1,len(x));y=np.concatenate([x[k:],x[:k]]);q=int(.05*SR);j=len(x)-k;y[j-q:j]*=np.linspace(1,0,q)[:,None];y[j:j+q]*=np.linspace(0,1,q)[:,None];m=x.mean(1);z=y.mean(1);return np.stack([m+.35*z,z+.35*m],1)
def room(x,d=.45,m=.16):return verb(x,d,m)
def motor(pts):# the outboard: its own recording, driven at a changing speed
    d=pts[-1][0]+.3;t=np.arange(int(d*SR))/SR;v=np.interp(t,*zip(*pts));o=0
    for n,g in(('moteur',1),):
        x=R(n,.1,None,55,6000);x=x/lev(x);y=np.concatenate([x,x]);k=int(.2*SR);f=np.linspace(0,1,k)[:,None];y=np.concatenate([x[:-k],x[-k:]*(1-f)+x[:k]*f,x[k:]]);i=np.cumsum(v)%(len(y)-2);j=i.astype(int);o=o+g*(y[j]+(y[j+1]-y[j])*(i-j)[:,None])
    return o
BOOM=L((0,F('boom'),0),(0,boom(110,.7,5),-1))
def heart():return L((0,gl(78,46,.16,16),0),(.27,gl(70,42,.18,15),-4))
am=np.zeros((N,2));fr=np.zeros((N,2));mz=np.zeros((N,2));MUS=[];MZ={}
def attaque(n,a,w=.7):# the nearest strong attack of the music, so that it comes in on the picture
    x=MZ[n].mean(1);i0=max(0,int((a-w)*SR));y=x[i0:int((a+w)*SR)];k=int(.01*SR);m=len(y)//k;q=np.log10((y[:m*k].reshape(m,k)**2).mean(1)+1e-7);d=q[4:]-q[:-4];return (i0+max(0,int(d.argmax())+2)*k)/SR if m>8 else a
exec(open('jumeau/son/commun.py').read())
for c,j in J:
    o=OFF[c];LEN=j['frames']/24
    def S(t,x,db,end=None,pan=0,fi=.006,fo=.06,b=None):put(fx if b is None else b,x/lev(x),o+t,db,fi,fo,pan,None if end is None else o+end)
    def V(t,x,db,end=None,pan=0,fi=.004,fo=.2):S(t,x,db,end,pan,fi,fo,fr)
    def B(t,x,db,end=None,pan=0,fi=.15,fo=.15):S(t,x,db,end,pan,fi,fo,am)
    def M(kind,t,end,**q):MUS.append({'kind':kind,'t':o+t,'end':o+end,**q})
    def z(n,a,t,end,db=0,fi=.02,fo=.5,snap=1,lo=None,hi=None):# real music from its second a, levelled by its own loud moments
        if n not in MZ:MZ[n]=load(f'assets/sfx/musique/{n}.mp3')
        a=attaque(n,a) if snap else a;x=MZ[n][int(a*SR):int((a+end-t+.1)*SR)];x=bp(x,lo,hi) if lo or hi else x;m=(x**2).mean(1);k=int(.4*SR);l=np.sqrt(np.percentile(fftconvolve(m,np.ones(k)/k,'same').clip(1e-12),85));put(mz,x/l,o+t,-15+db,fi,fo,0,o+end)
    exec(open(f'jumeau/son/c{c}.py').read())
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
# ---- four layers behind the voice: laughs (fr), what happens (fx), the place (am), the music (mu). Where the voice lives (260-4400 Hz)
# each stays its own distance under the word being said; in the gaps, and in the lows, they come through as they are
from scipy.signal import sosfiltfilt
from scipy.ndimage import maximum_filter1d,uniform_filter1d
k=int(.09*SR);w=np.hanning(2*k);w/=w.sum();on=fftconvolve((p>.02).astype(float),w,'same').clip(0,1)[:,None]
vo*=.8;VL=np.percentile(np.sqrt(fftconvolve((vo**2).mean(1),np.ones(int(.1*SR))/int(.1*SR),'same').clip(1e-12)),95);fx*=VL;am*=VL;fr*=VL;mz*=VL
_f=butter(3,(260,4400),'band',fs=SR,output='sos');_H=48;_n=N//_H*_H
def _e(x,ms):e=(sosfiltfilt(_f,x,axis=0)[:_n]**2).mean(1).reshape(-1,_H).mean(1);return np.sqrt(uniform_filter1d(e,ms)+1e-12)
_v=maximum_filter1d(_e(vo,60),260);_o=on[:_n:_H,0][:len(_v)]
def under(x,duck,gap):
    x=x*10**(-on*duck/20);b=maximum_filter1d(_e(x,40),60);g=np.clip(_v*10**(-gap/20)/b,.05,1);g=1-(1-g)*np.clip(_o*3,0,1);g=np.interp(np.arange(N),np.arange(len(g))*_H+_H/2,uniform_filter1d(g,70))[:,None];m=sosfiltfilt(_f,x,axis=0);return x-m+m*g
fr=under(fr,0,6);fx=under(fx,0,7.5);am=under(am,3,12);mu=under(mu*.60,5,16);mz=under(mz,4,14.5);bed=under(fr+fx+am+mu+mz,2,9.5);out=vo+bed
FE=.04 if __import__('os').environ.get('SEG') and CH_[-1]!=13 else .25
for q in(out,bed):q[:int(.004*SR)]*=np.linspace(0,1,int(.004*SR))[:,None];q[-int(FE*SR):]*=np.linspace(1,0,int(FE*SR))[:,None]
import os
pk=1.8 if os.environ.get('SEG') else abs(out).max();sf.write(sys.argv[2],out/pk*.9,SR,subtype='FLOAT' if os.environ.get('SEG') else None)# SEG: one chapter of a longer film, at the level all chapters share;print('peak',round(pk,2))
if len(sys.argv)>3:# how far each line stands above the rest, 300-4000 Hz
    sf.write(sys.argv[3],bed/pk*.9,SR)
    f=butter(4,(300,4000),'band',fs=SR,output='sos');b=sosfilt(f,bed,axis=0);a=sosfilt(f,vo,axis=0);E=lambda x:(x**2).mean()+1e-12
    for c,j in J:
        for i,l in enumerate(json.load(open(f'jumeau/voice/{c}/lines.json'))):
            i0,i1=int((OFF[c]+l['t'])*SR),int((OFF[c]+l['t']+l['dur'])*SR);W=int(.1*SR);D=[10*np.log10(E(a[k:k+W])/E(b[k:k+W])) for k in range(i0,max(i0+1,i1-W),W) if E(a[k:k+W])>.0004];q=100*np.mean(np.array(D or [99])<3);v=10*np.log10(E(a[i0:i1])/E(b[i0:i1]))
            if q>25 or v<6:print(f'chapter {c} line {i}: {v:.1f} dB above the rest, {q:.0f} % of it under 3 dB')
