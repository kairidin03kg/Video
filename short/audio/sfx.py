import numpy as np, wave
SR=48000; T=30; N=SR*T
rng=np.random.default_rng(7)
def t(n): return np.arange(n)/SR
def noise(n): return rng.standard_normal(n)
def lp(x,a):  # one-pole lowpass, a in (0,1)
    y=np.empty_like(x); s=0.0
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
def bp(x,lo,hi): return lp(x,hi)-lp(x,lo)
def env(n,a,d):
    e=np.ones(n); A=int(a*SR); e[:A]=np.linspace(0,1,A) if A else 1
    e*=np.exp(-np.maximum(0,np.arange(n)-A)/(d*SR)); return e
fx=np.zeros(N); mus=np.zeros(N)
def put(buf,x,sec,g=1.0):
    i=int(sec*SR); x=x[:max(0,N-i)]; buf[i:i+len(x)]+=g*x
def read(p):
    w=wave.open(p); a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768; return a
# whoosh: noise with sweeping band
def whoosh(d=0.35):
    n=int(d*SR); x=noise(n); k=np.sin(np.linspace(0,np.pi,n))**2
    a=0.02+0.25*k; y=np.empty(n); s1=s2=0
    for i in range(n): s1+=a[i]*(x[i]-s1); s2+=0.01*(s1-s2); y[i]=s1-s2
    return y*k*2.2
cuts=[1.8,3.8,6.5,8.2,10,11.2,15.2,17.2,19.0,22,26]
for c in cuts:
    if c!=19.0: put(fx,whoosh(),c-0.18,0.5)
# pour glug
n=int(1.0*SR); tt=t(n); glug=np.sin(2*np.pi*(180+60*np.sin(2*np.pi*7*tt))*tt)*(0.5+0.5*np.sin(2*np.pi*7*tt))**3
put(fx,glug*env(n,0.05,0.8)*0.35+bp(noise(n),0.05,0.3)*0.15*env(n,0.05,0.8),6.6)
# match strike
def strike():
    n=int(0.45*SR); return bp(noise(n),0.08,0.6)*env(n,0.005,0.12)*1.2
put(fx,strike(),8.3); put(fx,strike(),17.55)
# fizzle hiss (weak, dying)
n=int(1.1*SR); put(fx,bp(noise(n),0.3,0.9)*env(n,0.05,0.35)*0.35*(1+0.6*np.sin(2*np.pi*13*t(n))),8.45)
# sad trombone-ish "wah wah" after fizzle
for k,(f0,st) in enumerate([(233,9.55),(220,9.85),(207,10.2)]):
    n=int((0.3 if k<2 else 0.7)*SR); tt=t(n); f=f0*(1-0.03*tt*(k==2))
    s=sum(np.sin(2*np.pi*f*h*tt)/h for h in range(1,6))*env(n,0.02,0.4)*(1+0.3*np.sin(2*np.pi*6*tt))
    put(fx,s,st,0.12)
# sword shing
n=int(0.8*SR); tt=t(n); shing=sum(np.sin(2*np.pi*f*tt) for f in (3200,4410,5870))*env(n,0.003,0.25)/3+bp(noise(n),0.3,0.95)*env(n,0.001,0.05)
put(fx,shing,11.95,0.35)
# running footsteps, fast
for i,s in enumerate(np.arange(12.2,15.1,0.11)):
    n=int(0.06*SR); put(fx,lp(noise(n),0.08)*env(n,0.001,0.015)*2.5,s,0.6 if i%2 else 0.45)
# fuse sizzle 17.7-19.0 crescendo
n=int(1.3*SR); put(fx,bp(noise(n),0.35,0.95)*np.linspace(0.15,0.6,n)*(1+0.5*np.sin(2*np.pi*23*t(n))),17.7)
# BOOM
n=int(3.0*SR); tt=t(n)
boom=lp(noise(n),0.02)*env(n,0.002,0.9)*6 + np.sin(2*np.pi*(55*np.exp(-tt*1.5)+28)*tt)*env(n,0.002,0.7)*0.9 + bp(noise(n),0.1,0.7)*env(n,0.001,0.25)*1.2
put(fx,boom,19.0,1.0)
# debris clatter
for s in np.arange(19.6,21.2,0.13)+rng.uniform(0,0.08,13):
    n=int(0.08*SR); put(fx,bp(noise(n),0.2,0.8)*env(n,0.001,0.02),s,0.25*rng.uniform(0.4,1))
# ding on "proof"
for st in (22.72,24.64):
    n=int(1.0*SR); tt=t(n); put(fx,(np.sin(2*np.pi*1568*tt)+0.4*np.sin(2*np.pi*3136*tt))*env(n,0.002,0.35),st,0.18)
# final whoosh run
put(fx,whoosh(0.5),27.8,0.5)
# ---- MUSIC: pirate jig, D minor, 6/8 at 140 bpm (eighth = 60/140/2)
e8=60/140/2*1.0
def pluck(f,d,g=1):
    n=int(d*SR); tt=t(n); s=(np.sin(2*np.pi*f*tt)+0.5*np.sin(2*np.pi*2*f*tt)+0.25*np.sin(2*np.pi*3*f*tt))*env(n,0.004,d*0.35); return s*g
D,E,F,G,A,Bb,C,C2,D2=293.66,329.63,349.23,392.0,440.0,466.16,523.25,554.37,587.33
mel=[D2,A,F,A,D2,A, C,G,E,G,C,G, Bb,F,D,F,Bb,F, A,E,C2,E,A,E]
bass=[73.42,65.41,58.27,55.0]
k=0; s=0.0
while s<T:
    put(mus,pluck(mel[k%len(mel)],e8*1.6,0.18),s)
    if k%6==0: put(mus,pluck(bass[(k//6)%4],e8*5,0.5),s); put(mus,lp(noise(int(0.12*SR)),0.05)*env(int(0.12*SR),0.001,0.03)*1.5,s)
    if k%6==3: put(mus,bp(noise(int(0.1*SR)),0.2,0.8)*env(int(0.1*SR),0.001,0.03)*0.4,s)
    k+=1; s+=e8
# music cuts out for the beat before the boom, returns bigger after
m_env=np.ones(N); tt=np.arange(N)/SR
m_env[(tt>18.55)&(tt<19.0)]=0; m_env[(tt>=19.0)&(tt<21.0)]=np.clip((tt[(tt>=19.0)&(tt<21.0)]-19.0)/2,0,1)
# duck under voice
v=read('voice.wav'); v=np.pad(v,(0,max(0,N-len(v))))[:N]
venv=lp(np.abs(v),0.0008); duck=1-0.55*np.clip(venv/0.05,0,1)
mix=v*1.0 + fx*0.8 + mus*m_env*duck*0.55
mix[-int(0.6*SR):]*=np.linspace(1,0,int(0.6*SR))
mix/=np.max(np.abs(mix))*1.08
w=wave.open('mix.wav','w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
print('ok')
