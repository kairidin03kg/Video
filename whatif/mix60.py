# python3 mix60.py timeline.json out.wav : voice, effects and a drum bed made here, for the one-minute film
import json,sys,subprocess,numpy as np
T=json.load(open(sys.argv[1]));SR=48000;E=T['events'];S={s['name']:s for s in T['shots']};N=int(T['frames']/24*SR);t=np.arange(N)/SR;V='assets/voice60/'
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout;return np.frombuffer(r,'f4').reshape(-1,2).copy()
def filt(x,lo=0,hi=1e9):
    n=len(x);F=np.fft.rfftfreq(n,1/SR);g=1/(1+(F/hi)**4)*(1-1/(1+(F/max(lo,1e-6))**4) if lo else 1);return np.fft.irfft(np.fft.rfft(x,axis=0)*g[:,None],n,axis=0)
def rate(x,r):
    i=np.arange(0,len(x)-1,r);k=i.astype(int);f=(i-k)[:,None];return x[k]*(1-f)+x[k+1]*f
nz=lambda x:x/(abs(x).max()+1e-9)
fx=np.zeros((N,2));vo=np.zeros((N,2));mu=np.zeros((N,2));C={}
def f(n):
    if n not in C:C[n]=nz(load(f'assets/sfx/{n}.wav'))
    return C[n]
def put(b,x,s,db=0,fi=0,fo=.03,pan=0,end=None):
    if end is not None:x=x[:max(1,int((end-s)*SR))]
    x=x*10**(db/20);n=int(fi*SR)
    if n:x[:n]*=np.linspace(0,1,n)[:,None][:len(x)]
    n=min(int(fo*SR),len(x));x[-n:]*=np.linspace(1,0,n)[:,None];x=x*[1-max(pan,0),1+min(pan,0)];i=int(s*SR);x=x[max(0,-i):];i=max(i,0);x=x[:max(0,N-i)];b[i:i+len(x)]+=x
def hit(s,mat=(),big=1,sub=.8):
    put(fx,rate(f('boom'),sub),s,-1+20*np.log10(big));put(fx,rate(f('fist'),.9),s,-4+20*np.log10(big))
    for n,r,db in mat:put(fx,rate(f(n),r),s,db+20*np.log10(big))
a=lambda n:S[n]['t0'];z=lambda n:S[n]['t1']
# bed of wind; it drops out just before every big blow
w=f('wind');cf=int(.8*SR);L=w.copy()
while len(L)<N+SR:
    r=np.linspace(0,1,cf)[:,None];L=np.concatenate([L[:-cf],L[-cf:]*(1-r)+w[:cf]*r,w[cf:]])
gate=np.ones(N)
for k in('open','clash','catch','gong','hit','snap2'):gate[(t>E[k]-.13)&(t<E[k])]=.02
fx+=L[:N]*10**(-20/20)
# whips between chapters
for s in T['shots']:
    if s.get('whip'):put(fx,f('whip2'),s['t0']-.16,-8)
# opening
put(fx,rate(f('whooshlong'),1.7),a('open wide')+.35,-8,.2,.05,end=E['open']-.05);put(fx,f('whoosh'),E['open']-5/24,-5);put(fx,rate(f('boom'),1.2),E['open'],-7,fo=.2,end=E['open']+.28);put(fx,rate(f('riser')[::-1],2.2),E['open'],-9,.02,.1,end=E['open']+.6)
put(fx,rate(f('step'),.8),E['open']+2.2,-5);put(fx,rate(f('crack'),1.5),E['open']+2.2,-9)
# chair and lake
put(fx,f('creak'),E['snap']-.62,-8,.05,.05,end=E['snap']);put(fx,f('chair'),E['snap'],-2);put(fx,rate(f('crack2'),1.2),E['snap'],-6);hit(E['snap']+.16,[('stone',1.1,-9)],.65,1.0)
put(fx,rate(f('ice2'),1.0),E['ice']-.55,-7,.02,.1,end=E['ice']);put(fx,f('ice'),E['ice']-.45,-6);put(fx,f('ice'),E['ice'],-1);put(fx,rate(f('crack'),1.3),E['ice'],-6);put(fx,rate(f('splash'),.7),E['ice']+.12,0);put(fx,f('drops'),E['ice']+.25,-9,.05,.5,end=E['ice']+1.7);put(fx,rate(f('splash'),1.4),E['ice']+.82,-9)
# steps: every one of them on the frame where the heel lands
v5=T['voice'][5]-.25;R=1.75*.62
for k in range(0,20):
    s=v5+(k/2-.02)/R
    if a('road foot')-.02<=s<z('road top')-.03:put(fx,rate(f('step'),.7),s,-3);put(fx,rate(f('boom'),1.5),s,-9,fo=.2,end=s+.4);put(fx,rate(f('stone'),1.5),s,-13,fo=.2,end=s+.5)
for k in range(1,3):put(fx,rate(f('step'),1.2),a('tip')+.35*k,-14)
s=E['run'];ph=lambda q:1.6*q+1.7*(q**3-q**4*.5) if q<1 else 2.45+(q-1)*3.3
q=0;last=-1
while E['run']+q<z('rock smash'):
    n=int(ph(q)*2)
    if n!=last:put(fx,rate(f('step'),.85+.1*(n%2)),E['run']+q,-5,pan=.15*(1 if n%2 else -1));put(fx,rate(f('gravel'),1.4),E['run']+q,-19,fo=.1,end=E['run']+q+.22);last=n
    q+=1/240
put(fx,rate(f('whooshmid'),1.3),a('run side')-.1,-10,.15,.2,end=z('run side'));put(fx,rate(f('whooshmid'),1.5),a('run front'),-11,.1,.2,end=z('run front'));put(fx,f('whoosh'),E['smash']-5/24,-8);hit(E['smash'],[('rock',.8,-1),('crack',.8,-5),('stone',.9,-7)],.85);put(fx,f('gravel'),E['smash']+.1,-11,.03,.4,end=E['smash']+1.1)
# first guardian: his feet by the picture's own clock
def gsteps(name,m0,m1):
    A,B=a(name),z(name)
    for k in range(-12,1):
        tc=k/2/1.62
        if min(m0,m1)<=tc<max(m0,m1):s=A+(tc-m0)/(m1-m0)*(B-A);put(fx,rate(f('boom'),1.0),s,-5,fo=.2,end=s+.6);put(fx,rate(f('stone'),1.2),s,-9,fo=.2,end=s+.6)
gsteps('g1 wide',-1.9,-1.28);gsteps('g1 feet',-1.62,-1.07);gsteps('g1 face',-1.35,-.9);gsteps('converge',-.95,-.24)
put(fx,rate(f('creak'),.35),a('g1 face'),-9,.05,.2,end=z('g1 face'));put(fx,rate(f('whooshmid'),1.3),a('h1 run'),-9,.1,.2,end=z('h1 run'));put(fx,rate(f('riser'),1.3),E['clash']-1.35,-9,.2,.03,end=E['clash']-.10);put(fx,f('whoosh'),E['clash']-5/24,-6)
hit(E['clash'],[('rock',.7,-1),('crack',.75,-5),('stone',.8,-5)],1.0,.7);put(fx,filt(rate(f('gravel'),.4),0,420)*2,E['clash']+.12,-9,.1,.3,end=z('clash slow'));put(fx,rate(f('whooshlong'),1.4),a('fly')-.05,-8,.1,.1,end=E['land']-.03);hit(E['land'],[('stone',.7,-4)],.9,.65);put(fx,f('gravel'),E['land']+.1,-10,.03,.5,end=E['land']+1.6)
# second guardian and the bell
put(fx,rate(f('stone'),.6),a('g2 lift')+.1,-13,.1,.2);put(fx,rate(f('creak'),.5),a('g2 lift')+.35,-13,.1,.3);put(fx,rate(f('whooshlong'),2.4),E['throw']-.2,-5,.06,.05,end=E['catch']-.05);put(fx,f('whoosh'),E['catch']-5/24,-5)
def bell(s,g,r=1,d=2.6):
    n=int(d*SR);q=np.arange(n)/SR;x=sum(A*np.sin(2*np.pi*F0*r*q+p)*np.exp(-q/D) for F0,A,D,p in((98,1,1.6,0),(196.6,.8,1.1,1),(236,.6,.9,2),(294,.45,.7,.5),(394,.5,.6,1.3),(529,.35,.35,.2),(662,.25,.25,2.2),(1010,.2,.12,.7),(1560,.15,.06,1.1)));put(fx,nz(np.stack([x,np.roll(x,190)],1)),s,g,0,.3)
hit(E['catch'],[('stone',1.0,-8)],.8);bell(E['catch'],-6);put(fx,rate(f('slide'),1.2),E['catch']+.02,-7,.01,.35,end=E['catch']+.75)
put(fx,f('whoosh'),E['back']-.06,-4);put(fx,rate(f('whooshmid'),1.6),E['back'],-7,.02,.05,end=E['gong']-.03);hit(E['gong'],[('stone',.8,-5),('rock',.8,-4)],.95);bell(E['gong'],-2,1.0,3.2);hit(E['gong']+.66,[('gravel',1.0,-10)],.55,.8)
# day one hundred
s0=E['gong']+1.0
for k in range(0,40):
    s=s0+(k/2-.35)/1.02
    if a('n foot')-.02<=s<z('n whale')-.05:hit(s,[('stone',1.0,-8)],.55,.85);put(fx,rate(f('gravel'),1.3),s+.05,-17,.02,.2,end=s+.5)
k=filt(rate(f('creak'),.22),60,500);put(fx,k,a('n whale')+.15,-7,.3,.5)                       # the whale answers
put(fx,rate(f('slide'),.62),a('windup'),-14,.2,.3);put(fx,rate(f('creak'),.5),a('windup')+.4,-12,.1,.2);put(fx,rate(f('whooshlong'),1.55),E['hit']-1.4,-6,.25,.05,end=E['hit']-.07);put(fx,f('whoosh'),E['hit']-5/24,-5)
hit(E['hit'],[('crack',1,0),('crack2',1.15,-3)],1.12,.7);put(fx,rate(f('boom'),.5),E['hit'],-3);put(fx,filt(rate(f('gravel'),.35),0,420)*2.2,E['hit']+.14,-9,.1,.4,end=z('slow'));p=a('plough');put(fx,rate(f('slide'),.8),p,-5,.01,.4);put(fx,rate(f('boom'),.7),p,-8)
for d,r in((.32,1.2),(.55,1.5),(.71,1.8)):put(fx,rate(f('step'),r),p+d,-12)
put(fx,f('sip'),a('orbit2')+1.25,-11,.02,.1,end=z('orbit2')+.1)
# the chair
put(fx,rate(f('creak'),1.1),E['sit']+.55,-7,.05,.1);put(fx,rate(f('creak'),1.5),E['sit']+1.35,-12,.05,.05,end=E['snap2']-.15)
put(fx,f('chair'),E['snap2'],-1);put(fx,rate(f('crack2'),1.1),E['snap2'],-4);hit(E['snap2']+.16,[('stone',.8,-4)],1.05,.65);put(fx,f('gravel'),E['snap2']+.3,-13,.05,.6,end=E['snap2']+1.4);put(fx,f('sip'),E['tag']+.62,-10,.02,.1,end=E['tag']+1.5)
# drums and a low drone, made here: only where the film runs
rg=np.random.default_rng(3)
def drum(s,db,p=70,d=.32):
    n=int(d*SR*2);q=np.arange(n)/SR;x=np.sin(2*np.pi*(p*q+p*.9*(1-np.exp(-q*28))/28))*np.exp(-q/d*2.2)+.25*rg.normal(size=n)*np.exp(-q*70);put(mu,np.stack([x,x],1),s,db)
B=60/148/2
def beat(s,e,db,pat):
    n=int((e-s)/B);[drum(e-(n-i)*B,db+[-99,-7,0][pat[i%len(pat)]],64 if pat[i%len(pat)]==2 else 98) for i in range(n) if pat[i%len(pat)]]
P1=[2,0,1,1,2,0,1,0];P2=[2,1,1,2,1,1,2,1]
beat(a('run off'),E['smash']-.1,-15,P2);beat(E['smash']+.05,z('rock smash'),-15,P2);beat(a('g1 wide'),E['clash']-.16,-15,P2);beat(a('g2 lift'),E['throw']-.05,-17,P1);beat(a('windup'),E['hit']-.5,-17,P1);beat(a('road foot'),z('road top'),-22,P1)
def drone(s,e,db,fr=(49,73.6,98.3)):
    n=int((e-s)*SR);q=np.arange(n)/SR;en=np.minimum(1,np.minimum(q/.8,(e-s-q)/.35));x=sum(np.sin(2*np.pi*F0*q+.4*np.sin(q*2*np.pi*.21*i))+.35*np.sin(4*np.pi*F0*q) for i,F0 in enumerate(fr,1))*en;y=np.roll(x,400);put(mu,nz(np.stack([x,y],1)),s,db)
drone(a('g1 wide'),E['clash']-.12,-19);drone(a('g2 lift'),E['catch']-.12,-20,(55,82.5,110.4));drone(a('n foot'),E['hit']-.15,-18,(41.2,61.8,82.6));drone(a('see'),E['sit']+.6,-23,(65.4,98,130.9))
# voice
for i,s in enumerate(T['voice']):
    x=filt(nz(load(f'{V}{i}.wav')),75);put(vo,x/np.sqrt((x[abs(x[:,0])>.03]**2).mean())*.125,s,0,.004,.02)
fx=fx*gate[:,None]
sp=np.convolve((abs(vo[:,0])>.004).astype(float),np.ones(int(.16*SR))/int(.16*SR),'same');g=10**(-7*np.clip(sp*2,0,1)/20);D=(fx*.42+mu*.9)*g[:,None];worst=99
for i,s in enumerate(T['voice']):
    e=s+len(load(f'{V}{i}.wav'))/SR;m=(t>s)&(t<e);d=20*np.log10(np.sqrt((vo[m]**2).mean())/np.sqrt((D[m]**2).mean()))
    if d<9.5:c=np.clip(np.minimum(t-s+.12,e+.12-t)/.12,0,1);D*=(10**(-(9.5-d)*c/20))[:,None];d=9.5
    worst=min(worst,d)
print('voice above everything else by at least %.1f dB'%worst)
D=np.tanh(D/.5)*.5;M=vo+D;n=int(.3*SR);M[-n:]*=np.linspace(1,0,n)[:,None];M[:480]*=np.linspace(0,1,480)[:,None]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',sys.argv[2]],input=M.astype('f4').tobytes(),check=True)
