"""Музыка и эффекты (синтез) + голос -> audio/mix.wav"""
import json,wave,numpy as np
from scipy.signal import butter,sosfilt
SR=44100;T=json.load(open('src/film/timeline.json'));D=T['dur'];N=int(D*SR);L={l['id']:l for l in T['lines']};s=lambda i,k=0:L[i]['words'][k][0];e=lambda i:L[i]['e']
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
F=1/30
def crowd(t,d,g):
    x=tt(d);n=R.normal(size=len(x));a=(bp(n,500,900)+.7*bp(n,1000,1500))*np.sin(np.pi*np.minimum(1,x/d))**.7;add(fx,t,a,g)
def meow():t=tt(.55);f=560+260*np.sin(np.pi*t/.55)**1.2-120*t;p=2*np.pi*np.cumsum(f)/SR;return (np.sin(p)+.6*np.sin(2*p)+.45*np.sin(3*p)+.2*np.sin(4*p))*np.sin(np.pi*np.minimum(1,t/.55))**.6
def knock(f=150):t=tt(.3);return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.3*t)*np.exp(-t*30))*np.exp(-t*17)+bp(R.normal(size=len(t)),300,2500)*np.exp(-t*60)*.8
def crack():
    o=np.zeros(int(.25*SR))
    for d,g in((0,1),(.03,.7),(.075,.9)):
        k=bp(R.normal(size=int(.03*SR)),1200,7000)*np.exp(-tt(.03)*150);i=int(d*SR);o[i:i+len(k)]+=k*g
    return o
def chalk(d):t=tt(d);return bp(R.normal(size=len(t)),2200,7500)*(.6+.4*np.sin(2*np.pi*23*t))*np.minimum(1,t*30)*np.minimum(1,(d-t)*20)
def slam(t,g=1):add(fx,t,hit(52,1.),1.*g);add(fx,t,hit(125,.4),.7*g);add(fx,t,knock(190),.8*g)
# hook
S0=9*F;add(fx,0,whoosh(.3),.6);slam(S0,.85)
M1=(int(round(s('lost',9)*30))+3)*F;M2=M1+16*F;M3=M2+15*F
add(fx,M1+.03,slide(.12,500,900),.1);add(fx,M1+.27,knock(420),.55);add(fx,M1+.42,knock(330),.35)
add(fx,M2+5*F,bonk(),.3);add(fx,M2+5*F,pop(),.5);add(fx,M2+.3,boing(),.13)
for i in range(3):add(fx,M3+i*7*F,pop(),.45);add(fx,M3+i*7*F,slide(.2,400+150*i,900+250*i),.09)
q=M1
while q<s('nul')-.25:add(fx,q,tick(),.8);q+=.05
add(fx,s('nul')-.12,bell(880,.7),.13)
for i,f in enumerate((392,370,349,330)):add(fx,s('nul',9)+.15+i*.17,(lambda t:np.tanh(3*np.sin(2*np.pi*f*t+.25*np.sin(2*np.pi*6*t)))*np.minimum(1,t*30)*np.exp(-t*(5 if i<3 else 2.5)))(tt(.17 if i<3 else .5)),.055)
add(fx,s('nul',2)-.05,whoosh(.35),.4);add(fx,s('secret',6)+.35,whoosh(.3),.35);add(fx,s('secret',6)+.5,bell(1180,.4),.05)
for i in(1,2):add(fx,s('who')+i*.3,knock(110),.35)
add(fx,s('who',2),whoosh(.9),.5);add(fx,s('who',7)-.05,hit(65,.8),.55)
for i,f in enumerate((659,784,988,1319)):add(fx,s('who',8)+.2+i*.06,bell(f,.6),.07)
for i in range(3):add(fx,s('world',4)-.05+i*.07,knock(260+40*i),.4)
h0,h1=s('world',3),s('five')-.15;t=tt(h1-h0);rot=(np.sin(2*np.pi*11*t)*.5+.5)**3;add(fx,h0,bp(R.normal(size=len(t)),70,900)*rot*np.minimum(1,t/1.0)*np.minimum(1,(h1-h0-t)*4),.75)
# day 1
STORY=s('five')-.2
for i,f in enumerate((523,659,784,1047,1319)):add(fx,STORY+i*.055,bell(f,.7),.08)
add(fx,STORY-.2,whoosh(.45),.6);crowd(STORY+.1,.8,.22);add(fx,s('five',5)-.05,bell(1568,.8),.07)
for i in range(6):add(fx,s('cake')+.15+i*.21,bp(R.normal(size=int(.06*SR)),700,3000)*np.exp(-tt(.06)*60),.13)
add(fx,s('bag',3)-.08,hit(60,.7),.4);add(fx,s('bag',8),bell(330,1.2),.08)
add(fx,s('go',1)+.1,bp(R.normal(size=int(.6*SR)),600,2400)*np.sin(np.pi*tt(.6)/.6)**1.3,.12)
add(fx,s('truc',1)+.2,slide(.25,500,800),.07)
for i in range(3):add(fx,s('pull',1)+i*.33,slide(.12,350,600),.11)
add(fx,e('play')+.02,bell(1319,.4),.06)
add(fx,s('look1',1)-.05,whoosh(.2),.35);add(fx,s('look2',1),whoosh(.2),.35)
for i,f in enumerate((1047,1319,1568)):add(fx,s('look2',4)-.05+i*.08,bell(f,.8),.06)
add(fx,s('sits',2)+.25,knock(120),.6);crowd(s('sits',2)+.3,.5,.18)
add(fx,s('blow')+.35,bp(R.normal(size=int(.8*SR)),500,2600)*np.sin(np.pi*tt(.8)/.8)**.8,.3)
add(fx,s('blow',7),crack(),1.3);add(fx,s('blow',7)+.17,crack(),.9)
EL=s('elbow',3)+.07;add(fx,EL-.14,whoosh(.18),.4);slam(EL,.5);crowd(EL+.25,.5,.2)
add(fx,s('arm')+.03,knock(240),.7);add(fx,s('arm')-.1,whoosh(.2),.4)
add(fx,s('warn')-.1,hit(45,1.),.35);add(fx,s('above')-.05,hit(45,1.),.4)
# one second: drum roll of tension, then silence, then the slam
SL=s('touch',2)+F;r0=s('sec')-.3;t=tt(SL-.12-r0);d=SL-.12-r0
add(fx,r0,bp(R.normal(size=len(t)),120,900)*(np.sin(2*np.pi*15*t)*.5+.5)**2*(.25+.75*t/d),.5)
for i in range(3):add(fx,r0+.05+i*.36,hit(50,.3),.35)
add(fx,SL-.2,whoosh(.22),.9);slam(SL,.8);crowd(SL+.4,.9,.35)
add(fx,s('never',5)+.45,meow(),.11)
# garage
for i in range(4):add(fx,s('garage')-.05+i*.32,knock(100+12*(i%2)),.22)
add(fx,s('chalk',4)-.05,chalk(.68),.4);add(fx,s('chalk',4)-.06,knock(500),.3)
for k,g in((1,1),(3,.8)):add(fx,s('score',k)-.02,chalk(.2),.4);add(fx,s('score',k),knock(300),.6*g)
for i,f in enumerate((392,330)):add(fx,s('score',3)+.25+i*.18,bell(f,.5),.09)
t=tt(3.);add(fx,s('ward')-.1,(np.sin(2*np.pi*55*t)+.6*np.sin(2*np.pi*58.3*t)+.4*np.sin(2*np.pi*110*t))*np.sin(np.pi*t/3.)**.6,.13)
t=tt(.8);add(fx,s('ward',2)-.1,np.sin(2*np.pi*np.cumsum(260+90*np.sin(2*np.pi*1.4*t)+25*np.sin(2*np.pi*17*t))/SR)*np.sin(np.pi*t/.8)*bp(R.normal(size=len(t)),20,60),.12)
for i in range(7):add(fx,s('ward',8)-.05+i*.13+.03*(i%2),bell(1900+R.random()*1400,.18),.06)
add(fx,s('ward',8)-.06,hit(58,.9),.5)
add(fx,s('rule1',1)-.02,pop(),.4);add(fx,s('rule2',1)-.02,pop(),.4)
for i,f in enumerate((2093,2637,3136,2637)):add(fx,s('key',6)-.03+i*.09,bell(f,.6),.07)
KN=(int(round(e('key')*30))+17)*F;K2=KN+13*F
for k,g in((KN,1.),(K2,1.35)):add(fx,k,hit(44,.9),.9*g);add(fx,k,knock(95),1.1*g);[add(fx,k+.03+i*.05,bell(2100+300*i,.15),.05) for i in range(4)]
# музыка: пиццикато 126 bpm; тёмный вариант в гараже; тишина перед ударом
B=60/126;hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.4):t=tt(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*12)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*20))*np.exp(-t*9)*np.minimum(1,t*400)
CH=[(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67])];ME=[76,0,79,76,0,74,72,0,72,0,76,74,0,72,69,0,69,0,72,74,0,77,76,0,74,0,71,74,0,79,77,0]
k=0;G=s('ward')-.15
while k*B/2<D:
    t=k*B/2;bar=(k//8)%4;b,ch=CH[bar];k+=1;j=k-1
    if r0-.02<t<SL+.8 or t>KN-.55 or s('who',5)-.12<t<s('who',7)+.05 or STORY-.25<t<STORY-.02:continue
    if t>=G:
        if j%4==0:add(mu,t,pl([45,44,41,40][bar],.6),.55)
        if j%8 in(3,6):add(mu,t,pl([69,68,65,64][bar],.5),.14)
        if j%2:add(mu,t,tick(),.1)
        continue
    soft=s('bag')-.1<t<s('sits')-.1
    if j%4==0:add(mu,t,pl(b,.5),.5 if not soft else .32)
    if j%4==2 or (r0-9<t<r0 and j%2==0):[add(mu,t,pl(m),.13 if not soft else .1) for m in ch]
    m=ME[j%32]
    if m and (not soft or j%4==0):add(mu,t,pl(m+(0 if t>STORY else 5),.35),.2 if not soft else .13)
    if soft:continue
    if j%4==0:add(mu,t,sweep(130,45,.16)*np.exp(-tt(.16)*18),.5)
    if j%2:add(mu,t,tick(),.12)
    if j%8==4:add(mu,t,bp(R.normal(size=int(.12*SR)),900,5000)*np.exp(-tt(.12)*30),.16)
w=wave.open('audio/voice.wav');v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32000;v=np.pad(v,(0,N))[:N]
env=sosfilt(butter(1,5,fs=SR,output='sos'),np.abs(v));duck=1/(1+9*np.clip(env,0,1))
o=v*1.25+(mu*.42+fx*.75)*duck;f=np.minimum(1,(D-np.arange(N)/SR)/.12);o=np.tanh(o*f*1.1);o/=np.abs(o).max()/.93
x=wave.open('audio/mix.wav','wb');x.setnchannels(1);x.setsampwidth(2);x.setframerate(SR);x.writeframes((o*32767).astype('<i2').tobytes())
