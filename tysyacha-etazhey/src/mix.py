import json,numpy as np,soundfile as sf,subprocess
from scipy.signal import fftconvolve,butter,sosfilt
P='/tmp/claude-0/s/112593970080/scratchpad/film/';SR=48000;B=json.load(open(P+'vo/dmitri.json'));vo,_=sf.read(P+'vo/final.wav');N=len(vo);D=N/SR
c=lambda i:B[i][1];e=lambda i:B[i][2];R=np.random.default_rng(4);db=lambda x:10**(x/20)
mus=np.zeros((N+SR*4,2));fx=np.zeros((N+SR*4,2))
def put(b,x,t,g=0,pan=0):
    i=max(0,int(t*SR));x=x[:len(b)-i]*db(g);b[i:i+len(x),0]+=x*min(1,1-pan);b[i:i+len(x),1]+=x*min(1,1+pan)
T=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=None,hi=None):
    if lo:x=sosfilt(butter(2,lo,'highpass',fs=SR,output='sos'),x)
    if hi:x=sosfilt(butter(2,hi,'lowpass',fs=SR,output='sos'),x)
    return x
f=lambda m:440*2**((m-69)/12)
def piano(m,d=3.2,v=1):
    t=T(d);F=f(m);x=sum(np.sin(2*np.pi*F*k*np.sqrt(1+.0004*k*k)*t)*np.exp(-t*(1.0+.55*k)*(F/260)**.35)/k**1.55 for k in range(1,9));x*=np.minimum(1,t/.004)
    h=filt(R.normal(size=len(t)),300,2500)*np.exp(-t*90)*.10;return (x+h)*.16*v*np.minimum(1,(d-t)/.15)
def pad(ms,d,v=1,hi=1200):
    t=T(d);x=np.zeros(len(t))
    for m in ms:
        for q in(-.07,0,.08):
            F=f(m+q);x+=sum(np.sin(2*np.pi*F*k*t+R.uniform(0,6))/k**1.3 for k in range(1,7))
    return filt(x,60,hi)*.018*v*np.clip(t/min(1.2,d/3),0,1)*np.clip((d-t)/min(1.2,d/3),0,1)
def boom(v=1,d=1.6,F=62):
    t=T(d);x=np.sin(2*np.pi*(F*t*.55+F*.09*(1-np.exp(-t*9))*1.2))*np.exp(-t*3.6);n=filt(R.normal(size=len(t)),40,900)*np.exp(-t*8)*1.1;return np.tanh((x*1.3+n*.8)*1.6)*.7*v
def crumble(d=1.6,v=1):
    t=T(d);x=np.zeros(len(t))
    for _ in range(46):
        i=int(R.beta(1.1,3)*d*.85*SR);l=int(R.uniform(.01,.05)*SR);g=filt(R.normal(size=l),R.uniform(200,900),R.uniform(1500,4500))*np.exp(-np.arange(l)/(l*.25))*R.uniform(.2,1);x[i:i+l]+=g[:len(x)-i]
    return x*.35*v*np.exp(-t*1.1)
def whoosh(d=.5,v=1,lo=300,hi=3000):
    t=T(d);return filt(R.normal(size=len(t)),lo,hi)*np.sin(np.pi*t/d)**2*.35*v
def shimmer(v=1,base=84):
    x=np.zeros(int(1.6*SR))
    for i in range(16):
        t=T(.7);n=np.sin(2*np.pi*f(base+R.choice([0,2,4,7,9,12,14,16]))*t)*np.exp(-t*7)*.06*v;j=int((i*.045+R.uniform(0,.03))*SR);x[j:j+len(n)]+=n
    return x
def tick(F=1800,d=.05,v=1):t=T(d);return np.sin(2*np.pi*F*t)*np.exp(-t*90)*.3*v
def drum(v=1):t=T(.4);return np.sin(2*np.pi*(52*t+7*(1-np.exp(-t*30))))*np.exp(-t*10)*.6*v
# ---- music
def arp(t0,t1,seq,st,v=1,d=2.4):
    i=0;t=t0
    while t<t1-.05:
        m=seq[i%len(seq)]
        if m:put(mus,piano(m,d,v*(1 if i%4==0 else .72)),t,0,.25*np.sin(i*1.7))
        i+=1;t+=st
def pulse(t0,t1,st,v=1):
    t=t0;i=0
    while t<t1-.02:put(mus,drum(v*(1 if i%4==0 else .6)),t);put(mus,filt(R.normal(size=2400),4000)*np.exp(-np.arange(2400)/500)*.05*v,t+st/2,0,.3);t+=st;i+=1
pulse(0,1.1,.275,1);put(mus,pad([33,45,48,52],3.9,1.3,700),0)
put(mus,piano(57,3,.8),1.2);put(mus,piano(64,3,.6),2.3)
arp(c(2)-.1,c(4)-.1,[57,64,69,72,55,62,67,71],.40,.8);put(mus,pad([45,52,57],2.2),c(2)-.1);put(mus,pad([43,50,55],2.2),c(2)+1.6)
arp(c(4)-.1,c(7)-.1,[53,None,60,None,57,None,64,None],.42,.75);put(mus,pad([41,53,57],3.9,.9),c(4)-.1)
arp(c(7)-.1,c(12)-.1,[48,55,60,64,67,64,60,55,43,50,55,59,62,59,55,50],.29,.72);put(mus,pad([48,55,64],3.6,.9),c(7));put(mus,pad([43,55,59],3.6,.9),c(9)+.4)
arp(c(12)-.1,c(14)-.1,[45,52,57,60,64,60,57,52],.29,.75);put(mus,pad([45,57,60],3.0,1),c(12)-.1)
pulse(c(14)-.1,c(18)-.05,.30,.9);put(mus,pad([33,45,46],6.3,2.0,500),c(14)-.1);put(mus,pad([57,58,64],3.2,.8,1500),c(16)-.1)
# silence for the closed eyes, only a heartbeat
for t in(c(18)+.15,c(18)+.75):put(mus,drum(.55),t);put(mus,drum(.35),t+.16)
pulse(e(20)+.05,e(20)+.70,.15,.8)
put(mus,pad([45,52,57,64],2.6,1.2),e(21)-.2);arp(e(21)+.1,c(22)-.05,[57,64,69],.28,.8)
arp(c(22)-.1,c(26)-.2,[53,60,65,69,72,69,65,60,52,59,64,68,71,68,64,59],.25,.78);put(mus,pad([41,53,60],2.6,1.1),c(22)-.1);put(mus,pad([40,52,59],2.6,1.1),c(24)-.1)
for i,(m,dt) in enumerate([(57,0),(64,.9),(60,1.8),(59,2.7),(52,3.6),(57,4.3)]):put(mus,piano(m,3.6,.8),c(26)-.1+dt)
put(mus,pad([33,45],4.9,.9,500),c(26)-.1)
put(mus,pad([33,40,45],3.6,1.5,600),c(29)-.1)
for m,dt in[(69,0),(67,.55),(64,1.1),(60,1.65)]:put(mus,piano(m,3.2,.75),c(30)-.05+dt)
put(mus,pad([41,53,57,60,65],2.6,1.5,2200),c(31)-.15)
W=c(32)-.25;L=D-W
ch=[([48,55,60,64],3.0),([43,55,59,62],3.0),([45,52,57,60],3.0),([41,53,57,60],3.0),([48,55,60,64],4.0)];t=W
for k,d in ch:put(mus,pad(k,d+1.2,1.35,2000),t);t+=d
arp(W,D-2.2,[48,55,60,64,67,64,60,55,43,50,55,59,62,59,55,50,45,52,57,60,64,60,57,52,41,48,53,57,60,57,53,48],.375,.62)
for m,dt in[(76,.0),(74,1.5),(72,2.25),(71,3.0),(74,4.5),(72,6.0),(76,7.5),(79,8.25),(77,9.0),(76,10.5),(74,11.25),(72,12.0)]:put(mus,piano(m,3.6,.85),W+dt)
for m in(48,60,64,67,72):put(mus,piano(m,3.5,.6),D-2.3)
# ---- effects
wind=filt(R.normal(size=N),150,700)*(1+.5*np.sin(np.arange(N)/SR*1.1))
def gate(a,b,r=.3):t=np.arange(N)/SR;return np.clip((t-a)/r,0,1)*np.clip((b-t)/r,0,1)
fx[:N]+=(wind*(.030*gate(c(2)-.2,c(3))+.025*gate(c(32)-.4,D+1)+.012*gate(0,D)))[:,None]
for t in(.05,.29,.53,.78,1.0):put(fx,filt(R.normal(size=2400),200,1500)*np.exp(-np.arange(2400)/450)*.3,t)
put(fx,whoosh(.55,1.2),.12);put(fx,boom(1.0),.66);put(fx,crumble(1.2),.7)
put(fx,tick(900,.08),c(5)+.15);put(fx,whoosh(.9,.5,80,400),c(5));put(fx,shimmer(.8),c(6)+.3)
for t,s in[(c(8)-.12+1.0,1),(c(13)-.12+1.05,1.1),(c(23)-.12+.72,.9),(c(24)-.14+.62,.9),(c(25)-.14+.95,1),(c(28)+.35,.7),(e(30)+.74,1.3)]:put(fx,shimmer(s,84 if s!=1.3 else 79),t);put(fx,whoosh(.7,.5,1200,7000),t)
t=c(10)
while t<c(11)-.2:put(fx,filt(R.normal(size=int(.07*SR)),1800,6500)*np.hanning(int(.07*SR))*.10,t);t+=R.uniform(.09,.15)
put(fx,filt(R.normal(size=int(1.3*SR)),30,220)*np.hanning(int(1.3*SR))*1.4,c(15)-.1)
for F in(110,113):put(fx,np.sign(np.sin(2*np.pi*F*T(.5)))*np.hanning(int(.5*SR))*.05,c(15)+1.0)
for i in range(3):put(fx,boom(.35),c(17)-.05+i*.42)
put(fx,boom(.45),c(19)+.02);put(fx,crumble(.7,.5),c(19)+.3);put(fx,boom(.5),c(20)+.02);put(fx,crumble(.7,.5),c(20)+.5)
s=e(20)+.05;put(fx,whoosh(.45,1.5),s);put(fx,boom(1.0),s+.28);put(fx,crumble(.7),s+.3)
s=e(20)+.66;put(fx,whoosh(.2,1.2,800,6000),s);put(fx,boom(.9,1.2,95),s+.08);put(fx,tick(2400,.25,1.2),s+.08)
s=c(21)-.08;put(fx,whoosh(.8,1.0,100,900),s);put(fx,boom(1.3,2.4,48),s+.74);put(fx,crumble(2.2,1.3),s+.76)
put(fx,whoosh(1.6,1.0,60,350),c(31)-.1);put(fx,boom(.5),c(31)-.08);put(fx,shimmer(1.2),c(31)+.6)
for i in range(7):put(fx,whoosh(.13,.6,1500,8000),c(35)-.1+i*.143)
put(fx,whoosh(.35,.4,1800,7000),c(34)+.2);put(fx,whoosh(.4,.35,2500,8000),c(37)+.3)
# room
n=int(1.9*SR);ir=R.normal(size=(n,2))*np.exp(-np.arange(n)/SR*3.4)[:,None];ir=np.stack([filt(ir[:,k],250,5000) for k in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
rv=lambda x,w:x+w*np.stack([fftconvolve(x[:,k],ir[:,k])[:len(x)] for k in(0,1)],1)
v=filt(vo,80);env=np.abs(v);k=int(.05*SR);env=np.convolve(env,np.ones(k)/k,'same');v=v*(.12/np.maximum(env,.05))**.35
duck=1-.58*np.clip(np.convolve((env>.02).astype(float),np.ones(int(.25*SR))/int(.25*SR),'same')*1.6,0,1)
V=rv(np.stack([v,v],1),.10)[:N];M=rv(mus,.45)[:N];M*=duck[:,None];F=rv(fx,.22)[:N]
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
V*=db(-18-rms(V));M*=db(-29.5-rms(M));F*=db(-29-rms(F));print('rms',rms(V),rms(M),rms(F),'peaks',*(round(float(np.abs(x).max()),2) for x in(V,M,F)))
o=V+M+F;fd=int(.5*SR);o[-fd:]*=np.linspace(1,0,fd)[:,None];o=np.tanh(o*1.1)
sf.write(P+'raw.wav',o,SR);[sf.write(P+f'stem_{n}.wav',x,SR) for n,x in(('v',V),('m',M),('f',F))]
subprocess.run(['ffmpeg','-v','error','-y','-i',P+'raw.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000',P+'mix.wav'],check=True)
