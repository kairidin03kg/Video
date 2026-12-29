"""Музыка и эффекты (синтез) + голос -> audio/mix.wav"""
import json,wave,numpy as np
from scipy.signal import butter,sosfilt
SR=44100;T=json.load(open('src/film/timeline.json'));D=T['dur'];N=int(D*SR);L={l['id']:l for l in T['lines']};s=lambda i:L[i]['s'];e=lambda i:L[i]['e']
R=np.random.default_rng(4);fx=np.zeros(N);mu=np.zeros(N)
def add(b,t,a,g):
    i=int(max(t,0)*SR);a=a[:max(0,N-i)];b[i:i+len(a)]+=a*g
tt=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo,hi):return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def sweep(f0,f1,d):t=tt(d);f=f0*(f1/f0)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/SR)
def whoosh(d,up=1):
    t=tt(d);n=R.normal(size=len(t));a=bp(n,300,1200);b=bp(n,1500,6000);k=t/d if up else 1-t/d;return (a*(1-k)+b*k)*np.sin(np.pi*t/d)**1.5
def slide(d,f0=300,f1=1300):t=tt(d);return sweep(f0,f1,d)*np.minimum(1,t*40)*np.minimum(1,(d-t)*20)*(1+.15*np.sin(2*np.pi*7*t))
def pop():d=.09;return sweep(350,1100,d)*np.exp(-tt(d)*28)
def hit(f=90,d=.5):t=tt(d);return sweep(f*2.2,f*.5,d)*np.exp(-t*9)+bp(R.normal(size=len(t)),200,3500)*np.exp(-t*24)*1.2
def bonk():t=tt(.45);return (np.sin(2*np.pi*420*t)+.6*np.sin(2*np.pi*1130*t))*np.exp(-t*14)
def boing():t=tt(.6);return np.sin(2*np.pi*(190*t+9*np.sin(2*np.pi*9*t)*np.exp(-t*4)))*np.exp(-t*5)
def bell(f,d=1.):t=tt(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6))*np.exp(-t*5)
def tick():return bp(R.normal(size=int(.02*SR)),2000,7000)*np.exp(-tt(.02)*200)
# эффекты по событиям сценария (высоты и моменты те же, что в film.ts)
def rise(t,d,f0,f1,g=1):add(fx,t,pop(),.4*g);add(fx,t,slide(d,f0,f1),.13*g);add(fx,t,whoosh(d+.15),.45*g)
rise(.5,.45,300,800)
for i,(q,d,f0,f1) in {'p1':(0,.42,280,700),'p3':(0,.46,320,850),'p5':(0,.46,360,1000),'p7':(0,.46,400,1150),'p10':(0,.5,440,1300),'p20':(0,.6,480,1700),'p50':(0,.85,500,2400)}.items():rise(s(i),d,f0,f1,1 if i!='p50' else 1.3)
def crowd(t,d,g):   # короткий общий «ах»: шум с формантами
    x=tt(d);n=R.normal(size=len(x));a=(bp(n,500,900)+.7*bp(n,1000,1500))*np.sin(np.pi*np.minimum(1,x/d))**.7;add(fx,t,a,g)
crowd(s('p1')+.15,.7,.35);crowd(s('scream')-.05,.9,.6);crowd(s('p3')+.15,.7,.3);crowd(s('p5')+.2,.6,.22)
add(fx,s('ball')-.05,boing(),.3);add(fx,s('notme')+1.0,bell(1180,.5),.07)
for i in range(5):add(fx,s('p7')+1.55+i*.27,tick(),.9)
add(fx,s('p7')+1.65,bell(523,1.4),.2);add(fx,s('p7')+2.2,bell(523,1.4),.17)
def meow():t=tt(.55);f=560+260*np.sin(np.pi*t/.55)**1.2-120*t;p=2*np.pi*np.cumsum(f)/SR;return (np.sin(p)+.6*np.sin(2*p)+.45*np.sin(3*p)+.2*np.sin(4*p))*np.sin(np.pi*np.minimum(1,t/.55))**.6
add(fx,e('cat')-.02,meow(),.12)
t=tt(.35);add(fx,s('down')-.32,np.sign(np.sin(2*np.pi*1900*t))*np.exp(-t*6),.05)          # свист мегафона
h0,h1=s('heli')-.1,s('p50')-.05;t=tt(h1-h0);rot=(np.sin(2*np.pi*11*t)*.5+.5)**3;add(fx,h0,bp(R.normal(size=len(t)),70,700)*rot*np.minimum(1,t/1.2)*np.minimum(1,(h1-h0-t)*3),.5)
wd0,wd1=s('p50')+.3,s('ground')-.8;t=tt(wd1-wd0);add(fx,wd0,bp(R.normal(size=len(t)),250,900)*(.6+.4*np.sin(2*np.pi*.35*t))*np.minimum(1,t)*np.minimum(1,(wd1-wd0-t)*3),.09)
add(fx,s('truth')+1.75,bp(R.normal(size=int(.7*SR)),700,2600)*np.sin(np.pi*tt(.7)/.7)**1.3,.16)   # вздох
for i,o in(('t1',.1),('t2',.1),('t3',.17)):add(fx,e(i)+o,slide(.55,1700,350),.15);add(fx,e(i)+o,whoosh(.65,0),.7)
ld=e('t3')+.17+17/30
add(fx,ld,hit(48,1.2),1.);add(fx,ld+.03,hit(120),.4)
for i in range(6):add(fx,ld+.7+i*.16,bp(R.normal(size=int(.05*SR)),3000,7000)*np.exp(-tt(.05)*70),.05)
for i,f in enumerate((784,988,1175)):add(fx,s('smile')+.5+i*.09,bell(f),.09)
rise(s('p1b'),.42,280,700,1.15);add(fx,s('p1b')+.5,boing(),.25)
for i,f in enumerate((1047,1319,1568,2093)):add(fx,e('p1b')+1.25+i*.08,bell(f,.8),.08)
# музыка: пиццикато 126 bpm, пауза в космосе
B=60/126;hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.4):t=tt(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*12)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*20))*np.exp(-t*9)*np.minimum(1,t*400)
CH=[(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67])];ME=[76,0,79,76,0,74,72,0,72,0,76,74,0,72,69,0,69,0,72,74,0,77,76,0,74,0,71,74,0,79,77,0]
o0,o1=s('p50')+.5,e('t1')+.1;k=0
while k*B/2<D:
    t=k*B/2;bar=(k//8)%4;b,ch=CH[bar];sp=o0<t<o1
    if not sp:
        fast=t>o1 and t<ld
        if ld-.05<t<s('smile')-.05 or s('p1b')-.1<t<e('p1b')+.3:k+=1;continue
        if k%4==0:add(mu,t,pl(b,.5),.5)
        if k%4==2 or fast:[add(mu,t,pl(m),.13) for m in ch]
        m=ME[k%32]
        if m:add(mu,t,pl(m+(5 if s('p7')<t<o0 else 0),.35),.2)
        if k%4==0:add(mu,t,sweep(130,45,.16)*np.exp(-tt(.16)*18),.5)
        if k%2:add(mu,t,tick(),.12)
        if k%8==4:add(mu,t,bp(R.normal(size=int(.12*SR)),900,5000)*np.exp(-tt(.12)*30),.16)
    k+=1
d=o1-o0+.3;t=tt(d);pad=sum(np.sin(2*np.pi*hz(m)*t*(1+x))for m in(45,52,57,60,64)for x in(0,.003))*np.minimum(1,t)*np.minimum(1,(d-t)*3);add(mu,o0,pad,.022)
for i in range(9):add(mu,o0+.5+i*.85,bell(hz([88,84,91,81][i%4]),1.6),.035)
w=wave.open('audio/voice.wav');v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32000;v=np.pad(v,(0,N))[:N]
for i in('down',):   # голос из мегафона: узкая полоса и лёгкий перегруз
    a,b_=int((s(i)-.05)*SR),int((e(i)+.1)*SR);q=bp(v[a:b_],600,3200);v[a:b_]=np.tanh(q*4)*.4
env=sosfilt(butter(1,5,fs=SR,output='sos'),np.abs(v));duck=1/(1+9*np.clip(env,0,1))
o=v*1.25+(mu*.42+fx*.75)*duck;f=np.minimum(1,(D-np.arange(N)/SR)/.4);o=np.tanh(o*f*1.1);o/=np.abs(o).max()/.93
x=wave.open('audio/mix.wav','wb');x.setnchannels(1);x.setsampwidth(2);x.setframerate(SR);x.writeframes((o*32767).astype('<i2').tobytes())
