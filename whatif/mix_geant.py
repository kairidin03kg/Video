# python3 mix_geant.py out.wav voicedir : the sound of the 30 s test of "Le dernier géant". Real recordings (geant/son/SOURCES.md and those of the earlier films), real music, a voice with its pauses.
# voicedir holds l1_0.wav ... : one file per sentence. dB are against one common level: each recording is first levelled by its loudest tenth of a second.
import sys;VD=sys.argv[2]
_s=open('mix_gateau.py').read();_h=_s[:_s.index("FR={'mz'")].replace('TOT=60.0','TOT=30.0').replace("json.load(open('gateau/son/pieds.json'))","[]")
exec(_h)
J='assets/sfx/geant/'
def neuf(n,f,a,b,lo,hi):# one more recording: name, file, from, to, low cut, high cut
    NEW[n]=(a,b,lo,hi);FIL[n]=f
    if f not in RN:RN[f]=load(J+f+'.wav')
for q in [('jetA','jet1',1.7,7.5,60,9000),('jetB','jet2',1.2,9.5,45,8000),('jetC','jet4',6.6,14.5,45,8000),('mA','mis4',.15,1.1,110,4600),('mB','mis1',5.75,6.35,200,6000),('mC','mis5',.25,.75,250,6000),('mD','mis3',5.7,6.4,200,9000),('feuL','feu',2,17,60,5200),
 ('glA','gla1',.75,2.4,150,9000),('glB','gla2',.3,3.2,250,10000),('glC','gla2',3.9,5.6,250,10000),('glD','gla4',6.0,9.4,200,9000),('neA','nei1',1.4,2.5,150,7000),('neB','nei1',4.4,5.2,150,7000),('vent','tempete',.6,5.2,110,3800),('gouA','goutte2',.15,1.0,200,8000),('gouB','goutte2',2.0,3.6,200,8000),('grot','grotte',2,24,160,7000),('eau','goutte',2,18,150,7000),('cuirA','cuir',2.6,3.5,150,7000),('cuirB','cuir',4.9,5.7,150,7000)]:neuf(*q)
for n,(f,r) in dict(vent=('tempete',1),grot=('grotte',1),eau=('goutte',1),feuL=('feu',1)).items():
    a,b,l,h=NEW[n];AMB[n]=(a,b,l,h);x=RN[f];RC[n]=x;PLACE+=(n,)
def vol(n,t,d,db,f,r=1,lo=None,hi=None,a=0,b=None):# something that goes by: f(u) -> (gain 0..1, place -1..1), u from 0 to 1
    x=cut(n,r,d+.1,a,lo,hi)[:int(d*SR)];x=x/lev(x);m=x.mean(1);u=np.linspace(0,1,len(m));g=np.array([f(v) for v in np.linspace(0,1,200)]);k=np.interp(u,np.linspace(0,1,200),g[:,0]);p=np.interp(u,np.linspace(0,1,200),g[:,1]);put(fx if b is None else b,np.stack([m*k*np.sqrt((1-p)/2*1.0+.0),m*k*np.sqrt((1+p)/2)],1)*1.3,t,db,.02,.06)
bell=lambda c,w:lambda u:np.exp(-((u-c)/w)**2)
# ---------------------------------------------------------------- 1. jets, eight launches, the swarm
vol('jetB',0,2.2,-1,lambda u:(.55+.45*np.exp(-((u-.16)/.16)**2) if u<.45 else .55*np.exp(-((u-.45)/.25)**2),-.3+.9*u),a=1.6)
K_=[3,1,6,4,0,2,5,7];X_=[-.25,-.05,.35,.2,-.6,-.5,.7,.75]
for i in range(8):t=.34+.05*K_[i];e(t-.02,'met4' if 'met4' in NEW else 'fer',-15,X_[i],1.5+.1*i,d=.12);e(t+.14,['mA','mA','mD','mA','mB','mA','mC','mA'][i],-4-(1.5 if i%2 else 0),X_[i],.80+.06*i,fo=.30)
sub(.52,-6,80,40,.4)
vol('feuL',.55,2.42,-2.5,lambda u:(min(1,u*6)*(.75+.25*np.sin(u*21)),.35*np.sin(u*9)),lo=70,hi=2600);vol('feuL',.95,2.0,-7,lambda u:(min(1,u*5),-.6+1.2*u),r=1.35,lo=200,hi=3000,a=5)
for i,t in enumerate([1.12,1.38,1.66,1.95,2.25]):e(t,'mA',-12,[-.6,.5,-.3,.6,0][i],.62+.07*i,fo=.4)
# ---------------------------------------------------------------- 2. the wind; far away the swarm comes nearer
lieu('vent',2.93,6.10,-24,.25,.10,hi=1100)
vol('feuL',3.6,2.47,-6.5,lambda u:(.02+.98*u**2.6,.25),lo=100,hi=2200,a=8);e(3.5,'grince',-30,-.1,.6,d=1.0,w=.2,hi=1500);e(5.05,'oiseau',-31,.5,1,w=.2)
# ---------------------------------------------------------------- 3. seven hits, each with its missile
T8=[6.05,6.17,6.27,6.42,6.53,6.66,6.80];P8=[-.45,.25,.1,.4,-.2,-.35,.5]
for i,t in enumerate(T8):
    vol('mA',max(5.75,t-.42),.44,-6,lambda u:(u**1.5,.8*(1-u)+P8[i]*u),r=1.1+.05*i);e(t-.005,['exp1','exp2','exp3','explose','exp1','exp3','exp2'][i],[1.5,-1.5,-.5,.5,-.5,-2,1][i],P8[i],[1,1.12,.95,1,.88,1.08,.9][i],d=2.2,fo=.9);sub(t,[-1,-6,-5,-2,-5,-6,-1][i],90,32,.5)
e(6.35,'glB',-9,-.3,.8);e(6.75,'gravats',-10,.2,1.1,d=2.6,fo=1.0,lo=180);e(6.95,'neA',-15,-.3,.8);e(7.2,'glC',-15,.4,.9)
# ---------------------------------------------------------------- 4. quiet; the eighth: a dull metal knock, it falls; snow off the tree
lieu('vent',7.45,13.35,-28,.4,.2,hi=1100)
vol('mA',7.60,.63,-9,lambda u:(u**1.3,.9-.8*u),r=.95)
e(8.215,'met1',-3.5,.02,1.0,d=1.5,fo=.8);e(8.217,'toc',-6,0,.8,w=.1);sub(8.217,-13,140,70,.14);e(8.34,'neB',-13,0,.7);e(8.42,'neA',-12,.1,.85,d=.7)
# ---------------------------------------------------------------- 5. two jets like mosquitoes
vol('jetA',8.95,1.25,-5,lambda u:(.10+.90*np.exp(-((u-.45)/.20)**2),-.8+1.6*u),r=1.75,a=.4,lo=250);vol('jetA',9.72,1.35,-5.5,lambda u:(.10+.90*np.exp(-((u-.47)/.18)**2),.8-1.6*u),r=1.95,a=.5,lo=280)
# ---------------------------------------------------------------- 6. the colonel: gloves, jacket, snow under his boots
e(10.98,'cuirA',-9.0,-.2,1.0);e(11.10,'tissu',-9.0,-.25,1.0);e(11.22,'neA',-13.0,-.25,1.1,d=.5);e(11.48,'neB',-13.0,-.2,1.15,d=.5);vol('jetB',10.95,2.4,-19,lambda u:(.6,.5*np.sin(5*u)),r=1.2,a=3,lo=200,hi=2500);e(12.95,'souffle',-21.0,-.2,.8)
# ---------------------------------------------------------------- 7. the street
lieu('foule',13.30,16.05,-21,.15,.25,hi=2600);lieu('vent',13.30,16.05,-28,.2,.2,hi=1100);e(13.42,'aboi',-23.0,.5,.95,w=.4);e(14.5,'cloche',-19.0,-.45,.62,d=3.0,w=.35,fo=1.0,end=16.1)
# ---------------------------------------------------------------- 8. the tunnel
lieu('moteur',16.0,18.12,-18,.05,.08,hi=900);pas(16.03,17.0,.33,-11,('marche','marche2'),.1,.85,.35);pas(16.2,17.2,.36,-13,('marche2','marche'),-.2,.8,.35)
e(16.50,'bois',-7.0,-.4,.8,w=.35);e(16.95,'bois',-9.0,.45,.9,w=.35);e(17.20,'marteau',-10.0,.4,.9,w=.4);e(17.55,'marteau2',-12.0,.3,.9,w=.4)
for i in range(3):put(fx,gl(1480,1480,.07,.05)/3,17.62+.17*i,-15-1*i,.003,.02)
# ---------------------------------------------------------------- 9. the hand holds the rock
lieu('vent',18.1,20.35,-30,.1,.2,hi=700);e(18.35,'sombre',-3.0,0,.62,d=2.0,w=.25,fo=.8,hi=1400,end=20.6);e(18.75,'gravats',-8.0,-.2,.8,d=1.6,fo=.6,end=20.5,hi=3500);e(19.45,'galet',-11.0,.4,.9,w=.4);e(19.78,'galet',-13.0,-.4,1.1,w=.4);e(20.02,'galet',-14.0,.1,.8,w=.4);sub(18.3,-9,46,38,1.6)
# ---------------------------------------------------------------- 10. - 11. the cave, the girl. The world goes silent as she does not hear it
lieu('vent',20.3,26.0,-32,.3,1.0,hi=500);e(20.75,'gouA',-15.0,.5,.9,w=.5);e(22.15,'gouB',-16.0,-.5,1.0,w=.5,d=.8);e(23.1,'glD',-21.0,-.4,.6,d=.6,w=.4)
e(24.42,'tissu2',-13.0,.1,1.05);e(25.55,'neB',-21.0,.1,1.5,d=.25);e(25.68,'pas',-17.0,.1,1.3,d=.12,hi=1200)
# ---------------------------------------------------------------- 12. nothing. Then his heart
lieu('vent',25.70,26.95,-37,.3,.05,hi=420)
def coeur(t,db,r=1):
    for a,k in((0,0),(.27,-5)):sub(t+a,db+k,74*r,33*r,.50);e(t+a,'cogne3',db-7+k,0,.42*r,hi=260,w=.3);e(t+a,'explose',db-9+k,0,.5*r,d=.9,hi=170,fo=.5)
coeur(26.90,3);e(26.98,'glB',-15,.3,1.1,w=.5);e(27.12,'neA',-21,-.2,1.2,w=.3);e(27.20,'glC',-19,-.5,1.2,w=.5)
e(27.62,'grince',-17,-.25,.42,d=.95,w=.4,hi=900,fo=.3);e(27.70,'glA',-14,-.3,.75,w=.4);e(28.72,'veste',-25,-.3,.6,w=.3,hi=1500)
coeur(29.22,-3,1.12)
# ---------------------------------------------------------------- music
z('Strength_of_the_Titans',4,0,2.95,-6.5,.01,.05,0);z('Strength_of_the_Titans',26,6.05,7.75,-6,.005,.9)
z('Comic_Game_Loop_-_Mischief',0,8.95,13.32,-9.5,.02,.25,0)
z('The_Ice_Giants',30,13.30,20.45,-6,.05,.7);z('Piano_Magic_Motive',0,20.30,26.0,-6,.05,1.6,0)
# ---------------------------------------------------------------- the voice
vo=np.zeros((N,2));SAY=json.load(open('geant/voix_test.json'))
for n,t,k,db,p in SAY:
    x=load(f'{VD}/{n}_{k}.wav');x=bp(x,75,14000);m=x.mean(1);m=np.stack([m,m],1);a=np.sqrt(np.percentile(fftconvolve((m**2).mean(1),np.ones(2400)/2400,'same').clip(1e-12),80));put(vo,m/a,t,db,.004,.02,p);print(n,t,round(t+len(x)/SR,2))
en=np.sqrt(fftconvolve((vo**2).mean(1),np.hanning(int(.30*SR))/np.hanning(int(.30*SR)).sum(),'same').clip(1e-12));dk=1/(1+1.25*np.clip(en/.6,0,1.4))
_t=_s[_s.index('def comp('):]
exec(_t[:_t.index('# the music steps back')])
m=np.sqrt(fftconvolve((fx**2).mean(1),np.hanning(int(.25*SR))/np.hanning(int(.25*SR)).sum(),'same').clip(1e-12));mz*=(dk/(1+.45*(m/.9)))[:,None];fx*=(.30+.70*dk)[:,None];am*=dk[:,None]
_t=_t[_t.index('def shelf('):]
_t=_t.replace("out=shelf(comp(fx,1.0,2.4)+am+mz,130,-4.5)","out=shelf(comp(fx,.85,2.6)+am+mz,130,-3.5)+comp(vo,.75,2.2)*1.0").replace('range(60)','range(30)').replace("print('music'","print('voice',E_(vo*.16));print('music'");exec(_t)
