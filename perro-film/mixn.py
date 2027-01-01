"""python3 mixn.py N : voice of the part N + synth music + effects on the words -> audio/mixN.wav. Events in sfxN.txt: id[.k][+-sec] kind [gain]"""
import json,wave,sys,re,numpy as np
from scipy.signal import butter,sosfilt
P=int(sys.argv[1]);SR=44100;T=json.load(open(f'src/film/timeline{P}.json'));D=T['dur'];N=int(round(D*30)/30*SR);L={l['id']:l for l in T['lines']};s=lambda i,k=0:L[i]['words'][min(k,len(L[i]['words'])-1)][0];e=lambda i:L[i]['e']
R=np.random.default_rng(4+P);fx=np.zeros(N);mu=np.zeros(N)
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
B=60/126;hz=lambda m:440*2**((m-69)/12)
def pl(m,d=.4):t=tt(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*12)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*20))*np.exp(-t*9)*np.minimum(1,t*400)

def seq(t,ns,dt,d,g):
    for i,f in enumerate(ns):add(fx,t+i*dt,bell(f,d),g)
def breath(d,up):
    t=tt(d);n=R.normal(size=len(t));return (bp(n,700,2600) if up else bp(n,350,1500))*np.sin(np.pi*t/d)**1.2
def sad(t,g):
    for i,f in enumerate((392,370,349,330)):add(fx,t+i*.17,(lambda x:np.tanh(3*np.sin(2*np.pi*f*x+.25*np.sin(2*np.pi*6*x)))*np.minimum(1,x*30)*np.exp(-x*(5 if i<3 else 2.5)))(tt(.17 if i<3 else .5)),.055*g)
def roll(t,g,d=1.2):x=tt(d);add(fx,t,bp(R.normal(size=len(x)),120,900)*(np.sin(2*np.pi*15*x)*.5+.5)**2*(.25+.75*x/d)*np.minimum(1,(d-x)*30),.5*g)
def heart(t,g,n=2):
    for i in range(n):add(fx,t+i*.8,hit(46,.35),.55*g);add(fx,t+i*.8+.22,hit(40,.35),.4*g)
def scrub(t,g,n=6):
    for i in range(n):add(fx,t+i*.21,bp(R.normal(size=int(.11*SR)),1500,6000)*np.sin(np.pi*tt(.11)/.11),.12*g)
def steps(t,g,n=10,dt=.12):
    for i in range(n):add(fx,t+i*dt,knock(110+20*(i%2)),.28*g)
def whistle(t,g):x=tt(.5);add(fx,t,np.sin(2*np.pi*(2500*x+12*np.sin(2*np.pi*32*x)))*np.minimum(1,x*60)*np.minimum(1,(.5-x)*30),.09*g)
def buzz(t,g,d=1.2):x=tt(d);add(fx,t,np.tanh(2*np.sin(2*np.pi*np.cumsum(190+30*np.sin(2*np.pi*2.3*x))/SR))*np.sin(np.pi*x/d)**.5*(.7+.3*np.sin(2*np.pi*27*x)),.035*g)
def creak(t,g):x=tt(.8);add(fx,t,np.sin(2*np.pi*np.cumsum(260+90*np.sin(2*np.pi*1.4*x)+25*np.sin(2*np.pi*17*x))/SR)*np.sin(np.pi*x/.8)*bp(R.normal(size=len(x)),20,60),.12*g)
def fan(t,g):seq(t,(523,659,784,1047,1319),.055,.7,.08*g)
def dark(t,g,d=3.):x=tt(d);add(fx,t,(np.sin(2*np.pi*55*x)+.6*np.sin(2*np.pi*58.3*x)+.4*np.sin(2*np.pi*110*x))*np.sin(np.pi*x/d)**.6,.13*g)
def scratch(t,g):x=tt(.35);add(fx,t,bp(R.normal(size=len(x)),900,4000)*np.abs(np.sin(2*np.pi*(9*x-11*x*x))),.6*g)
def splash(t,g):x=tt(.6);add(fx,t,bp(R.normal(size=len(x)),500,5000)*np.exp(-x*7),.55*g);[add(fx,t+.1+i*.07,pop(),.2*g) for i in range(4)]
def cheer(t,g,d=2.2):crowd(t,d,.4*g);x=tt(d);add(fx,t,bp(R.normal(size=len(x)),900,4200)*np.sin(np.pi*np.minimum(1,x/d))**.5,.16*g);[add(fx,t+R.random()*d*.9,bp(R.normal(size=int(.02*SR)),1200,5000)*np.exp(-tt(.02)*150),.25*g) for _ in range(60)]
def couic(t,g):x=tt(.2);f=1500+900*np.sin(np.pi*x/.2)**2+60*np.sin(2*np.pi*31*x);add(fx,t,(np.sin(2*np.pi*np.cumsum(f)/SR)+.4*np.sin(4*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*x/.2)**.6,.13*g)
def rotor(t,g,d=2.6):x=tt(d);add(fx,t,(bp(R.normal(size=len(x)),60,700)*(.5+.5*np.sin(2*np.pi*13*x))**3*2.2+.25*np.sin(2*np.pi*87*x))*np.minimum(1,x*3)*np.minimum(1,(d-x)*2.5),.5*g)
def beep(t,g,n=2):
    for i in range(n):x=tt(.13);add(fx,t+i*.2,np.tanh(2*np.sin(2*np.pi*880*x))*np.minimum(1,x*200)*np.minimum(1,(.13-x)*100),.1*g)
def fanfare(t,g):
    for i,(m,d) in enumerate([(67,.13),(67,.13),(67,.13),(72,.42),(67,.16),(72,.6)]):
        a=t+[0,.15,.3,.45,.9,1.08][i];x=tt(d)
        for q in(0,4):f=hz(m+q);add(fx,a,np.tanh(2.2*np.sin(2*np.pi*f*x+.3*np.sin(2*np.pi*5.5*x)))*np.minimum(1,x*60)*np.minimum(1,(d-x)*25),.06*g)
def nose(t,g):
    x=tt(.8);f=170+50*np.sin(2*np.pi*2.2*x);add(fx,t,np.tanh(3*np.sin(2*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*x/.8)**.5*(.6+.4*np.sin(2*np.pi*38*x)),.09*g)
def ding(t,g):add(fx,t,bell(1568,1.1),.2*g);add(fx,t+.16,bell(1245,1.2),.16*g)
K={'whoosh':lambda t,g:add(fx,t-.15,whoosh(.3),.42*g),'pop':lambda t,g:add(fx,t,pop(),.45*g),'slam':lambda t,g:(add(fx,t-.18,whoosh(.2),.5*g),slam(t,.65*g)),'hit':lambda t,g:add(fx,t,hit(60,.8),.5*g),'boom':lambda t,g:add(fx,t,hit(44,1.1),.6*g),'knock':lambda t,g:add(fx,t,knock(130),.5*g),'click':lambda t,g:add(fx,t,knock(420),.5*g),'bonk':lambda t,g:add(fx,t,bonk(),.3*g),'boing':lambda t,g:add(fx,t,boing(),.15*g),'up':lambda t,g:add(fx,t,slide(.28,400,1100),.1*g),'down':lambda t,g:add(fx,t,slide(.35,900,300),.1*g),'bell':lambda t,g:add(fx,t,bell(1319,.6),.07*g),'ding':lambda t,g:seq(t,(1047,1319,1568),.07,.7,.065*g),'spark':lambda t,g:seq(t,(2093,2637,3136,2637),.09,.6,.06*g),'fan':fan,'sad':sad,'crack':lambda t,g:(add(fx,t,crack(),1.2*g),add(fx,t+.16,crack(),.8*g)),'chalk':lambda t,g:(add(fx,t-.03,chalk(.35),.4*g),add(fx,t,knock(400),.35*g)),'erase':lambda t,g:scrub(t,2.2*g,4),'paper':lambda t,g:add(fx,t,bp(R.normal(size=int(.35*SR)),1500,7000)*np.abs(np.sin(2*np.pi*7*tt(.35)))*np.sin(np.pi*tt(.35)/.35),.28*g),'roll':roll,'heart':heart,'scrub':scrub,'steps':steps,'run':lambda t,g:steps(t,g,14,.1),'whistle':whistle,'buzz':buzz,'creak':creak,'dark':dark,'scratch':scratch,'splash':splash,'cheer':cheer,'gasp':lambda t,g:crowd(t,.6,.35*g),'in':lambda t,g:add(fx,t,breath(.55,1),.35*g),'out':lambda t,g:add(fx,t,breath(.6,0),.45*g),'meow':lambda t,g:add(fx,t,meow(),.11*g),'plate':lambda t,g:seq(t,(1900,2500),.05,.25,.09*g),'chain':lambda t,g:[add(fx,t+i*.07,bell(1900+R.random()*1400,.18),.06*g) for i in range(6)],'tick':lambda t,g:[add(fx,t+i*.5,knock(700 if i%2 else 560),.22*g) for i in range(4)]}
K.update(couic=couic,rotor=rotor,beep=beep,fanfare=fanfare,nose=nose,ding=ding,rise=lambda t,g:add(fx,t-1.1,whoosh(1.2),.5*g))
def saw(f):return 2*((np.cumsum(f)/SR)%1)-1
def bark(t,g,n=1):
    for i in range(n):
        x=tt(.2);f=330*np.exp(-x*5)+190;y=np.tanh(2.5*saw(f)+1.2*bp(R.normal(size=len(x)),300,2500));add(fx,t+i*.28,bp(y,260,2600)*np.minimum(1,x*120)*np.exp(-x*13),.75*g)
def growl(t,g,d=1.1):x=tt(d);f=88+10*np.sin(2*np.pi*3*x);add(fx,t,bp(np.tanh(3*saw(f))*(.55+.45*np.sin(2*np.pi*27*x)),90,1400)*np.sin(np.pi*x/d)**.5,.34*g)
def whine(t,g):x=tt(.55);f=780+330*np.sin(np.pi*x/.55);add(fx,t,(np.sin(2*np.pi*np.cumsum(f)/SR)+.3*np.sin(4*np.pi*np.cumsum(f)/SR))*np.sin(np.pi*x/.55),.11*g)
def yawn(t,g):x=tt(1.);f=520-250*x+120*np.sin(np.pi*x);add(fx,t,(np.sin(2*np.pi*np.cumsum(f)/SR)+.4*np.sin(4*np.pi*np.cumsum(f)/SR)+bp(R.normal(size=len(x)),500,2500)*.6)*np.sin(np.pi*x)**1.2,.11*g)
def engine(t,g,d=2.2):x=tt(d);f=58+22*np.sin(np.pi*x/d);add(fx,t,(bp(np.tanh(2*saw(f)),60,700)+bp(R.normal(size=len(x)),80,500)*.7)*np.sin(np.pi*x/d),.42*g)
def brake(t,g):x=tt(.7);f=1900-500*x;add(fx,t,(np.sin(2*np.pi*np.cumsum(f+40*np.sin(2*np.pi*47*x))/SR)*.5+bp(R.normal(size=len(x)),1500,4000)*.5)*np.sin(np.pi*x/.7)**.7,.13*g)
def rain(t,g,d=6.):x=tt(d);add(fx,t,(bp(R.normal(size=len(x)),900,7000)+bp(R.normal(size=len(x)),200,700)*.5)*np.minimum(1,x*1.5)*np.minimum(1,(d-x)*1.5),.075*g)
def tac(t,g):x=tt(.14);add(fx,t,(np.sin(2*np.pi*1250*x)+.7*np.sin(2*np.pi*2310*x))*np.exp(-x*45)+bp(R.normal(size=len(x)),1500,7000)*np.exp(-x*140),.75*g);add(fx,t,knock(210),.5*g)
def squeak(t,g):x=tt(.16);f=1700+700*np.sin(np.pi*x/.16);add(fx,t,np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*x/.16),.1*g)
def belly(t,g):x=tt(.9);f=95+45*np.sin(2*np.pi*2.1*x)+18*np.sin(2*np.pi*9*x);add(fx,t,bp(np.tanh(2*saw(f)),80,900)*np.sin(np.pi*x/.9)*(.6+.4*np.sin(2*np.pi*13*x)),.4*g)
K.update(bark=bark,bark2=lambda t,g:bark(t,g,2),growl=growl,whine=whine,yawn=yawn,engine=engine,brake=brake,rain=rain,tac=tac,squeak=squeak,belly=belly)
MODE=[]  # (time, mode): fun, soft, dark, race, epic, off, warm
for r in open(f'sfx{P}.txt'):
    r=r.split('#')[0].split()
    if not r:continue
    m=re.fullmatch(r'(\w+?)(e)?(?:\.(\d+))?([+-][\d.]+)?',r[0]);i=r[0].split('.')[0].split('+')[0].split('-')[0]
    end=i not in L and i.endswith('_e');i=i[:-2] if end else i;k=re.search(r'\.(\d+)(?=[+-]|$)',r[0]) if not re.fullmatch(r'\w+[+-][\d.]+',r[0]) else None;o=re.search(r'[+-][\d.]+$',r[0])
    t=(e(i) if end else s(i,int(k[1]) if k else 0))+(float(o[0]) if o else 0)
    if r[1]=='music':MODE.append((t,r[2]))
    else:K[r[1]](t,float(r[2]) if len(r)>2 else 1.)
MODE.sort();mode=lambda t:([m for a,m in MODE if a<=t+.01] or ['fun'])[-1]
def pad(m,d):t=tt(d);f=hz(m);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*1.003*t)+.25*np.sin(4*np.pi*f*t))*np.sin(np.pi*np.minimum(1,t/d))**.7
CH=[(48,[60,64,67]),(45,[60,64,69]),(41,[60,65,69]),(43,[59,62,67])];ME=[[76,0,79,76,0,74,72,0,72,0,76,74,0,72,69,0,69,0,72,74,0,77,76,0,74,0,71,74,0,79,77,0],[79,0,0,76,79,0,81,79,76,0,72,0,74,76,0,0,77,0,0,72,77,0,79,77,74,0,71,0,74,79,0,0]]
j=0
while j*B/2<D:
    t=j*B/2;bar=(j//8)%4;b,ch=CH[bar];M=mode(t)
    if M=='off':j+=1;continue
    if M=='dark':
        if j%4==0:add(mu,t,pl([45,44,41,40][bar],.6),.5)
        if j%8 in(3,6):add(mu,t,pl([69,68,65,64][bar],.5),.14)
        if j%2:add(mu,t,tick(),.1)
    elif M=='warm':
        if j%8==0:[add(mu,t,pad(m,B*4.4),.055) for m in ch+[b]]
        if j%2==0:add(mu,t,pl(ch[(j//2)%3]+12,.7),.09)
        m=ME[1][j%32]
        if m and j%4==0:add(mu,t,pl(m,.9),.12)
    elif M in('race','epic'):
        b2,c2=([(45,[57,60,64]),(41,[57,60,65]),(48,[55,60,64]),(43,[55,59,62])] if M=='epic' else [(b,ch)]*4)[bar]
        add(mu,t,pl(b2,.3),.42 if j%2==0 else .26)
        if j%2==0:add(mu,t,sweep(130,45,.16)*np.exp(-tt(.16)*18),.5)
        if j%4==2:add(mu,t,bp(R.normal(size=int(.12*SR)),900,5000)*np.exp(-tt(.12)*30),.18)
        add(mu,t,tick(),.12);add(mu,t,pl(c2[j%3]+12,.3),.15)
        if j%8==0:[add(mu,t,pad(m,B*4.2),.05) for m in c2]
    else:
        soft=M=='soft'
        if j%4==0:add(mu,t,pl(b,.5),.5 if not soft else .3)
        if j%4==2:[add(mu,t,pl(m),.13 if not soft else .09) for m in ch]
        m=ME[(j//64+P)%2][j%32]
        if m and(not soft or j%4==0):add(mu,t,pl(m,.35),.2 if not soft else .12)
        if not soft:
            if j%4==0:add(mu,t,sweep(130,45,.16)*np.exp(-tt(.16)*18),.5)
            if j%2:add(mu,t,tick(),.12)
            if j%8==4:add(mu,t,bp(R.normal(size=int(.12*SR)),900,5000)*np.exp(-tt(.12)*30),.16)
    j+=1
w=wave.open(f'audio/voice{P}.wav');v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32000;assert w.getframerate()==SR;v=np.pad(v,(0,N))[:N]
env=sosfilt(butter(1,5,fs=SR,output='sos'),np.abs(v));duck=1/(1+9*np.clip(env,0,1))
o=np.tanh((v*1.25+(mu*.42+fx*.75)*duck)*1.1);o*=np.minimum(1,(N-np.arange(N))/(.02*SR));o/=np.abs(o).max()/.93
x=wave.open(f'audio/mix{P}.wav','wb');x.setnchannels(1);x.setsampwidth(2);x.setframerate(SR);x.writeframes((o*32767).astype('<i2').tobytes());print(P,N/SR)
