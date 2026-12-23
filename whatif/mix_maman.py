# python3 mix_maman.py timeline.json out.wav : voice, effects and music for the long film. Everything not in assets/sfx is made here.
import json,sys,subprocess,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
J=json.load(open(sys.argv[1]));SR=48000;rg=np.random.default_rng(7);ORD=J['order'];OFF={};n=0
for c in ORD:OFF[c]=n/24;n+=J['ch'][str(c)]['frames']
TOT=n/24;N=int(TOT*SR);fx=np.zeros((N,2),'f4');vo=np.zeros((N,2),'f4');mu=np.zeros((N,2),'f4')
def load(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout;return np.frombuffer(r,'f4').reshape(-1,2).copy()
def rate(x,r):
    i=np.arange(0,len(x)-1,r);k=i.astype(int);f=(i-k)[:,None];return x[k]*(1-f)+x[k+1]*f
nz=lambda x:x/(abs(x).max()+1e-9)
st=lambda x:np.stack([x,x],1)
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,lo=None,hi=None,o=2):
    if lo:x=sosfilt(butter(o,lo,'high',fs=SR,output='sos'),x,axis=0)
    if hi:x=sosfilt(butter(o,hi,'low',fs=SR,output='sos'),x,axis=0)
    return x
C={}
def F(n):
    if n not in C:C[n]=nz(load(f'assets/sfx/{n}.wav'))
    return C[n]
def put(b,x,s,db=0,fi=0,fo=.03,pan=0,end=None):
    x=x.copy()
    if end is not None:x=x[:max(1,int((end-s)*SR))]
    x*=10**(db/20);k=min(int(fi*SR),len(x))
    if k:x[:k]*=np.linspace(0,1,k)[:,None]
    k=min(int(fo*SR),len(x))
    if k:x[-k:]*=np.linspace(1,0,k)[:,None]
    x=x*[1-max(pan,0),1+min(pan,0)];i=int(s*SR);x=x[max(0,-i):];i=max(i,0);x=x[:max(0,N-i)];b[i:i+len(x)]+=x
noise=lambda d:rg.normal(size=int(d*SR))
def seq(parts,d):# parts: (time, stereo, db)
    o=np.zeros((int(d*SR),2))
    for t,x,db in parts:
        i=int(t*SR);x=x[:max(0,len(o)-i)];o[i:i+len(x)]+=x*10**(db/20)
    return o
def bell(f=1320,d=1.6):
    t=T(d);return st(sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,3),(2.01,.4,5),(3.02,.2,8),(4.2,.1,11))))
def tone(f,d,q=6):t=T(d);return st(np.sin(2*np.pi*f*t)*np.exp(-t*q))
def gl(f0,f1,d,q=4):t=T(d);p=np.cumsum(f0*(f1/f0)**(t/d))/SR;return st(np.sin(2*np.pi*p)*np.exp(-t*q))
def env(x,a,r):t=np.arange(len(x))/SR;return x*np.minimum(1,t/a)*np.minimum(1,(t[-1]-t+1e-4)/r)
def voicey(f,d,v,seed):# one shouted or laughed vowel
    r=np.random.default_rng(seed);t=T(d);p=np.cumsum(f*(1+.03*np.sin(2*np.pi*5*t+seed))*np.exp(-.25*t/d))/SR;s=((p%1)*2-1)+.15*r.normal(size=len(t));o=0
    for fr,g in v:
        w=[max(60,fr*.86),fr*1.16];o=o+g*sosfilt(butter(2,w,'band',fs=SR,output='sos'),s)
    return env(o,.03,.08)
AH=((750,1),(1200,.6),(2600,.25));EE=((420,1),(1900,.5),(2700,.3))
def crowd(d,wild=0):
    o=np.zeros((int(d*SR),2));r=np.random.default_rng(3)
    for i in range(int(d*(16 if wild else 11))):
        s=r.random()*(d-.5);x=nz(voicey(r.uniform(150,340)*(1.35 if wild else 1),r.uniform(.12,.5 if wild else .3),AH if r.random()<.6 else EE,i));p=r.uniform(-.8,.8);k=int(s*SR);x=x[:len(o)-k]*r.uniform(.2,.8);o[k:k+len(x),0]+=x*(1-max(p,0));o[k:k+len(x),1]+=x*(1+min(p,0))
    return verb(bp(o,180,3800),.8,.35)
def verb(x,d=1.2,m=.3):
    k=int(d*SR);ir=np.stack([rg.normal(size=k),rg.normal(size=k)],1)*np.exp(-np.arange(k)/SR*5/d)[:,None];ir=bp(ir,200,5000);ir/=np.sqrt((ir**2).sum(0));w=np.stack([fftconvolve(np.pad(x[:,c],(0,k)),ir[:,c])[:len(x)+k] for c in(0,1)],1);return np.pad(x,((0,k),(0,0)))*(1-m*.3)+w*m
def laughs():
    o=[];r=np.random.default_rng(5)
    for p in range(4):
        f=r.uniform(170,330);s=r.uniform(0,.25)
        for k in range(6):o.append((s+k*r.uniform(.15,.18),st(nz(voicey(f*(1.12-.04*k),.11,AH,p*9+k))),-4-1.5*k))
    return verb(seq(o,1.8),.5,.25)
def engine(d=4):
    t=T(d);s=0
    for k,a in((1,1),(2,.7),(3,.5),(4.02,.35),(6,.2)):s=s+a*np.sin(2*np.pi*31*k*t+.6*np.sin(2*np.pi*7*t))
    return st(bp(s*(1+.3*np.sin(2*np.pi*15.5*t))+.5*bp(noise(d),40,500),30,900))
def birds():
    o=[];r=np.random.default_rng(11)
    for b in range(6):
        s=r.uniform(0,3.6);f=r.uniform(2600,4200)
        for k in range(r.integers(2,6)):o.append((s+k*.11,gl(f*r.uniform(.95,1.2),f*r.uniform(.8,1.3),.08,14),-6*r.random()-3))
    return verb(seq(o,4.5),.7,.35)
def crickets():t=T(4);return st(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*31*t)>0)*(((t*1.7)%1)<.42)*np.sin(np.pi*np.clip(((t*1.7)%1)/.42,0,1)))
def drone(d=6,f=55):t=T(d);x=sum(a*np.sin(2*np.pi*f*k*t+.5*np.sin(2*np.pi*.23*k*t)) for k,a in((1,1),(1.5,.5),(2.01,.4),(3.0,.18)));return np.stack([x,np.roll(x,500)],1)
def glass():
    r=np.random.default_rng(2);return seq([(abs(r.normal())*.10,tone(r.uniform(2300,7800),.5,r.uniform(9,22)),-10*r.random()) for _ in range(34)]+[(0,st(env(bp(noise(.12),2500),.001,.1)),2)],.9)
def egg():
    r=np.random.default_rng(6);return seq([(0,rate(F('crack'),2.3)[:int(.12*SR)],0),(.02,st(env(bp(noise(.05),1800,7000),.001,.045)),-3),(.05,gl(320,95,.16,14),1),(.09,st(env(bp(noise(.22),150,1100),.01,.2)),-3)]+[(.05+.2*r.random(),st(env(bp(noise(.012),3000),.001,.01)),-12) for _ in range(9)],.5)
def blow(d,lo,hi,a=.05,r=.2):return st(env(bp(noise(d),lo,hi),a,r))
def strain():t=T(.9);x=voicey(115,.9,((420,1),(900,.5),(2200,.15)),4);return st(x*(.7+.3*np.sin(2*np.pi*17*t)))
def cris():
    r=np.random.default_rng(9);return verb(seq([(r.uniform(0,.5),st(nz(voicey(r.uniform(380,640),r.uniform(.7,1.3),AH,i))),-6*r.random()) for i in range(9)],2.2),1.2,.5)
def bones():return seq([(0,rate(F('crack'),1.25),0),(.012,rate(F('crack2'),1.5),-3),(0,gl(210,70,.12,18),0)],1.2)
S={# name: (maker, level in dB)
'HIT':(lambda:seq([(0,rate(F('boom'),.75),0),(0,rate(F('fist'),.9),-3),(0,F('rock'),-3),(.02,rate(F('stone'),.8),-5),(.05,rate(F('gravel')[:SR*2],1),-12)],3),3),
'boom':(lambda:F('boom'),-3),'boomfar':(lambda:bp(rate(F('boom'),.6),None,260),-3),'heavy':(lambda:seq([(0,rate(F('step'),.6),0),(0,rate(F('boom'),1.4),-4)],.8),-6),'thud':(lambda:rate(F('fist'),1.2)[:SR//2],-8),'stone':(lambda:F('stone'),-6),
'creak':(lambda:F('creak'),-7),'crack2':(lambda:F('crack2'),-6),'snap':(lambda:seq([(0,rate(F('crack'),1.5),0),(0,rate(F('whip2'),1.2),-8)],.9),-2),'bone':(bones,1),'boneecho':(lambda:verb(bones(),2.2,.8),-1),'crumble':(lambda:F('gravel')[:int(1.6*SR)],-8),'icecrack':(lambda:seq([(0,F('ice'),0),(.05,F('crack2'),-3)],2),-3),
'whip':(lambda:F('whip'),-5),'whoosh':(lambda:F('whoosh'),-8),'whooshlong':(lambda:F('whooshlong'),-8),'whooshmid':(lambda:F('whooshmid'),-9),'wind':(lambda:F('wind'),-13),'riser':(lambda:F('riser'),-8),'slide':(lambda:F('slide'),-6),'step':(lambda:F('step'),-8),'steps':(lambda:seq([(k*.36,rate(F('step'),.9+.1*(k%2)),0) for k in range(5)],2),-8),
'drip':(lambda:verb(gl(900,1700,.07,22),.9,.6),-12),'gulp':(lambda:seq([(0,gl(230,420,.10,8),0),(.12,gl(420,150,.14,10),0)],.35),-9),'zip':(lambda:gl(500,3200,.28,2)*.6+nz(blow(.28,800,6000,.02,.1))*.5,-7),'zipper':(lambda:st(env(bp(noise(.6),1200,6500)*(np.sin(2*np.pi*70*T(.6))>0),.03,.1)),-13),
'doorslam':(lambda:seq([(0,rate(F('chair'),.8),0),(0,rate(F('boom'),1.6),-3)],.9),-4),'doorbreak':(lambda:seq([(0,F('chair'),0),(.03,F('crack2'),-3),(.10,rate(F('chair'),.7),-4)],1.6),-2),'locker':(lambda:seq([(0,sum(tone(f,.7,9)*g for f,g in((178,1),(413,.7),(742,.5),(1290,.3))),0),(0,rate(F('fist'),1.3),-2)],.8),-4),'metal':(lambda:verb(sum(tone(f,1.1,5)*g for f,g in((230,1),(587,.8),(911,.6),(1723,.35),(2630,.2))),.8,.3),-6),'clang':(lambda:verb(sum(tone(f,1.4,4)*g for f,g in((311,1),(803,.8),(1377,.6),(2210,.4),(3480,.2))),.8,.3),-6),'plate':(lambda:sum(tone(f,.7,8)*g for f,g in((523,1),(1290,.6),(2475,.3))),-9),
'grab':(lambda:rate(F('fist'),1.7)[:int(.3*SR)],-8),'pen':(lambda:seq([(k*.16,blow(.12,2500,7000,.03,.05),-3*(k%2)) for k in range(5)],.9),-14),'button':(lambda:seq([(0,tone(1900,.05,60),0),(.03,tone(900,.05,60),-3)],.12),-10),'beep':(lambda:st(env(np.sin(2*np.pi*880*T(.22)),.004,.05))*.7,-15),'clock':(lambda:seq([(0,tone(2100,.05,70),0),(0,tone(520,.08,45),-4)],.12),-10),'bell':(bell,-13),
'shutter':(lambda:seq([(0,blow(.04,1500,9000,.001,.03),0),(.07,blow(.05,1200,8000,.001,.04),-2)],.2),-9),'whistle':(lambda:st(env(np.sin(2*np.pi*(2350*T(.55)+12*np.sin(2*np.pi*27*T(.55))/6)),.02,.08)),-13),'horn':(lambda:st(env(sum(np.sign(np.sin(2*np.pi*f*T(.6)))*.4 for f in(370,466)),.02,.1)),-14),
'glass':(glass,-6),'egg':(egg,-3),'pour':(lambda:blow(1.1,500,3500,.1,.3),-13),'water':(lambda:F('drops')[:SR*3],-7),'brush':(lambda:seq([(k*.14,blow(.12,2000,8000,.03,.05),0) for k in range(7)],1.1),-13),'tyre':(lambda:blow(.9,300,2600,.02,.5),-8),'brake':(lambda:gl(2100,1500,1.0,1.2)*.5+nz(blow(1.0,1200,5000,.05,.4))*.5,-11),'sigh':(lambda:blow(.9,350,2200,.2,.5),-9),'inhale':(lambda:blow(.8,900,4500,.55,.12),-10),'atchoum':(lambda:seq([(0,st(nz(voicey(420,.18,AH,2))),-2),(.20,blow(.45,700,7000,.005,.3),2)],.8),-3),'thread':(lambda:blow(.5,2500,8000,.2,.2),-17),'hug':(lambda:blow(.6,150,1200,.08,.4),-9),'boing':(lambda:st(env(np.sin(2*np.pi*(180*T(.6)+9*np.sin(2*np.pi*11*T(.6))*np.exp(-T(.6)*4))),.004,.3)),-9),
'rumble':(lambda:st(bp(noise(2.5),None,90)*np.exp(-T(2.5)*1.1)),-3),'drumhit':(lambda:seq([(0,rate(F('drum'),.7),0),(0,gl(95,42,.5,6),0)],.8),-5),'drone':(drone,-14),'engine':(engine,-14),'crowd':(lambda:crowd(4,0),-15),'cheer':(lambda:crowd(5,1),-10),'laughs':(laughs,-9),'birds':(birds,-17),'crickets':(crickets,-24),'cris':(cris,-9),'strain':(strain,-11),'chairsoft':(lambda:rate(F('chair'),1.3)[:SR//2],-8)}
LOOP={'wind','engine','drone','crowd','cheer','crickets'};M={};blows=[]
def snd(n):
    if n not in M:M[n]=(nz(np.asarray(S[n][0]())),S[n][1])
    return M[n]
miss=set()
for c in ORD:
    H=J['ch'][str(c)];o=OFF[c]
    for q in H['sfx']:
        nme=q['n'];nme='cheer' if nme=='crowd' and c==6 else nme
        if nme not in S:miss.add(nme);continue
        x,db=snd(nme);db-=7 if c==8 and nme=='HIT' and abs(q['t']-H['voice'][5])<1 else 0 # 'Et tu tires' has to be heard
        r=q.get('r') or 1;x=rate(x,r) if r!=1 else x;e=q.get('end');s=o+q['t'];pan=.25*np.sin(q['t']*7.3) if nme not in('HIT','bone') else 0
        if nme in LOOP and e and e-q['t']>len(x)/SR:
            k=int(.4*SR);f=np.linspace(0,1,k)[:,None];y=x
            while len(y)<(e-q['t'])*SR:y=np.concatenate([y[:-k],y[-k:]*(1-f)+x[:k]*f,x[k:]])
            x=y
        lv=db+max(-10,q.get('db',0)*.6);put(fx,x,s,lv,.25 if nme in LOOP else 0,.4 if nme in LOOP else .05,pan,o+e if e else None)
        if nme in('HIT','bone') :blows.append(s)
    for s in H['shots']:
        if s['whip']:put(fx,F('whip2'),o+s['t0']-.16,-13)
    for i,t in enumerate(H['voice']):
        a,r=sf.read(f'maman/voice/{c}/{i}.wav');k=int(len(a)*SR/r);a=np.interp(np.arange(k)*r/SR,np.arange(len(a)),a);put(vo,st(a),o+t,0,.004,.02)
if miss:sys.exit('no sound for '+', '.join(sorted(miss)))
# ---- voice: rumble off, a little presence, then an even level
vo=bp(vo,85);vo=vo+.35*bp(vo,2800,7500);p=np.sqrt(fftconvolve((vo[:,0]**2),np.ones(int(.12*SR))/int(.12*SR),'same').clip(1e-9));th=np.percentile(p[p>.01],60);g=np.where(p>th,(p/th)**-.45,1);vo*=g[:,None];vo/=abs(vo).max()
# ---- music, written here: soft plucked notes, a pad, a bass and light drums
def hz(m):return 440*2**((m-69)/12)
PK={}
def pluck(m,kind):
    if (m,kind) not in PK:
        f=hz(m);t=T(2.2 if kind=='piano' else .9)
        if kind=='piano':x=sum(a*np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-t*(1.6+.9*k)) for k,a in((1,1),(2,.45),(3,.22),(4,.12),(5,.05)));x*=np.minimum(1,t/.006)
        else:x=sum(a*np.sin(2*np.pi*f*k*t)*np.exp(-t*q) for k,a,q in((1,1,7),(2,.35,12),(3.9,.25,26)));x*=np.minimum(1,t/.002)
        PK[(m,kind)]=st(x*.5)
    return PK[(m,kind)]
def pad(ms,d):
    t=T(d);L=R=0
    for m in ms:
        f=hz(m)
        for dt,sd in((-.0016,0),(.0017,1),(0,2)):
            x=np.sin(2*np.pi*f*(1+dt)*t+sd)+.25*np.sin(4*np.pi*f*(1+dt)*t);L=L+x*(1 if sd!=1 else .5);R=R+x*(1 if sd!=0 else .5)
    e=np.minimum(1,t/.7)*np.minimum(1,(d-t)/.7).clip(0);return np.stack([L*e,R*e],1)/(len(ms)*3)
CH={'C':(48,(60,64,67)),'Am':(45,(57,60,64)),'F':(41,(57,60,65)),'G':(43,(59,62,67)),'Dm':(50,(57,62,65)),'Em':(40,(59,64,67)),'E':(40,(56,59,64)),'Bb':(46,(58,62,65))}
kick=nz(gl(120,45,.28,11));hat=nz(blow(.05,6000,None,.001,.045))*.5;clap=nz(blow(.14,900,5000,.002,.12));tom=nz(gl(150,70,.4,8))
def music(s,e,style,prog,bpm,db=0):
    b=60/bpm;bar=4*b;i=0;t=s;r=np.random.default_rng(int(s*10));tmp0=s
    while t<e-.3:
        ba,c=CH[prog[i%len(prog)]];d=min(bar,e-t);k=min(1,(i+1)/2);out=lambda q:db-(6 if q>e-bar else 0)
        def P(x,q,v,**kw):
            if q<e-.05:put(mu,x,q,v+out(q),fo=.05,end=e+.4,**kw)
        P(pad(c,d+.5),t,{'play':-17,'sad':-10,'up':-15,'tense':-13,'warm':-9}[style])
        if style=='play':
            pat=[0,1,2,1,0,2,1,2] if i%2==0 else [2,1,0,1,2,2,1,0]
            for h,q in enumerate(pat):
                if (h+i*3)%7!=5:P(pluck(c[q]+12,'mar'),t+h*b/2,-9-(h%2)*3,pan=.3*np.sin(h+i))
            for h in(0,2):P(pluck(ba,'mar'),t+h*b,-7)
            for h in(1,3):P(hat,t+h*b,-24)
        if style in('sad','warm'):
            pat=[(0,c[0]),(1,c[1]),(1.5,c[2]),(2.5,c[1]+12),(3,c[2])] if i%2==0 else [(0,c[2]),(1.5,c[1]),(2,c[0]+12),(3,c[2])]
            for q,m in pat:P(pluck(m,'piano'),t+q*b,-7,pan=.15*np.sin(m))
            P(pluck(ba,'piano'),t,-8)
            if style=='warm' and i>1:
                for q in(0,2):P(kick,t+q*b,-17)
                P(pluck(c[2]+12,'piano'),t+3.5*b,-10)
        if style=='up':
            for h in range(4):P(kick,t+h*b,-10);P(hat,t+(h+.5)*b,-20)
            for h in(1,3):P(clap,t+h*b,-17)
            for h in range(8):
                if h not in(3,):P(pluck(c[(h*2+i)%3]+12,'mar'),t+h*b/2,-9,pan=.3*np.sin(h))
                P(pluck(ba+(12 if h%2 else 0),'mar'),t+h*b/2,-9)
        if style=='tense':
            for h in(0,.75,1.5,2,2.75,3.5):P(tom,t+h*b,-12-(3 if h%1 else 0),pan=.2*np.sin(h*3))
            for h in range(8):P(pluck(ba+12,'mar'),t+h*b/2,-13)
        t+=bar;i+=1
v=lambda c,i:OFF[c]+J['ch'][str(c)]['voice'][i];z=lambda c,i:v(c,i)+J['ch'][str(c)]['dur'][i];fin=lambda c:OFF[c]+J['ch'][str(c)]['frames']/24;ev=lambda c,n:OFF[c]+J['ch'][str(c)]['events'][n]
music(v(1,0),ev(1,'fall1')-.45,'sad',['Am','F','Dm','E'],72,-1)
music(v(1,5)-.3,z(1,20),'play',['C','Am','F','G'],108)
music(v(1,21)-.2,fin(1)-.2,'sad',['Am','F','C','E'],66)
music(.2+OFF[3],v(3,7)-.1,'play',['Am','Am','Dm','E'],116)
music(v(3,16),ev(3,'dash')-.1,'play',['C','F'],100,-2);music(z(3,19)+1,fin(3)-.1,'warm',['F','G','C','C'],84)
music(OFF[4]+.2,z(4,9),'play',['C','F','G','C'],120)
music(v(4,12),v(4,16)-.3,'warm',['F','C','G','Am'],84,1);music(v(4,17),fin(4)-.2,'sad',['Am','F','C','G'],64)
music(OFF[5]+.2,v(5,5)-.2,'sad',['Dm','Am','Bb','F'],60);music(v(5,7),z(5,8)+.3,'tense',['Dm','Dm'],112,-2);music(v(5,9)-.2,v(5,14)-.1,'warm',['F','C','Dm','Bb'],74);music(v(5,15),fin(5)-.3,'sad',['Dm','Bb','F','C'],58)
music(OFF[6]+.1,z(6,12)+.1,'up',['C','G','Am','F'],128);music(v(6,16),fin(6)-.3,'sad',['Am','F','Dm','E'],60)
music(OFF[9]+.3,z(9,3),'play',['Am','F'],84,-3);music(v(9,5)-.2,v(9,13)+2,'sad',['Am','F','C','G'],62);music(v(9,14),z(9,18),'play',['C','Am','Dm','G'],104);music(v(9,20)-.2,v(9,25)-.1,'warm',['F','C','G','Am'],70);music(v(9,29),v(9,30)-.1,'warm',['C','F'],96)
music(OFF[7]+.3,v(7,4)-.2,'sad',['Am','Em','F','E'],62);music(v(7,8),v(7,16)-.1,'tense',['Am','Am','F','E'],138,1);music(v(7,16)+.2,z(7,17)+.1,'sad',['F','E'],60)
music(OFF[8]+.3,v(8,5)-.1,'warm',['F','G','Am','C'],76);music(v(8,5),z(8,7)+.2,'tense',['C','F','G','G'],132,1);music(v(8,8)-.2,v(8,12)-.4,'warm',['C','G','Am','F'],78);music(v(8,13)-.1,fin(8)-.3,'warm',['F','C','G','Am'],72,1)
music(OFF[10]+.3,v(10,8)-.1,'play',['Am','Dm','E','Am'],112);music(v(10,9),fin(10)-.4,'play',['C','G','F','C'],120)
mu=verb(mu,1.4,.22)[:N]
# ---- near-silence before the big blows, then voice in front of everything
gt=np.ones(N)
for s in blows:
    for(a,b,k) in((s-.16,s-.01,.06),(s,s+1.0,None)):
        i,j=max(0,int(a*SR)),min(N,int(b*SR))
        if k:gt[i:j]=np.minimum(gt[i:j],k)
        else:mu[i:j]*=np.linspace(.15,1,j-i)[:,None]
gt=np.convolve(gt,np.ones(480)/480,'same');mu*=gt[:,None];fx*=np.maximum(gt,.25)[:,None]
w=int(.18*SR);sp=np.convolve((abs(vo[:,0])>.01).astype('f4'),np.ones(w,'f4')/w,'same').clip(0,1) if N<SR*20 else fftconvolve((abs(vo[:,0])>.01).astype('f8'),np.ones(w)/w,'same').clip(0,1)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
on=sp>.5;V=rms(vo[on]);fg=10**(-8*np.clip(sp*2,0,1)/20);mg=10**(-5*np.clip(sp*2,0,1)/20)
hw=np.zeros(N)
for s in blows:hw[int((s-.02)*SR):int((s+.20)*SR)]=1
hw=np.convolve(hw,np.ones(960)/960,'same');fg=fg*(1-hw)+hw*10**(-1/20)
mu*=10**((V-15-rms(mu[on]*mg[on][:,None]))/20)
bed=fx*.95*fg[:,None]+mu*mg[:,None]
# where a line would be less than 9 dB over the rest, pull the rest down for that line
low=99
for c in ORD:
    for i in range(len(J['ch'][str(c)]['voice'])):
        a,b=int(v(c,i)*SR),int(z(c,i)*SR);q=hw[a:b]<.5;q=q if q.sum()>SR*.1 else np.ones(b-a,bool);d=rms(vo[a:b][q])-rms(bed[a:b][q])
        if d<12:
            k=np.ones(b-a)*10**((d-12)/20);r=min(int(.05*SR),(b-a)//8);k[:r]=np.linspace(1,k[0],r);k[-r:]=np.linspace(k[-1],1,r);k=k*(1-hw[a:b])+hw[a:b];bed[a:b]*=k[:,None]
        low=min(low,rms(vo[a:b][q])-rms(bed[a:b][q]))
mix=vo+bed;print('length',round(TOT,2),'s; voice over the rest, worst line',round(low,1),'dB; cues',sum(len(J['ch'][str(c)]['sfx']) for c in ORD));sf.write(sys.argv[2],mix/abs(mix).max()*.9,SR,subtype='FLOAT')
sf.write(sys.argv[2].replace('.wav','_bed.wav'),bed,SR,subtype='FLOAT') if '--bed' in sys.argv else None
