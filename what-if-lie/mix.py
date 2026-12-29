"""Музыка и эффекты (синтез) + голос -> audio/mix.wav"""
import json,wave,numpy as np
from scipy.signal import butter,sosfilt
SR=44100;T=json.load(open('timeline.json'));D=T['dur'];N=int(D*SR);L={l['id']:l for l in T['lines']};s=lambda i:L[i]['s'];e=lambda i:L[i]['e']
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
# эффекты по событиям сценария
add(fx,.12,pop(),.4);add(fx,.95,slide(1.1),.13);add(fx,.95,whoosh(1.),.35);add(fx,1.3,hit(110),.25)
for i in range(3):add(fx,s('hook2')+.15+i*.55,pop(),.4);add(fx,s('hook2')+.2+i*.55,slide(.3,300+i*200,700+i*400),.12)
for i in('k2','k3','s2','g2','c2','c3','c4','f1','f2','f3','e2'):add(fx,s(i),pop(),.35)
h=s('k4')-.38;add(fx,s('k3')+.15,slide(h-s('k3')-.15,250,1000),.14);add(fx,h,bonk(),.4);add(fx,h,hit(100),.45)
for i in range(6):add(fx,h+.4+i*.12,bell(1500+300*(i%3),.4),.05)
z=s('s2')+.75;q=s('s3')-.35;add(fx,z,slide(q-z,300,1200),.13);add(fx,q,boing(),.35)
for i in range(9):add(fx,q+R.random()*.7,bell(2400+R.random()*2500,.5),.05)
g=e('g2')+.02;add(fx,g,whoosh(.6),.6);c=s('g3')-.12;add(fx,c,hit(70,.9),.8)
for i in range(12):add(fx,c+.1+R.random()*.9,hit(160+R.random()*200,.12),.12)
add(fx,s('c1')+.9,bell(1320),.16);add(fx,s('c1')+1.02,bell(1760),.16)
for i in('c2','c3'):add(fx,s(i),whoosh(.8),.5);add(fx,s(i),hit(85),.35)
w=e('c4')+.15;add(fx,w,whoosh(1.2),.9);add(fx,w,slide(1.1,300,2200),.12);add(fx,w,hit(55,1.1),.6)
add(fx,s('o3')+1.75,bell(880),.18);add(fx,s('o3')+1.87,bell(1320),.18)
ld=s('e1')-.55;fd=ld-s('f1')+.1
r=bp(R.normal(size=int(fd*SR)),120,900)*np.linspace(.6,1.3,int(fd*SR));add(fx,s('f1')-.1,r,.13);add(fx,ld-1.2,slide(1.15,1500,280),.13)
for i in('f1','f2','f3'):add(fx,s(i)+.12,whoosh(.4,0),.35)
add(fx,ld,hit(48,1.2),1.);add(fx,ld+.03,hit(120),.4)
for i,f in enumerate((784,988,1175)):add(fx,s('e1')+.15+i*.1,bell(f),.09)
add(fx,e('e2')+.3,slide(.9,300,900),.15);add(fx,s('e3')+.4,slide(2.6,500,1900),.05)
for i in range(4):add(fx,s('e3')+.35+(0,.3,.65,.95)[i],hit(130,.2),.22)
add(fx,s('e3')+1.7,pop(),.4)
for x in(s('k1'),s('s1'),s('g1'),s('c1')):add(fx,x-.4,whoosh(.35),.35)
# музыка: пиццикато 126 bpm, пауза в космосе
B=60/126;hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.4):t=tt(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*12)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*20))*np.exp(-t*9)*np.minimum(1,t*400)
CH=[(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67])];ME=[76,0,79,76,0,74,72,0,72,0,76,74,0,72,69,0,69,0,72,74,0,77,76,0,74,0,71,74,0,79,77,0]
o0,o1=s('o1')-.45,s('f1')-.15;k=0
while k*B/2<D:
    t=k*B/2;bar=(k//8)%4;b,ch=CH[bar];sp=o0<t<o1
    if not sp:
        fast=t>o1 and t<ld
        if ld-.05<t<ld+.7:k+=1;continue
        if k%4==0:add(mu,t,pl(b,.5),.5)
        if k%4==2 or fast:[add(mu,t,pl(m),.13) for m in ch]
        m=ME[k%32]
        if m:add(mu,t,pl(m+(5 if s('c2')<t<o0 else 0),.35),.2)
        if k%4==0:add(mu,t,sweep(130,45,.16)*np.exp(-tt(.16)*18),.5)
        if k%2:add(mu,t,tick(),.12)
        if k%8==4:add(mu,t,bp(R.normal(size=int(.12*SR)),900,5000)*np.exp(-tt(.12)*30),.16)
    k+=1
d=o1-o0+.3;t=tt(d);pad=sum(np.sin(2*np.pi*hz(m)*t*(1+x))for m in(45,52,57,60,64)for x in(0,.003))*np.minimum(1,t)*np.minimum(1,(d-t)*3);add(mu,o0,pad,.022)
for i in range(9):add(mu,o0+.5+i*.85,bell(hz([88,84,91,81][i%4]),1.6),.035)
w=wave.open('audio/voice.wav');v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32000;v=np.pad(v,(0,N))[:N]
env=sosfilt(butter(1,5,fs=SR,output='sos'),np.abs(v));duck=1/(1+9*np.clip(env,0,1))
o=v*1.25+(mu*.42+fx*.75)*duck;f=np.minimum(1,(D-np.arange(N)/SR)/.4);o=np.tanh(o*f*1.1);o/=np.abs(o).max()/.93
x=wave.open('audio/mix.wav','wb');x.setnchannels(1);x.setsampwidth(2);x.setframerate(SR);x.writeframes((o*32767).astype('<i2').tobytes())
