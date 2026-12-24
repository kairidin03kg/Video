# python3 mix_fight.py timeline.json out.wav : the one-minute fight. Drums, koto and most effects are made here.
import json,sys,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve,lfilter
J=json.load(open(sys.argv[1]));SR=48000;rg=np.random.default_rng(7);TOT=J['frames']/24;N=int(TOT*SR)
src=open('mix_maman.py').read().split('\n');ix=lambda s:next(i for i,l in enumerate(src) if l.startswith(s))
exec('\n'.join(src[ix('def load('):ix('def crowd(')]));exec('\n'.join(src[ix('def verb('):ix('def laughs(')]));exec(src[ix('def blow(')])
fx=np.zeros((N,2));mu=np.zeros((N,2));vo=np.zeros((N,2));S={}
for s in J['shots']:S.setdefault(s['name'],s['t0'])
bn=lambda d,lo,hi,a,r:st(nz(env(bp(noise(d),lo,hi),a,r)))
L=lambda *p:seq(p,max(t+len(x)/SR for t,x,_ in p))
def saw(f,d,lo=None,hi=None):t=T(d);return bp(sum(((f*k*t+q)%1)*2-1 for k,q in((1,0),(1.006,.3),(.994,.6))),lo,hi)
# ---- effects -------------------------------------------------------------------------
def boom(p=150,d=.75,q=4.5):x=gl(p,36,d,q);return .6*x+.4*np.tanh(x*4)# overtones, so that a phone speaker has it too
def hit(b=1.):# click, meat, stone, sub
    return L((0,bn(.05,1800,9000,.0004,.045),-2),(0,F('fist')[:int(.5*SR)],1),(0,F('boom'),0),(0,boom(150*b),2),(.004,rate(F('rock'),.75),-3),(.02,rate(F('crack'),.8)[:int(.8*SR)],-7),(.03,verb(bn(.10,300,3000,.001,.09),1.1,.9)[:int(.9*SR)],-13))
def land(b=1.):return L((0,F('boom'),1),(0,boom(120*b,.9,3.6),2),(0,rate(F('rock'),.6),0),(.02,rate(F('crack'),.62)[:int(1.1*SR)],-4),(.05,F('gravel')[int(2*SR):int(3.1*SR)],-15),*[(.15+.9*rg.random()**.8,rate(F('rock'),rg.uniform(.9,1.9)),-13-8*rg.random()) for _ in range(9)])
def roar(d=1.2,f=62):
    t=T(d);x=saw(1,d)*0;p=np.cumsum(f*(1+.35*np.sin(np.pi*t/d))*(1+.05*np.sin(2*np.pi*23*t)))/SR;s=((p%1)*2-1)+.8*((p*.5%1)*2-1)+.35*rg.normal(size=len(t));o=sum(g*sosfilt(butter(2,[a*.8,a*1.25],'band',fs=SR,output='sos'),s) for a,g in((180,1.2),(420,1),(900,.6),(2100,.22)));return verb(st(np.tanh(nz(env(o,.08,.35))*2.6)),1.2,.4)
def plip(f=900):t=T(.16);return st(np.sin(2*np.pi*np.cumsum(f*(1+1.5*(t/.16)**2))/SR)*np.exp(-t*26)*np.minimum(1,t/.003))
def rise(d,f0=70,k=3.4):t=T(d);u=t/d;return st((np.sin(2*np.pi*np.cumsum(f0*k**u)/SR)+.5*nz(bp(noise(d),500,5000)))*u**2)
def gstep(v=1.):return L((0,boom(95*v,.35,9),0),(0,rate(F('stone'),1.1)[:int(.25*SR)],-9),(0,bn(.12,80,700,.002,.11),-5))
def steps(d,per,g,up=0):n=int(d/per);return L(*[(i*per,g(),-up*(1-i/max(1,n-1))) for i in range(n)])
def cup():return L((0,tone(2350,.35,16),-4),(0,tone(3720,.22,26),-10),(0,bn(.02,1500,7000,.0005,.018),-6))
def rush(d,b):return L(*[(j/12,L((0,rate(F('fist'),rg.uniform(1.0,1.5))[:int(.16*SR)],0),(0,boom(rg.uniform(130,210)*b,.16,18),-1),(0,bn(.03,1800,8000,.0005,.028),-8)),-3*rg.random()-(0 if j%2 else 1.5)) for j in range(int(d*12))])
def slip():t=T(.34);return L((0,st(np.sin(2*np.pi*np.cumsum(500*(4.2**(t/.34)))/SR)*np.sin(np.pi*t/.34)**.6),-7),(0,bn(.30,2500,9000,.01,.28),-10))
def zipdown(d):t=T(d);return st(np.sin(2*np.pi*np.cumsum(1500*(.22**(t/d))*(1+.012*np.sin(2*np.pi*7*t)))/SR)*np.minimum(1,t/.08)*(1-t/d)**.7)
A={'bigwhoosh':lambda d:(L((0,rate(F('whoosh'),.7),0),(0,bn(.42,90,900,.16,.2),-4)),-3),
 'stopbig':lambda d:(L((0,hit(1.),0),(0,F('gong')[:int(1.6*SR)],-13),(.05,verb(bn(.2,60,400,.002,.18),1.6,.8),-6)),2),
 'stonegrind':lambda d:(rate(F('stone'),.62)[:int(.9*SR)],-7),'plip':lambda d:(plip(rg.uniform(800,1150)),-4),
 'dropboom':lambda d:(L((0,plip(620),2),(0,boom(90,1.4,2.4),2),(0,F('drum'),-4),(.02,verb(tone(180,.4,9),1.8,.9),-10)),0),
 'eyeopen':lambda d:(L((0,rate(F('whip2'),1.3),-6),(0,boom(110,.4,7),-4)),-4),'swish':lambda d:(rate(F('whoosh'),rg.uniform(1.0,1.35)),-2),
 'rise':lambda d:(rise(d,60),-9),'hitbig':lambda d:(hit(),1),'slide':lambda d:(L((0,rate(F('stone'),.8)[:int(.85*SR)],-2),(0,F('gravel')[int(.4*SR):int(1.3*SR)],-8),(0,bn(.85,60,500,.05,.6),-5)),-3),
 'growl':lambda d:(roar(max(.5,d*.9),44)*.7,-7),'ripstone':lambda d:(L((0,F('crack2'),0),(0,rate(F('rock'),.7),0),(0,boom(110,.5,6),1),(.06,rate(F('stone'),.7)[:int(.7*SR)],-5)),-2),
 'spin':lambda d:(L(*[(i*.11,rate(F('whoosh'),.75+.06*i),-2-(i%2)*2) for i in range(max(2,int(d/.11)))]),-3),'crash':lambda d:(L((0,hit(.9),0),(0,rate(F('crack2'),.8),0),(.03,rate(F('ice'),.7),-6),(.05,land(),-5)),2),
 'cupting':lambda d:(cup(),-9),'whooshup':lambda d:(L((0,rate(F('whooshlong')[int(.9*SR):],1.5)[:int(1.1*SR)],0),(0,rise(.5,120,4)[::-1],-12)),-3),
 'landsoft':lambda d:(L((0,F('step'),0),(0,boom(120,.3,9),-2),(0,rate(F('stone'),1.4)[:int(.3*SR)],-9)),-3),'landbig':lambda d:(land(),2),
 'hitmid':lambda d:(L((0,F('fist')[:int(.3*SR)],0),(0,boom(170,.35,8),1),(0,bn(.04,1800,8000,.0005,.035),-6),(.01,rate(F('rock'),1.2),-8)),0),
 'fall':lambda d:(bn(d,120,1400,d*.9,.02)*np.linspace(.2,1,int(d*SR))[:,None],-6),'step':lambda d:(L((0,F('step'),0),(0,boom(140,.12,18),-6)),-2),
 'steps':lambda d:(steps(d,.115,lambda:F('step')[:int(.12*SR)]),-4),'grab':lambda d:(L((0,F('fist')[:int(.25*SR)],-2),(0,rate(F('stone'),1.2)[:int(.35*SR)],-6),(0,boom(120,.3,9),-1)),0),
 'wall':lambda d:(L((0,land(1.1),1),(0,rate(F('ice'),.6),-9),(0,bn(1.1,60,900,.004,1.05),-6),*[(.18+rg.random(),rate(F('rock'),rg.uniform(.8,1.9)),-10-7*rg.random()) for _ in range(12)]),2),
 'slowair':lambda d:(L((0,bn(d,60,420,.25,.5),-8),*[(i*.5,boom(60,.35,9),-6) for i in range(int(d/.5))],*[(i*.5+.14,boom(55,.3,10),-10) for i in range(int(d/.5))]),-6),
 'gasp':lambda d:(bn(.32,900,4200,.22,.08),-13),'catch':lambda d:(L((0,cup(),0),(0,F('fist')[:int(.10*SR)],-8),(0,boom(120,.2,14),-6)),-3),
 'breath':lambda d:(bn(.6,500,2600,.12,.45),-14),'freeze':lambda d:(L((0,F('ice2')[:int(.8*SR)],0),(.05,F('ice'),-6)),-4),'ting':lambda d:(L((0,bell(2637,1.4),-4),(.05,bell(3951,1.1),-9)),-9),
 'roar':lambda d:(L((0,roar(1.15,66),0),(0,F('boom'),-3)),0),'cupset':lambda d:(L((0,cup(),0),(0,F('step'),-8)),-2),
 'palm':lambda d:(L((0,F('fist')[:int(.35*SR)],0),(0,F('drum'),0),(0,boom(130,.7,4.5),2),(.01,verb(bn(.08,300,3000,.001,.07),1.2,.9),-11)),1),
 'gsteps':lambda d:(steps(d,.25 if d>1 else .21,gstep,9 if d>1 else 0),-3),'clash':lambda d:(L((0,hit(1.15),2),(0,land(),0),(0,F('gong'),-9),(.03,verb(boom(200,.5,6),2.0,.9),-7)),3),
 'rush':lambda d:(rush(d,1),-3),'rushhit':lambda d:(rush(d,.75),-1),'slip':lambda d:(slip(),-7),'hush':lambda d:(bn(d,150,700,.3,.6),-27),
 'ahh':lambda d:(L((0,rate(F('sip'),1.15)[:int(.9*SR)],0)),-9),'tension':lambda d:(L((0,rise(d,180,1.5),-6),(0,F('stone')[:int(.3*SR)],-20)),-10),
 'flick':lambda d:(L((0,bn(.03,1500,9000,.0004,.028),0),(.04,hit(1.1),2),(.04,F('gong')[:int(1.3*SR)],-12)),2),'twinkle':lambda d:(L((0,bell(3136,1.2),-2),(.07,bell(4186,1.2),-3),(.14,bell(5274,1.4),-5)),-9),
 'wind':lambda d:(F('wind')[:int(2.9*SR)],-9),'farstep':lambda d:(L((0,boom(60,.6,6),0),(0,verb(boom(48,.4,8),1.0,.9),-6)),0)}
hits=[]
for n,t,db,d in J['sfx']:
    if n.startswith('voice'):continue
    x,g=A[n](d);x=x[:int((S['takes it back']+.10-t)*SR)] if n=='roar' and t>S['rage'] else x;x=x/(abs(x).max()+1e-9);put(fx,x,t,g+db-5,fo=.04)
    if n in('stopbig','hitbig','crash','landbig','clash','flick','wall','palm'):hits.append(t)
put(fx,rise(.58,90,5),.02,-15,fo=.01);put(fx,rate(F('whoosh'),.6),.30,-7);put(fx,zipdown(.85),S['gone']+.03,-19,fi=.02)
# ---- voice: Pierre
E={n:t for n,t,_,_ in J['sfx']};VT=[E['voice']-.42,E['voice2']-.05,E['voice3']]
gate=np.ones(N)
for i,s in enumerate(VT):
    x=bp(load(f'assets/voice_fight/{i+1}.wav'),75);x=x/np.sqrt((x[abs(x[:,0])>.03]**2).mean())*.16;put(vo,x,s,0,.004,.03);a,b=int((s-.06)*SR),int((s+len(x)/SR+.05)*SR);gate[a:b]=.42
gate=fftconvolve(gate,np.hanning(2400)/np.hanning(2400).sum(),'same')
# ---- music: taiko, bass, koto. In-scale on D. Every run of drums is counted back from the blow it leads to, with a breath of silence before it
B=.2
def taiko(p,d,n=.3):t=T(d*2);return st(np.sin(2*np.pi*(p*t+p*.9*(1-np.exp(-t*28))/28))*np.exp(-t/d*2.2)+n*nz(bp(noise(d*2),200,3000))*np.exp(-t*60))
DON=L((0,np.tanh(taiko(66,.38)*2.6)*.8,0),(0,taiko(150,.12),-7),(0,bn(.06,900,5000,.0005,.055),-13));MID=np.tanh(taiko(112,.22)*2)*.9;KA=L((0,bn(.035,1400,5200,.0005,.03),0),(0,tone(920,.06,60),-4))
def ks(m,d=1.4,g=.996,br=.5):
    f=440*2**((m-69)/12);P=int(SR/f);x=np.zeros(int(d*SR));x[:P]=np.random.default_rng(m).uniform(-1,1,P);a=np.zeros(P+2);a[0]=1;a[P]=-g*(1-br*.5);a[P+1]=-g*br*.5;y=lfilter([1],a,x);return st(nz(bp(y,90))*np.minimum(1,(d-T(d))/.05))
K={}
def koto(m,d=1.4,g=.996):
    if(m,d,g) not in K:K[(m,d,g)]=ks(m,d,g)
    return K[(m,d,g)]
def bass(m,d=.19):
    if('b',m) not in K:K[('b',m)]=st(nz(np.tanh(env(saw(440*2**((m-69)/12),d,None,620),.004,.06)*2)))
    return K[('b',m)]
def run(s,e,db,pat,bs=None,mel=None,step=B,grow=0):
    n=int((e-s)/step);R=[bs,None]
    for i in range(n):
        q=e-(n-i)*step;c=pat[i%len(pat)];v=db-grow*(1-i/n)+(1.5 if i%8==0 else 0)
        if c=='D':put(mu,DON,q,v)
        elif c=='m':put(mu,MID,q,v-5,pan=.25)
        elif c=='k':put(mu,KA,q,v-10,pan=-.35)
        if bs:
            m=bs[(i//8)%len(bs)]+(12 if i%4==3 else 0)
            if i%8!=5:put(mu,bass(m),q,v-10)
        if mel:
            m=mel[i%len(mel)]
            if m:put(mu,koto(m,.55,.985),q,v-8,pan=.15);put(mu,koto(m-12,.55,.985),q,v-13,pan=-.2)
def drone(s,e,db,ms=(38,45,50)):
    d=e-s;t=T(d);en=np.minimum(1,np.minimum(t/.6,(d-t)/.2));x=sum(np.sin(2*np.pi*440*2**((m-69)/12)*t+.4*np.sin(t*1.3*i))+.35*np.sin(4*np.pi*440*2**((m-69)/12)*t) for i,m in enumerate(ms,1))*en;put(mu,nz(np.stack([x,np.roll(x,400)],1)),s,db)
def roll(s,e,db):# faster and faster
    q=s;g=.20
    while q<e-.03:k=(q-s)/(e-s);put(mu,MID if g<.11 else DON,q,db-12*(1-k));q+=g;g=max(.055,g*.88)
P1='DkkmDkmk';P2='DkmkDmDk';P3='DmkmDDmk'
R1=[62,0,69,67,62,63,62,60];R2=[74,0,74,75,74,69,67,69,70,0,69,67,63,62,63,62];R3=[74,75,74,69,74,75,79,75,74,69,70,69,67,63,62,63]
drone(.79,S['jabs'],-24);put(mu,koto(50,2.2),S['drop_out'] if 'drop_out' in S else S['drop out'],-14)
run(S['jabs'],S['gut']-.24,-11,P1,(38,38,39,36),R1,grow=3)
run(S['plough'],S['last sip'],-10,P1,(38,41),R1);put(mu,DON,S['last sip'],-6)
run(S['home'],S['face']-.02,-11,'Dm',None,None,.125);put(mu,koto(74),S['not a drop']+.45,-15);put(mu,koto(69),S['not a drop']+.65,-15)
roll(S['surprise'],S['uppercut']-.06,-9);run(S['launched']+.05,S['smash']-.22,-9,P2,(38,38,43,41),R2,grow=1)
run(S['tap'],S['caught']+.18,-9,P3,(38,39),R3);roll(S['hammer'],S['through']-.10,-8)
# the cup in the air: everything slows down to a waltz
for i,(a,c) in enumerate([(62,(74,81)),(58,(77,82)),(55,(74,79))]):
    s=S['cup in the air']+.05+i*.62
    put(mu,koto(a-12,2.0),s,-13)
    for j,m in enumerate(c):put(mu,koto(m,1.8),s+.2+j*.2,-15,pan=.3*(j*2-1))
roll(S['dash'],E['catch']-.05,-10)
for i,m in enumerate((69,70,74,75,77,81)):put(mu,koto(m,1.6),S['refill']+.04+i*.17,-15,pan=.2*np.sin(i))
for m in(62,69,74,81):put(mu,koto(m,2.2),S['saved']+.02,-15)
put(mu,koto(50,2.0),S['frost']+.02,-13);drone(S['roar']-.1,S['two hands']+.5,-19,(38,45,51))
for i in range(3):put(mu,KA,S['cup down']+.02+i*.36,-20)
roll(E['palm']+.12,S['clash']-.10,-7)
run(S['rush wide'],S['load'],-8,P3,(38,38,39,39,43,43,39,38),R3,step=1/6);put(mu,DON,S['load'],-5)
run(S['landing']+.17,S['rage'],-12,'D.m.');drone(S['rage'],S['takes it back'],-16,(38,44,51));put(mu,koto(74,1.6),S['takes it back']+.05,-14);put(mu,koto(69,1.8),S['takes it back']+.25,-14)
run(S['he comes']+.1,S['ice']+.10,-10,'Dkmk',(38,),None,step=1/6,grow=9)
put(mu,koto(62,2.2),S['hangs']+.55,-16);put(mu,koto(63,2.2),S['hangs']+1.15,-16);put(mu,koto(50,2.0),S['sip']+.1,-16)
s=S['quiet']+.05
for q,m,g in((0,50,-12),(0,62,-14),(.4,69,-14),(.8,74,-13),(1.2,75,-14),(1.4,74,-15),(1.8,69,-13),(2.2,62,-14)):put(mu,koto(m,2.4),s+q,g,pan=.15*np.sin(m))
drone(S['ripples']+.2,TOT-.35,-17,(38,45,51));put(mu,DON,S['again'],-5);put(mu,DON,S['again']+.45,-8);roll(S['again']+.85,TOT-.05,-10)
# the music gives way to the blows and to the voice
duck=np.ones(N)
for h in hits:i=int((h-.02)*SR);k=np.arange(min(N-i,int(.5*SR)))/SR;duck[i:i+len(k)]=np.minimum(duck[i:i+len(k)],.30+.70*np.minimum(1,k/.45))
rev=verb(mu,1.0,.16)[:N]
w=fx*(.55+.45*gate[:,None])+rev*duck[:,None]*gate[:,None]*.95+vo*1.15;w=w-.45*bp(w,None,70)+.55*bp(w,900,5000,1);w=np.tanh(w*.95)/.95;k=int(.015*SR);w[-k:]*=np.linspace(1,0,k)[:,None]
sf.write(sys.argv[2],w/max(1,abs(w).max()/.97),SR);print(f'{TOT:.2f} s, peak {abs(w).max():.2f}')
