# python3 mix_gateau.py out.wav [t0 t1] : every sound of "Le gâteau" (60 s, no voice). Real recordings (gateau/son/SOURCES.md, jumeau/son/SOURCES.md), real music.
# dB are against one common level: each recording is first levelled by its loudest tenth of a second.
import sys,json,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000;TOT=60.0;N=int(TOT*SR);rg=np.random.default_rng(7)
def lib(f):s=open(f).read().split('\n');return s,lambda p:next(i for i,l in enumerate(s) if l.startswith(p))
s,ix=lib('mix_maman.py');exec('\n'.join(s[ix('def load('):ix("S={# name")]))
s,ix=lib('mix_jumeau.py');exec('\n'.join(s[ix('def lev('):ix('def motor(')]));exec('\n'.join(s[ix('def attaque('):ix('exec(open')]).replace('MZ[n]','MZ[n]'))
fx=np.zeros((N,2));am=np.zeros((N,2));mz=np.zeros((N,2));MZ={}
src=open('jumeau/son/commun.py').read();exec(src[:src.index('def cut(')])
NEW={'pun1':(.20,.50,45,8000),'pun2':(.28,.56,45,8000),'pun3':(0,.24,40,7000),'chu1':(.44,.86,35,6000),'chu2':(.44,1.05,35,6000),'chu3':(.60,1.05,35,6000),'thu1':(0,.42,28,4000),'thu2':(.14,.42,28,4000),
'met1':(.27,2.3,35,7000),'met2':(.02,1.15,35,7000),'met3':(.02,1.0,60,9000),'gun1':(0,.6,35,9000),'gun4':(.02,.62,60,9000),'raf1':(1.86,3.3,60,9000),'raf2':(6.86,8.4,60,9000),'raf3':(.58,1.9,60,9000),'coup1':(20.98,21.5,60,9000),
'exp1':(0,4.9,30,8000),'exp2':(0,4,30,8000),'exp3':(.09,2.6,30,8000),'imp1':(.26,1.0,150,9000),'imp2':(.08,.5,150,9000),'bou':(.16,.52,200,7000),'gasp':(.04,.52,250,9000),'rit1':(.10,1.55,250,9500),'rit2':(1.98,3.4,250,9500),'rit3':(3.4,5.6,250,9500),
'dou1':(1.36,1.95,500,12000),'dou2':(1.68,2.7,400,12000),'dou3':(3.2,3.5,500,12000),'vit1':(.98,2.2,120,11000),'vit2':(0,2.6,150,11000),'vit3':(0,4.0,300,10000),'allu':(0,.72,150,10000),'torch':(0,.4,60,5000),'gou':(.66,.86,300,9000),'gou2':(.94,1.12,300,9000),'clac':(.03,.16,300,9000),
'ah1':(.35,.72,120,8000),'ah2':(1.85,2.3,120,8000),'oh1':(.32,1.0,90,8000),'oh2':(3.58,4.2,90,8000),'eh1':(0,.45,120,8000),'eh2':(1.55,2.0,120,8000),'eh3':(3.95,4.5,120,8000),'hu1':(0,.5,100,8000),'hu2':(1.2,1.75,100,8000),'hu3':(2.62,3.0,100,8000),'lam':(.50,1.30,300,9000),'lam3':(.10,1.3,300,9000),'cla1':(0,.6,180,9500),'cla2':(0,.8,180,9500),'cla3':(0,.9,180,9500),'cla4':(.33,1.1,300,9500),'rac1':(1.45,3.0,180,5200),
'alarme':(0,2.72,250,6500),'sirene':(0,2.7,250,6000)}
FIL={'raf1':'gun2','raf2':'gun2','raf3':'gun3','coup1':'gun2','bou':'bou3','gasp':'gas1','rit1':'ri1','rit2':'ri3','rit3':'ri3','dou1':'dou1','dou2':'dou2','dou3':'dou1','vit1':'ver1','vit2':'ver2','vit3':'ver3','allu':'feu1','torch':'feu2','gou':'gou2','gou2':'gou2','clac':'sna1','ah1':'gru1','ah2':'gru1','oh1':'gru2','oh2':'gru2','eh1':'gru3','eh2':'gru3','eh3':'gru3','hu1':'gru4','hu2':'gru4','hu3':'gru4','lam':'lam1','lam3':'rac3','alarme':'sir3','sirene':'sir2'}
RN={}
def cut(n,r=1,d=None,a=0,lo=None,hi=None):
    if n in NEW:
        f=FIL.get(n,n);q=NEW[n]
        if f not in RN:RN[f]=load(f'assets/sfx/gateau/{f}.wav')
        x=RN[f];A,B,l,h=q[0]+a,q[1],lo or q[2],hi or q[3];B=min(B,A+d*r) if d else B;i0=max(0,int((A-.05)*SR));x=bp(x[i0:int(B*SR)],l,h)[int(A*SR)-i0:];return rate(np.concatenate([x,x[-1:],x[-1:]]),r) if r!=1 else x
    f,A,B,l,h=CL[n];return R(f,A+a,B if d is None else min(B,A+a+d*r),lo or l,hi or h,r)
def e(t,n,db,pan=0,r=1,end=None,w=0,fo=.10,fi=.003,d=None,a=0,lo=None,hi=None,b=None):
    x=cut(n,r,d,a,lo,hi);x=x/lev(x);x=room(x,.6,w) if w else x;put(fx if b is None else b,x,t,db,fi,fo,pan,end)
def sub(t,db,f0=95,f1=34,d=.55):x=gl(f0,f1,d,5);x=x+.35*np.tanh(3*x);put(fx,x/lev(x),t,db,.002,.12)
def z(n,a,t,end,db=0,fi=.02,fo=.5,snap=1,lo=None,hi=None,r=1):
    if n not in MZ:MZ[n]=load(f'assets/sfx/musique/{n}.mp3')
    a=attaque(n,a) if snap else a;x=MZ[n][int(a*SR):int((a+(end-t)*r+.2)*SR)];x=rate(x,r) if r!=1 else x;x=bp(x,lo,hi) if lo or hi else x;m=(x**2).mean(1);k=int(.4*SR);l=np.sqrt(np.percentile(fftconvolve(m,np.ones(k)/k,'same').clip(1e-12),85));put(mz,x/l,t,db,fi,fo,0,end)
def lieu(n,t,end,db,fi=.35,fo=.35,s=0,lo=None,hi=None,r=1):
    a,b,l,h=AMB[n];x=R(n,a,b,lo or l,hi or h,r);x=np.roll(x,-int(s*SR),0);put(am,(lambda q:q/lev(q))(wide(loop(x,end-t))),t,db,fi,fo,0,end)
exec('\n'.join(l for l in src.split('\n') if l.startswith('AMB=')));k=src.index('def loop(');exec(src[k:src.index('def lieu(')])
def pas(t0,t1,per,db,n=('marche','marche2'),pan=0,r=.92,w=.12,grow=0):# bare feet
    t=t0;i=0
    while t<t1:e(t,n[i%len(n)],db+rg.uniform(-1.5,1)+grow*(t-t0)/(t1-t0),pan,r*rg.uniform(.94,1.06),w=w);t+=per;i+=1
PIED=json.load(open('gateau/son/pieds.json'))# [second, who, foot, speed of fall m/s]: every moment a foot really lands in the picture (gateau/mouv/pieds.py)
def pieds(t0,t1,db,n=('marche','marche2'),who='zi',pan=0,r=.92,w=.14,grow=0,gap=.06):
    q=-9
    for i,(t,k,f,v) in enumerate(p for p in PIED if p[1]==who and t0<=p[0]<=t1):
        if t-q>gap:q=t;e(max(t0,t-.004),n[i%len(n)],db+min(2.5,max(-3,2.2*np.log2(max(.2,v)/1.6)))+rg.uniform(-.7,.7)+grow*(t-t0)/(t1-t0),pan+(-.06 if f=='L' else .06),r*rg.uniform(.95,1.05),w=w)
FR={'mz':mz,'fx':fx,'am':am}
exec(open('gateau/son/film.py').read())
def comp(x,th,ra):m=np.sqrt(fftconvolve((x**2).mean(1),np.hanning(int(.06*SR))/np.hanning(int(.06*SR)).sum(),'same').clip(1e-12));g=np.where(m>th,(m/th)**(1/ra-1),1);return x*g[:,None]
# the music steps back a little under the loudest things
m=np.sqrt(fftconvolve((fx**2).mean(1),np.hanning(int(.25*SR))/np.hanning(int(.25*SR)).sum(),'same').clip(1e-12));mz*=(1/(1+.45*(m/.9)))[:,None]
def shelf(x,f,db):lo=bp(x,None,f,1);return x+(10**(db/20)-1)*lo
def limit(x,c,look=.004,rel=.09):# peaks are turned down a little before they come, never cut
    from scipy.ndimage import maximum_filter1d,uniform_filter1d
    from scipy.signal import resample_poly
    up=abs(resample_poly(x,4,1,axis=0)).max(1);p=up[:len(up)//4*4].reshape(-1,4).max(1)[:len(x)];k=int(look*SR);g=np.minimum(1,c/np.maximum(maximum_filter1d(p,2*k+1),1e-9));g=-maximum_filter1d(-g,k);r=int(rel*SR);h=g.copy();a_=np.exp(-1/r);L_=1.0;o=np.empty_like(h)
    for i,v in enumerate(h.tolist()):L_=v if v<L_ else 1-(1-L_)*a_ if 1-(1-L_)*a_<v else v;o[i]=L_
    return x*uniform_filter1d(o,k)[:,None]
out=shelf(comp(fx,1.0,2.4)+am+mz,130,-4.5);out=bp(out,30);out=comp(out*.16,.16,1.7)
# -14 LUFS, true peaks at -1.2 dB
def lufs(x):sf.write(sys.argv[1],x,SR,subtype='FLOAT');r=subprocess.run(['ffmpeg','-hide_banner','-i',sys.argv[1],'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1];return float(r.split('I:')[1].split()[0]),r
G=0
for _ in range(3):y=limit(out*10**(G/20),.87);i,r=lufs(y);G+=-14-i
out=limit(out*10**(G/20),.87)
out[:240]*=np.linspace(0,1,240)[:,None];out[-1200:]*=np.linspace(1,0,1200)[:,None]
i,r=lufs(out);print(' '.join(r.split()));q=int(SR)
E_=lambda x:' '.join(f'{20*np.log10(np.sqrt((x[i*q:(i+1)*q]**2).mean())+1e-6):4.0f}' for i in range(60))
print('all  ',E_(out));print('music',E_(mz*.16));print('fx   ',E_(fx*.16))
