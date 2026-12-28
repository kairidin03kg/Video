import json,numpy as np,soundfile as sf,subprocess,sys,os
from scipy.signal import butter,sosfiltfilt,sosfilt,fftconvolve
SR=48000;TL=json.load(open('timeline.json'));c=TL['c'];vo=TL['vo'];N=int(TL['total']*SR);rng=np.random.default_rng(7)
bus={k:np.zeros((N,2)) for k in('vo','sfx','mus','amb')}
def add(b,x,t,g=1,pan=0):
    if x.ndim==1:x=np.stack([x*min(1,1-pan),x*min(1,1+pan)],1)
    i=int(round(t*SR))
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];bus[b][i:i+len(x)]+=x*g
def lp(x,f,o=2):return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x,axis=0)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x,axis=0)
F={}
def S(n):
    if n not in F:a,_=sf.read(f'sfx/{n}.wav');F[n]=a/np.abs(a).max()
    return F[n]
PK=dict(boom1=.003,boom2=.013,clang=.001,crash1=.016,crash2=.255,crash3=.182,flip=.305,rewind=1.945,stomp=.009,subdrop=.022,tick=.001,whoosh1=.869,whoosh2=2.862,whoosh3=.194,collapse=.097)
def hit(n,t,g=1,rate=1,pan=0,cut=None,rev=False):
    a=S(n);
    if rate!=1:
        i=np.arange(0,len(a)-1,rate);a=np.stack([np.interp(i,np.arange(len(a)),a[:,k]) for k in range(a.shape[1])],1) if a.ndim>1 else np.interp(i,np.arange(len(a)),a)
    if cut:a=a[:int(cut*SR)].copy();f=min(len(a),int(.08*SR));e=np.linspace(1,0,f);a[-f:]=(a[-f:].T*e).T
    add('sfx',a,t-PK.get(n,0)/rate,g,pan)
# ---- synth
def env(n,a,r):e=np.ones(n);A=max(1,int(a*SR));R=max(1,int(r*SR));e[:A]=np.linspace(0,1,A)**1.5;e[-R:]*=np.linspace(1,0,R)**1.3;return e
hz=lambda m:440*2**((m-69)/12)
def saw(f,n,d=0):p=(np.arange(n)/SR*f*(1+d)+rng.random())%1;return 2*p-1
def pad(t,d,notes,g=.1,cut=900,a=.6,r=.8):
    n=int(d*SR);L=np.zeros(n);R=np.zeros(n)
    for m in notes:
        for k in(-.004,.0005,.0045):
            L+=saw(hz(m),n,k);R+=saw(hz(m),n,-k*1.1)
    x=lp(np.stack([L,R],1),cut,3)/len(notes);add('mus',x*env(n,a,r)[:,None],t,g)
def bass(t,m,d=.22,g=.3):
    n=int(d*SR);x=saw(hz(m),n)*.6+np.sin(2*np.pi*hz(m-12)*np.arange(n)/SR);x=lp(x,420);add('mus',x*np.exp(-np.arange(n)/SR*7)*env(n,.004,.03),t,g)
def kick(t,g=.6):
    n=int(.32*SR);u=np.arange(n)/SR;x=np.sin(2*np.pi*(48*u+ (95/28)*(1-np.exp(-28*u))))*np.exp(-u*11);add('mus',x,t,g)
def tom(t,f=95,g=.4,pan=0):
    n=int(.4*SR);u=np.arange(n)/SR;x=np.sin(2*np.pi*(f*u+f*.03*(1-np.exp(-20*u))))*np.exp(-u*10)+lp(rng.normal(size=n),1500)*.4*np.exp(-u*45);add('mus',x,t,g,pan)
def hat(t,g=.08,pan=.2):
    n=int(.06*SR);u=np.arange(n)/SR;add('mus',hp(rng.normal(size=n),7000)*np.exp(-u*70),t,g,pan)
def key(t,m,g=.25,d=2.6,pan=0):
    n=int(d*SR);u=np.arange(n)/SR;f=hz(m);x=sum(np.sin(2*np.pi*f*k*u*(1+.0003*k*k))*a*np.exp(-u*(1.3+.9*k)) for k,a in((1,1),(2,.45),(3,.18),(4,.10),(6,.04)));add('mus',x*env(n,.004,.2),t,g,pan)
def riser(t0,t1,g=.3,f0=300,f1=6000):
    n=int((t1-t0)*SR);u=np.linspace(0,1,n);x=rng.normal(size=n);a=lp(hp(x,200),1200);b=hp(x,2500)*.5;s=np.sin(2*np.pi*np.cumsum(60*2**(u*2.2))/SR)*.5;add('mus',(a*(1-u)*.5+b*u+s)*u**2.4,t0,g)
def pulse(t0,t1,root,bpm=132,g=1,drums=True,hats=True):
    q=60/bpm;i=0;t=t0;pat=[0,0,12,0,0,10,0,7]
    while t<t1-.05:
        bass(t,root+pat[i%8]-(12 if pat[i%8]>7 else 0)*0,q*.5,.26*g)
        if drums and i%4==0:kick(t,.55*g)
        if drums and i%8==6:tom(t,85,.35*g,-.2)
        if hats and i%2==1:hat(t,.07*g,.25*(-1)**(i//2))
        i+=1;t+=q/2
# ---- cues
s=lambda k:c[k]
D=38 # D2
pad(0,s('s5'),[D,D+7,D+12,D+15],.20,700,.15,.25);riser(s('s2')-.2,s('s3'),.16);riser(s('s3'),s('s4'),.22)
heart=S('heart');
hit('subdrop',.06,.55);hit('creak',.9,.30,.8,cut=1.6)
hit('whoosh1',s('s3')-.1,.55,1.1);hit('whoosh3',s('s4')-.05,.4,.8)
hit('boom1',s('s4'),.75,.8);hit('crash1',s('s4')+.02,.32,.7,cut=1.2);hit('rewind',s('s6')-.05,.65,1.6)
hit('stomp',s('s6'),.5)
# attempt 1
pad(s('s6'),s('s8')-s('s6'),[D,D+1,D+12],.13,500,.3,.02);riser(s('s7'),s('s8'),.30);hit('whoosh3',s('s7')+.1,.3);hit('whoosh1',s('s8')-.03,.75,1.2)
def big(t,g=1,sd=0):
    hit('boom1',t,1.0*g,.85);hit('subdrop',t,.8*g);hit('crash1',t+.10,.60*g,[1,.9,1.1][sd%3]);hit('crash3',t+.02,.5*g,.9);hit('stomp',t,.6*g)
big(s('s8'),1,0)
# 200 ms : ticking, suspended
pad(s('s9')-.1,s('s11')-s('s9')+.1,[D+12,D+19,D+20],.09,1100,.3,.15)
q=.25;t=s('s9')
while t<s('s11')-.05:hit('tick',t,.35,1.1);t+=q
hit('whoosh3',s('s9')+.02,.35,.7)
# attempt 10 : run
pulse(s('s11'),s('h2')-.02,D,140,1.0);riser(s('s12'),s('h2'),.26);pad(s('s11'),s('h2')-s('s11'),[D+12,D+15,D+19],.10,1000,.1,.02)
t=s('s11')+.05;k=0
while t<s('h2')-.1:hit('stomp',t,.26,1.25+.1*(k%2),pan=.15*(-1)**k);t+=1/4.8;k+=1
hit('whoosh1',s('h2')-.02,.75);big(s('h2'),1,1)
# attempt 100
hit('whoosh3',s('s13')+.15,.4,.9);pad(s('s13'),s('h3')-s('s13'),[D,D+6,D+12],.13,600,.3,.02);tom(s('s13')+.1,80,.4);tom(s('s13')+.5,80,.4);tom(s('s13')+.9,75,.45);riser(s('h3')-1,s('h3'),.24)
hit('creak',s('h3')-1.2,.3,.9,cut=1.0);hit('whoosh1',s('h3')-.02,.65,1.2);hit('clang',s('h3'),.85,.8);hit('boom2',s('h3'),.9);hit('stomp',s('h3'),.6)
hit('whoosh2',s('s14')+1.0,.45,2.2,cut=1.4);
for i,m in enumerate((86,93,98)):key(s('s14')+(s('s15')-s('s14'))*.70+i*.05,m,.16,1.2)
# 412 dodge
pulse(s('s15'),s('s17'),D+3,132,.8);pad(s('s15'),s('s17')-s('s15'),[D+15,D+19,D+22],.09,1200,.2,.2);hit('whoosh1',s('s15')+.55,.85,.75);hit('whoosh2',s('s16')+.35,.4,1.6,cut=2.0);hit('subdrop',s('s15')+.5,.4)
# reveal
hit('whoosh3',s('s17')+.45,.35,.7);pad(s('s17'),s('s20')-s('s17')+.4,[D+3,D+10,D+15,D+19],.15,900,.5,.5)
for i,(dt,m) in enumerate(((.0,74),(.45,77),(.9,81),(1.6,79))):key(s('s18')+dt,m,.24)
key(s('s19')+.05,82,.2);key(s('s19')+.5,81,.2)
# return
pad(s('s20'),s('s21')-s('s20')+.1,[D-2,D+5,D+10,D+14],.16,800,.3,.2);tom(s('s21'),80,.6);kick(s('s21'),.7);hit('stomp',s('s21')+.35,.7,.8);hit('whoosh3',s('s21')+.15,.5);riser(s('s21'),s('s22'),.26);hit('creak',s('s21')+.2,.25,.85,cut=1)
# montage
M=c['m'];pulse(M[0],s('s23')-.0,D,150,1.05);pad(M[0],s('s23')-M[0],[D+12,D+15,D+19,D+24],.10,1500,.05,.2)
for i in range(6):
    hit('whoosh3',M[i]+.03,.55,1+.12*(i%3),pan=.25*(-1)**i);hit(['boom2','stomp','whoosh1','clang','subdrop','whoosh3'][i],M[i]+.14,[.75,.8,.5,.35,.5,.5][i],1.1,cut=.6)
for i in range(4):hit('tick',M[6]+(s('s23')-M[6])*(.13+.14*i),.8,.8);hit('flip',M[6]+(s('s23')-M[6])*(.13+.14*i),.16,1.6)
# 7000
hit('whoosh1',(s('s23')+s('s24'))/2,.6,.85);hit('subdrop',(s('s23')+s('s24'))/2,.5);pad(s('s23'),s('s25')-s('s23'),[D,D+7,D+13,D+15],.13,650,.4,.5)
hit('creak',s('s24')+.5,.32,1.15,cut=1.6);key(s('s24')+(s('s25')-s('s24'))*.6,86,.2);key(s('s24')+(s('s25')-s('s24'))*.6+.12,93,.14)
# 9999 : quiet
pad(s('s25'),s('s27')-s('s25'),[D,D+7,D+12,D+17],.12,600,.6,.3)
t=s('s25')+.2;k=0
while t<s('s26')-.2:hit('stomp',t,.30,.75,pan=.1*(-1)**k);t+=.95/1.8;k+=1
add('sfx',heart[:int((s('s28')-s('s26')+.3)*SR)],s('s26'),.45)
# 10000
hit('subdrop',s('s27'),.7);pad(s('s27'),s('s29')-s('s27'),[D-12,D,D+1,D+7],.20,700,.05,.02);riser(s('s27')+.2,s('s29'),.42);hit('creak',s('s27')+.7,.4,.7,cut=1.4);hit('whoosh1',s('s29')-.02,.85,1.0)
# silence s29+ -> h4 : only a high ring
n=int((s('h4')-s('s29'))*SR);u=np.arange(n)/SR;add('sfx',np.sin(2*np.pi*2350*u)*env(n,.15,.02),s('s29'),.018)
hit('tick',s('h4')-.06,.5,1.2);h4=s('h4');big(h4+.03,1.15,2);hit('clang',h4+.03,.8,.62);hit('boom1',h4+.06,.7,.55)
# crack spreading
hit('crash3',s('s30')+.7,.30,1.5,cut=.5);hit('crash3',s('s30')+1.3,.35,1.35,cut=.5);hit('creak',s('s30')+1.3,.45,.8,cut=1.8)
pad(s('s30')+.2,s('s32')-s('s30')-.2,[D+12,D+13,D+19],.10,900,.8,.02);riser(s('s31')-.5,s('s32'),.42);
for i in range(6):hit('flip',s('s31')+.05+i*.11,.35,1.2+.1*i,pan=.3*(-1)**i)
t=s('s32');big(t,1.2,0);hit('collapse',t+.12,.95,.9);hit('clang',t+.05,.6,.5);hit('crash2',t+.7,.6,.8);hit('crash1',t+1.0,.5,.75);hit('clang',t+1.35,.35,.9,pan=.4);hit('stomp',t+1.6,.4);hit('clang',t+1.95,.22,1.2,pan=-.4)
# after: warm major (F / Bb / C / F)
F2=41;a=s('s32')+.6
seq=[(a,s('s34')+.1,[F2,F2+7,F2+12,F2+16]),(s('s34'),s('s36')+.1,[F2-7,F2+5,F2+9,F2+12]),(s('s36'),s('s38')+.1,[F2-5,F2+7,F2+11,F2+14]),(s('s38'),TL['total'],[F2-12,F2,F2+12,F2+16,F2+19])]
for x,y,nn in seq:pad(x,y-x+.3,nn,.17,1000,.7,.9)
hit('clock',0,0);tk=s('tick');i=0
while tk+i<s('s34')+.6:hit('tick',tk+i,1.0,.55);hit('stomp',tk+i,.35,1.3);i+=1
for dt,m in((.05,77),(.75,81),(1.4,84)):key(s('s34')-.4+dt,m,.20)
for dt,m in((.1,82),(.8,81),(1.5,79)):key(s('s36')+dt,m,.17)
for dt,m in((.1,77),(.6,81),(1.1,84),(1.9,89),(2.9,84),(3.4,89)):key(s('s38')+dt,m,.24,3.2)
hit('flip',s('s38')+.35,.3,1.3)
# ambience
w=S('wind');w=np.concatenate([w[:-SR]*1,]);r=int(np.ceil(N/len(w)));f=SR//2;W=np.zeros(N+len(w))
p=0
while p<N:
    x=w.copy();x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);W[p:p+len(x)]+=x[:len(W)-p];p+=len(x)-f
bus['amb'][:]=lp(W[:N],2500)[:,None]*.10
# hard silence gate for music right before big hits
g=np.ones(N)
for k,l in(('s29',c['h4']-c['s29']),):
    a,b=int(s(k)*SR),int((s(k)+l)*SR);r=int(.03*SR);g[a:b]=0;g[a-r:a]=np.linspace(1,0,r)
bus['mus']*=g[:,None];bus['amb']*=(.25+.75*g)[:,None]
# voice
V=json.load(open('vo/pick.json'))
def comp(x,th=.18,ra=3):
    e=np.sqrt(np.maximum(lp(x*x,18,1),1e-9));gn=np.where(e>th,(th/e)**(1-1/ra),1);return x*gn
for k,t in vo.items():
    a,sr=sf.read(V[k]);assert sr==24000
    from scipy.signal import resample_poly
    a=resample_poly(a,2,1);a=hp(a,75 if k!='15' else 140);a=a+.35*hp(a,3500,1)
    rms=np.sqrt((a[np.abs(a)>.01]**2).mean());a=comp(a*.16/rms);add('vo',a,t,1.0)
v=bus['vo'].mean(1);e=np.sqrt(np.maximum(lp(v*v,6,1),0));e=np.maximum.reduce([e,np.roll(e,-int(.12*SR)),np.roll(e,-int(.25*SR))]);k=np.clip(e/.05,0,1);k=np.maximum(sosfilt(butter(1,5,'low',fs=SR,output='sos'),k),0)
duckM=10**(-12*k/20);duckS=10**(-9.5*k/20)
# reverb for sfx/music
n=int(1.6*SR);ir=rng.normal(size=(n,2))*np.exp(-np.arange(n)/SR*3.6)[:,None];ir=lp(hp(ir,250),5000);ir/=np.sqrt((ir**2).sum(0))
def rev(x,g):return x+g*np.stack([fftconvolve(x[:,i],ir[:,i])[:N] for i in(0,1)],1)
sfx=np.tanh(rev(bus['sfx'],.22)*.9);mus=rev(bus['mus'],.18)*g[:,None]
vv=rev(bus['vo'],.035)
mix=vv*1.12+sfx*1.0*duckS[:,None]+mus*.78*duckM[:,None]+bus['amb']*duckS[:,None]
fo=int(.5*SR);mix[-fo:]*=np.linspace(1,0,fo)[:,None]
os.makedirs('out',exist_ok=True);sf.write('out/premix.wav',mix/max(1,np.abs(mix).max())*.98,SR,subtype='FLOAT')
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
K=k>.6
print('while speaking: vo %.1f sfx %.1f mus %.1f dB'%(db(vv[K]),db((sfx*1.0*duckS[:,None])[K]),db((mus*duckM[:,None])[K])))
q=subprocess.run(['ffmpeg','-hide_banner','-i','out/premix.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json','-f','null','-'],capture_output=True,text=True).stderr;m=json.loads(q[q.rindex('{'):q.rindex('}')+1]);print({k:m[k] for k in('input_i','input_tp','input_lra')})
gain=-14-float(m['input_i'])
subprocess.run(['ffmpeg','-v','error','-y','-i','out/premix.wav','-af',f'volume={gain+.6}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=60:level=0,aresample=48000','-ar','48000','out/mix.wav'],check=True)
print(subprocess.run(['ffmpeg','-hide_banner','-i','out/mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr[-420:])
a=int(9.2*SR);b=int(10.8*SR);print('line04: vo %.1f sfx %.1f mus %.1f amb %.1f'%(db(vv[a:b]),db((sfx*duckS[:,None])[a:b]),db((mus*.78*duckM[:,None])[a:b]),db((bus['amb']*duckS[:,None])[a:b])))
