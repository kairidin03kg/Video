import json,sys,subprocess,numpy as np
T=json.load(open(sys.argv[1]));SR=48000;E=T['events'];S={s['name']:s for s in T['shots']};N=int(T['frames']/24*SR)
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout;return np.frombuffer(r,'f4').reshape(-1,2).copy()
def lp(x,fc):
    n=len(x);F=np.fft.rfftfreq(n,1/SR);return np.fft.irfft(np.fft.rfft(x,axis=0)*(1/(1+(F/fc)**4))[:,None],n,axis=0)
def rate(x,r):
    i=np.arange(0,len(x)-1,r);k=i.astype(int);f=(i-k)[:,None];return x[k]*(1-f)+x[k+1]*f
def nz(x,pk=1):return x/(abs(x).max()+1e-9)*pk
fx=np.zeros((N,2));vo=np.zeros((N,2))
def put(b,x,t,db=0,fi=0,fo=.03,pan=0,end=None):
    x=x*10**(db/20)
    if end:x=x[:int((end-t)*SR)]
    x=x.copy();n=int(fi*SR)
    if n:x[:n]*=np.linspace(0,1,n)[:,None]
    n=min(int(fo*SR),len(x));x[-n:]*=np.linspace(1,0,n)[:,None]
    x=x*[1-max(pan,0),1+min(pan,0)];s=int(t*SR);x=x[max(0,-s):];s=max(s,0);x=x[:N-s];b[s:s+len(x)]+=x
f=lambda n:nz(load(f'assets/sfx/{n}.wav'));H=E['hit'];K=E['stamp']
w=f('wind');cf=int(.8*SR);L=w.copy()
while len(L)<N+SR:
    r=np.linspace(0,1,cf)[:,None];L=np.concatenate([L[:-cf],L[-cf:]*(1-r)+w[:cf]*r,w[cf:]])
L=L[:N];env=np.ones(N);t=np.arange(N)/SR;env[(t>H-.16)&(t<H)]=.03;env[(t>=H)&(t<S['slow']['t1'])]=.25
fx+=L*env[:,None]*10**(-17/20)
put(fx,rate(f('slide'),.62),S['windup']['t0']-.1,-15,.2,.3)            # stone grinding as it winds up
put(fx,rate(f('whooshlong'),1.55),H-1.55,-7,.25,.05,end=H-.06)          # the shot with the staff
put(fx,f('whoosh'),H-5/24,-6)
for n,db,r in(('boom',0,.8),('boom',-3,.55),('fist',-3,.9),('crack',-1,1),('crack2',-4,1.15)):put(fx,rate(f(n),r),H,db)
s0,s1=H+.14,S['slow']['t1'];put(fx,lp(rate(f('gravel'),.35),420)*2.2,s0,-9,.1,.4,end=s1)   # slow motion: only the low part
put(fx,lp(rate(f('whooshmid'),.8),500)*2,s0+.2,-10,.3,.4,end=s1+.2)
p=S['plough'];put(fx,rate(f('slide'),.8),p['t0'],-5,.01,.5);put(fx,rate(f('gravel'),.9),p['t0'],-13,.05,.6,end=p['t1']+.3);put(fx,rate(f('boom'),.7),p['t0'],-9)
for a,r in((.32,1.2),(.55,1.5),(.71,1.8)):put(fx,rate(f('step'),r),p['t0']+a,-12,pan=.3)     # pieces landing one by one
put(fx,rate(f('stone'),.7),S['stump']['t0']+.25,-17,.02,.3)
q=S['sip'];put(fx,f('sip'),q['t0']+.38,-9,.02,.1,end=q['t0']+1.25)
for n,db,r in(('boom',-2,.9),('stone',-2,.9),('fist',-6,.75)):put(fx,rate(f(n),r),K,db)
put(fx,rate(f('gravel'),1.1),K+.12,-14,.05,.8,end=K+1.8)
for i,v in enumerate(T['voice']):
    x=nz(load(f'assets/voice/{i+1}.wav'));put(vo,x/np.sqrt((x[abs(x[:,0])>.03]**2).mean())*.12,v,0,.004,.02)
# duck everything 8 dB under speech, then keep it 9+ dB below the voice
a=np.convolve((abs(vo[:,0])>.004).astype(float),np.ones(int(.18*SR))/int(.18*SR),'same');g=10**(-8*np.clip(a*2,0,1)/20)
fx*=.42;D=fx*g[:,None]
for i,v in enumerate(T['voice']):
    e=v+len(load(f'assets/voice/{i+1}.wav'))/SR;m=(t>v)&(t<e);d=20*np.log10(np.sqrt((vo[m]**2).mean())/np.sqrt((D[m]**2).mean()));
    if d<10:
        c=np.clip(np.minimum(t-v+.12,e+.15-t)/.12,0,1);D*=(10**(-(10-d)*c/20))[:,None];d=10
    print('line',i+1,'voice above the rest by %.1f dB'%d)
M=vo+D;M[:int(.02*SR)]*=np.linspace(0,1,int(.02*SR))[:,None];n=int(.35*SR);M[-n:]*=np.linspace(1,0,n)[:,None]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',sys.argv[2]],input=M.astype('f4').tobytes(),check=True)
