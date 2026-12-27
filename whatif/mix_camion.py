# python3 mix_camion.py out.wav [chapters] : every sound of "100 ans pour arrêter ce camion". Real recordings (camion/son/SOURCES.md and those of the earlier films), real music, the voice with its pauses.
# When: camion/son/cues.json (written by the chapters, cues.js) and camion/son/pieds.json (feet, pieds.py). How each thing sounds: here. Level: dB against the voice; every recording is first levelled by its loudest tenth of a second.
import sys,os,gc
from scipy.signal import sosfiltfilt
from scipy.ndimage import maximum_filter1d,uniform_filter1d
OUT=sys.argv[1];_s=open('mix_gateau.py').read();exec(_s[:_s.index("FR={'mz'")].replace("json.load(open('gateau/son/pieds.json'))","[]"))
FJ=json.load(open('camion/voice/film.json'));CU=json.load(open('camion/son/cues.json'));PI_=json.load(open('camion/son/pieds.json'));CH=[int(c) for c in sys.argv[2].split(',')] if len(sys.argv)>2 else list(range(1,15))
J='assets/sfx/camion/'
def neuf(n,f,a,b,lo,hi,d=J):
    NEW[n]=(a,b,lo,hi);FIL[n]=f
    if f not in RN:RN[f]=load(d+f+'.wav')
for q in [('camA','cam2',7.4,15.6,38,9000),('camB','cam2',9.0,26.0,38,8000),('camR','cam1',2.1,4.6,38,6000),('camI','cam1',8.2,11.9,38,5000),('airA','air1',.35,1.7,120,9000),('klaA','kla3',.88,2.45,90,7000),('klaB','kla1',15.75,17.6,150,8000),
 ('skid','acc1',.05,1.33,150,9000),('crash','acc1',1.355,3.25,35,9000),('crashB','acc2',0,1.9,35,8000),('pneu','pneu1',.02,1.5,300,9000),('criZ','crig',0,3,150,9000),('criN','nina1',0,1.86,250,9500),('hasA','has1',14.5,15.1,200,9000),('hasB','has1',18.1,18.9,200,9000),
 ('ecA','eco1',.3,20.2,250,8000),('ecB','eco2',.3,21.8,300,7000),('clE','cloe',.1,5.2,250,11000),('bebA','beb1',9.0,13.4,250,9000),('bebB','beb2',5.0,8.7,250,9000),('rirA','rirg',.9,6.4,250,8000),('rirP','rirn',.12,.72,250,9000),('rirV','rirh',.05,2.6,100,8000),
 ('bail','bai2',.2,2.0,90,7000),('rou','rou1',.3,3.7,250,9000),('fro','frois',.1,2.55,250,9500),('depA','depl',.15,1.5,300,9500),('depB','depl',4.3,5.6,300,9500),('froB','frois2',.15,1.15,200,9000),('pagA','page',.25,1.1,300,9500),('pagB','page',1.12,1.75,300,9500),
 ('fenA','gcra',1.05,1.35,250,10000),('fenB','gcra',4.0,4.3,250,10000),('fenC','gcra',4.92,5.25,250,10000),('fenD','gcra',5.62,6.6,250,10000),('vitA','gwin',.08,.45,120,10000),('vitB','gwin',.72,1.2,120,10000),('vitC','gwin',1.33,1.75,120,10000),('vitD','gwin2',0,2.4,60,10000),
 ('alA','ala1',.02,11.3,250,7000),('alB','ala3',4.1,17.6,300,7000),('alC','ala3',.05,4.0,300,7000),('hum','hum1',.25,18.4,90,6000),('pleA','pleu',1.35,2.75,150,7000),('renA','reni',.75,1.2,250,8000),('renB','reni',2.7,3.2,250,8000),('souA','sou1',.88,1.65,120,7000),('souB','sou2',1.35,2.5,120,7000),
 ('cuA','cuir2',.3,1.9,150,8000),('cuB','cuir2',3.4,5.0,150,8000),('ticA','tic1',.2,11.8,500,9000),('ticB','tic2',.05,13.4,180,9000),('assA','ass1',2.13,2.58,140,10000),('chA','chu1',.42,1.0,40,6000),('chB','chu2',.48,1.1,40,6000),('maA','main',.4,2.0,500,8000),('maB','main',2.7,4.2,500,8000),
 ('venA','vent1',.4,2.9,110,5000),('feA','feui',.2,8.7,700,9000),('plF','plu1',.2,7.4,150,9000),('plD','plu3',2,16,250,8000),('draA','drap',3.6,6.0,150,7000),('grA','gri1',.1,3.2,90,7000),('grB','gri4',.1,5.5,90,6000),('grC','gri6',.3,4.3,150,7000),('grD','gri5',3.2,7.5,60,7000),('grE','gri2',2.9,5.2,120,7000),
 ('raA','scr1',.2,1.75,150,8000),('raB','scr2',.3,1.6,500,8000),('poA','port1',2.72,3.15,45,8000),('poB','port1',.35,1.1,80,8000),('caA','capo',.72,2.4,60,7000),('poM','portm',.3,2.7,120,8000),('viA','vib2',.02,.56,60,6000),('remA','rem1',1.55,2.5,250,9000),('croA','croq',.25,1.05,250,9000),('croB','croq',6.75,7.3,250,9000),('apA','app1',.4,6.9,250,8000),('quA','quai1',.5,16,120,5000),('peO','oiseau',.55,2.3,900,10000,'assets/sfx/vrai/'),
 ('gouA','goutte2',.15,1.0,200,9000,'assets/sfx/geant/'),('gouB','goutte2',2.0,3.6,200,9000,'assets/sfx/geant/'),('neB','nei1',4.4,5.2,150,7000,'assets/sfx/geant/'),('vst','veste',.3,1.4,150,7000,'assets/sfx/geant/'),('air','tempete',.6,5.2,60,900,'assets/sfx/geant/')]:neuf(*q)
# single steps cut out of the recordings of people walking: bare feet, leather boots, stairs
PAS={}
def decoupe(k,f,lo,hi,n=14,w=.30):
    x=load(J+f+'.wav');m=bp(x,lo,hi);g=np.sqrt(fftconvolve((m**2).mean(1),np.ones(480)/480,'same').clip(1e-12));th=np.percentile(g,99)*.30;o=[];i=0
    while i<len(g)-int(w*SR) and len(o)<n:
        if g[i]>th:o.append(m[max(0,i-240):i+int(w*SR)]);i+=int(.33*SR)
        i+=48
    PAS[k]=[q/lev(q) for q in o]
decoupe('nu','nu1',70,7000);decoupe('bot','bot1',60,8000,8,.42);decoupe('esc','esc1',60,7000,8,.24)
PAS['sol']=[(lambda q:q/lev(q))(cut(n,r)) for n in('marche','marche2') for r in(.86,.95,1.04)];PAS['sab']=[(lambda q:q/lev(q))(cut('neB',r,d=.45)) for r in(1.2,1.35,1.5)]
for n,(f,a,b,l,h) in dict(ecA=('ecA',0,0,0,0)).items():pass
def fond(n,t,end,db,fi=.35,fo=.35,s=0,lo=None,hi=None,r=1,b=None):# a place that lasts: the recording again and again, without a seam
    x=cut(n,r,None,0,lo,hi);x=np.roll(x,-int(s*SR),0);put(am if b is None else b,(lambda q:q/lev(q))(wide(loop(x,end-t))),t,db,fi,fo,0,end)
def passe(n,t,d,db,f,r=1,a=0,lo=None,hi=None):# something that comes or goes: f(u) -> (gain, side), u 0..1; r may be a list of speeds
    if hasattr(r,'__len__'):x=cut(n,1,None,a,lo,hi);v=np.interp(np.arange(int(d*SR))/SR/d,np.linspace(0,1,len(r)),r);i=np.cumsum(v);L_=len(x)-2;i=np.abs((i+L_)%(2*L_)-L_);k=i.astype(int);x=x[k]+(x[k+1]-x[k])*(i-k)[:,None]
    else:x=cut(n,r,d+.1,a,lo,hi)[:int(d*SR)]
    x=x/lev(x);m=x.mean(1);u=np.linspace(0,1,len(m));w=np.linspace(0,1,200);g=np.array([f(v) for v in w]);k=np.interp(u,w,g[:,0]);p=np.interp(u,w,g[:,1]);put(fx,np.stack([m*k*np.sqrt((1-p)/2),m*k*np.sqrt((1+p)/2)],1)*1.3,t,db,.02,.06)
bosse=lambda c,w,p=0:lambda u:(np.exp(-((u-c)/w)**2),p)
def coeur(t,db,r=1):
    for a,k in((0,0),(.27,-5)):sub(t+a,db+k,74*r,36*r,.45);e(t+a,'cogne3',db-7+k,0,.45*r,hi=260,w=.3)
def pieds(t0,t1,who,sol='sol',db=-9,r=1,w=.10,near=3.0,far=.85):
    i=0;q=-9
    for t,n,s,d,v in PI_[str(C_)]:
        if t0-.03<=t<=t1 and n in who and t-q>.07:
            q=t;x=PAS[sol][(i*5+len(n))%len(PAS[sol])];x=rate(x,r*rg.uniform(.95,1.05));i+=1
            put(fx,room(x,.5,w+.02*min(8,d)),max(0,t-.005),db-far*20*np.log10(max(1,d/near))*.5+min(2,1.5*np.log2(max(.4,v)/2.2))+rg.uniform(-.7,.7),.002,.05,-.08 if s=='L' else .08)
def pasr(t0,t1,per,sol,db,pan=0,r=1,w=.15):
    t=t0;i=0
    while t<t1:put(fx,room(rate(PAS[sol][(i*3)%len(PAS[sol])],r*rg.uniform(.95,1.05)),.5,w),t,db+rg.uniform(-1.2,.8),.002,.05,pan);t+=per*rg.uniform(.95,1.05);i+=1
def craie(t,d,db,r=1,pan=.1):e(t,'craie',db,pan,r,d=d,a=.05+.45*rg.random(),fo=.05,w=.05)
AGE=1.0
def effort(t,db,long=0):# he pushes: his breath held, then let go. Deeper as he grows old
    n=['oh1','hu2','eh2','hu1'][int(t*7)%4];e(t,n,db,0,.96*AGE,fo=.12);e(t+.55,'souffle',db-6,0,.85*AGE)
    if long:e(t+.62,'oh2',db-1,0,.90*AGE,fo=.2);e(t+1.35,'souB',db-6,0,.9*AGE)
def verreg(t,db):# a big window
    e(t,'vitD',db,-.2,.9,fo=.6);e(t+.01,'casse',db-3,.3,.92,d=2.6,fo=.8);e(t+.03,'vitB',db-3,.1,.8);sub(t,db-4,120,45,.25)
    for i in range(7):e(t+.35+.17*i+.1*rg.random(),'verre2',db-13-i,rg.uniform(-.7,.7),rg.uniform(1.0,1.5),d=.25,w=.2)
def tole(t,db,r=1,d=1.2):e(t,'grA',db,.15,r,d=d,fo=.35,fi=.05,w=.15)
def son(n,t,db,end):
    E=end or t+2;k=C_
    if n=='moteur':
        if k==1:passe('camA',0,E,db+1,lambda u:(.50+.50*u**1.5,-.45+.5*u),[.80,.86,.92,.98]);passe('camR',0,E,db-3,lambda u:(.4+.6*u,-.3+.4*u),[.7,.75,.8,.85],hi=900);fond('camI',0,E,db-6,.01,.01,r=.55,hi=220)
        else:passe('camA',t,E-t,db+3,lambda u:(.25+.75*u**1.4,-.7+.6*u),[.8,.88,.95]);passe('camR',t,E-t,db,lambda u:(.3+.7*u,-.5+.4*u),[.7,.8],hi=700)
    elif n=='pneus':
        if k==1:passe('skid',2.95,E-2.95,db-4,lambda u:(.30+.70*u,-.3+.4*u),[.92,.95,1.0,.97],hi=7000);e(.02,'airA',db-3,-.3,.85,d=1.2)
        else:passe('skid',t,E-t,db,lambda u:(.35+.65*u,-.3+.4*u),[.95,1.0,.98])
    elif n in('pluie','pluie_douce','pluie_forte'):
        if n=='pluie_forte':fond('plF',t,E,db-3,.02,.6);lieu('pluie',t,E,db-3,.02,.6)
        else:lieu('pluie',t,E,db+(0 if n=='pluie' else -1),.02 if t<.1 else .4,.02 if k==1 else .5)
    elif n=='klaxon':
        E=t+(1.55 if k==1 else 1.35);e(t,'klaA',db+1,-.2,1.75,end=E,fo=.05,w=.12,a=.02);e(t,'klaA',db-1,-.2,2.2,end=E,fo=.05,w=.12,a=.02);e(t,'klaB',db-7,-.2,.72,end=E,fo=.05,w=.15)
        if k==1:e(6.9,'klaA',db+1,-.1,1.75,end=9.15,fo=.02,w=.12,a=.02);e(6.9,'klaA',db-1,-.1,2.2,end=9.15,fo=.02,w=.12,a=.02)
    elif n=='cri':e(t,'criZ',db+1,.1,.97,end=9.16,fo=.015,w=.12)
    elif n=='arret':sub(t,db-1,95,28,1.5);e(t,'sombre',db-7,0,.5,d=2.4,hi=500,fo=1.4,w=.4);e(t,'gouB',db-20,.3,1.3,w=.6)
    elif n=='silence':fond('air',t,E,db-20,.5,.05,hi=380)
    elif n=='craie':
        if k==1:craie(t,.32,db)
        elif k==10:craie(t+.06,.34,db+1);craie(t+.48,.34,db)
        elif k==5:craie(t,.36,db)
        elif k==4:craie(t,.55,db)
        else:craie(t,.34,db)
    elif n=='craies':
        t_=t;i=0
        while t_<E:craie(t_,.10,db-1.5*rg.random(),rg.uniform(1.0,1.25),-.4+.8*(t_-t)/(E-t));t_+=.115;i+=1
    elif n=='craie_ecrit':
        t_=t
        while t_<E:d=rg.uniform(.12,.42);craie(t_,d,db-1.5*rg.random(),rg.uniform(.92,1.15));t_+=d+rg.uniform(.05,.22)
    elif n=='craie_trait':craie(t,.7,db,.9)
    elif n=='metal':e(t,'cogne',db+1,.1,.8,w=.2,hi=2500);e(t+.02,'fer',db-6,.1,.6,w=.25)
    elif n in('effort','effort2'):effort(t,db,n=='effort2')
    elif n=='retour':# ten seconds earlier: the spring of a clock, wound back
        x=cut('remA',1.5)[::-1];put(fx,x/lev(x),t,db,.01,.1);e(t+.62,'ticB',db-3,0,1,d=.4,w=.2)
    elif n=='ecole':fond('ecA',t,E,db-1,.6,1.2);pieds(2.5,6.9,('nina','zi','e1','e2','e3','dame'),'sol',-15);pieds(6.9,18,('nina','zi'),'sol',-13)
    elif n=='cloche':e(t,'clE',db-2,-.35,1.0,d=3.4,fo=1.4,w=.3)
    elif n in('serre','serre2'):e(t,'maA',db-7,0,.8,d=.22,a=.3*(t%1),fo=.08);sub(t,db-3,82,58,.20)
    elif n=='rire_petite':
        e(t,'rirP',db+5,.15,1.0);
        if k==13:e(t+.55,'soeur',db+1,-.2,1.2,d=.7,w=.12)
    elif n=='vibre':
        for i in range(2):e(t+.62*i,'viA',db-3,.1,1.05,d=.48,fo=.06);e(t+.62*i,'cogne',db-22,.1,1.6,d=.3)
    elif n=='vent':e(t,'venA',db-2,-.1,1.0,d=1.9,fi=.12,fo=.7);e(t+.32,'pagB',db-1,.2,1.1);e(t+.75,'pagA',db-5,.45,1.15,d=.5)
    elif n=='pas_course':
        if k==2:pieds(24.9,30,('nina',),'sol',db+2,1.18)
        elif k==3:pieds(t-.05,E,('zi',),'sol',db+3,.92)
        else:pasr(t,E,.21,'sol',db)
    elif n=='attrape':e(t,'froB',db,.1,1.15,d=.45);e(t,'tissu2',db-7,.1,1.2,d=.3)
    elif n=='youpi':e(t,'rirP',db+4,.05,1.03);e(t+.45,'soeur',db,.05,1.22,d=.75)
    elif n=='gouttes_claquent':
        i=0;t_=t
        while t_<E:e(t_,['fenA','fenB','fenC','gouA'][i%4],db-3-5*rg.random(),rg.uniform(-.7,.7),rg.uniform(1.0,1.7),d=.12,w=.15,fo=.05);t_+=rg.uniform(.035,.085);i+=1
    elif n=='pose_bois':e(t,'bois',db+2,.1,.9,w=.1);e(t+.02,'pose',db-6,.1,.8)
    elif n=='coupe':pass# a cut makes no sound
    elif n=='craque':e(t,'croA',db-1,0,.62,d=.5,w=.12,fo=.2);e(t+.05,'fenD',db-9,.1,.7,d=.6,w=.2)
    elif n=='pulpe':e(t,'croB',db-3,0,.45,d=.5,w=.15,fo=.3);e(t+.9,'croA',db-6,.1,.5,d=.7,w=.15,fo=.4);e(t+2.0,'bulles',db-9,0,.8,d=1.0,w=.15,fo=.5,hi=3500)
    elif n=='coeur':
        coeur(t,db)
        if end:
            t_=t+1.25
            while t_<E-.6:coeur(t_,db);t_+=1.25
    elif n=='coeur_un':coeur(t,db+1)
    elif n=='foule':fond('apA',t,E,db,.1,.5,hi=6000);e(t+.1,'foule',db-1,.2,1.05,d=1.6,fo=.5)
    elif n=='pain':e(t,'depB',db,.1,1.0,d=.55);e(t+.55,'croA',db-1,0,.95,d=.5,w=.05);e(t+1.1,'croB',db-4,0,.9)
    elif n=='crayon':
        t_=t
        while t_<E-.1:d=rg.uniform(.10,.3);e(t_,'plume',db,.15,rg.uniform(1.0,1.2),d=d,a=rg.uniform(0,2),fo=.03);t_+=d+rg.uniform(.04,.16)
    elif n=='tole_grince':tole(t,db,.8,1.5)
    elif n=='pose':e(t,'chB',db+1,0,.8,w=.15);e(t+.01,'caA',db-4,.1,.8,d=.7,w=.12)
    elif n=='plie':# the headmaster's car folds in two, a year later, by itself
        e(t,'crash',db-1,0,.52,d=1.75,fo=.7,w=.2);tole(t-.05,db-6,.55,1.6);e(t+.25,'grC',db-9,.2,.6,d=1.4,fo=.5);e(t+.8,'vitC',db-9,-.3,.8);sub(t,db-5,80,32,.9);e(t+1.9,'caA',db-12,.3,.7,d=1.0,w=.3)
    elif n=='bus_grince':tole(t,db-1,.52,1.8);e(t+.3,'grB',db-8,-.2,.45,d=1.6,fo=.6,hi=2500)
    elif n=='bus_pose':e(t,'chB',db,0,.55,w=.25);e(t,'explose',db-5,0,.6,d=1.2,hi=300,fo=.7);sub(t,db-2,70,30,.8);e(t+.05,'caA',db-6,.1,.6,w=.2);e(t+.1,'verre2',db-15,.3,1.1,w=.3)
    elif n=='bus_couche':e(t,'crashB',db-2,0,.60,d=2.4,fo=1.0,w=.3);e(t,'explose',db-3,0,.6,d=1.6,hi=300,fo=.9);sub(t,db,66,28,1.1);tole(t+.25,db-7,.5,1.6);e(t+.4,'verre',db-9,.3,.9,w=.3);e(t+1.4,'caA',db-11,-.2,.65,w=.3)
    elif n=='metal_craque':e(t,'fenC',db+1,.2,.55,w=.35);e(t+.09,'fenA',db-3,-.1,.62,w=.35);tole(t+.1,db-8,.6,.9)
    elif n=='verre_fend':e(t,'fenD',db,.1,.95,d=.8,w=.25);e(t+.02,'vitA',db-3,.1,.9);e(t+.45,'fenB',db-5,.3,1.2,w=.25)
    elif n=='tic_lointain':
        for i in range(3):e(t+.5*i,'ticB',db-1,.1,.96,d=.3,a=.98*i,w=.5)
    elif n=='fete':e(t,'allumette',db+2,.1,1.0,d=.34);e(t+.75,'souffle',db+2,0,1.1);e(t+1.3,'cuillere',db-3,.2,1.0)
    elif n=='page':e(t,'pagA',db+1,.1,rg.uniform(.92,1.05),d=.7)
    elif n=='pages':
        for i in range(9):e(t+.075*i,'pagB',db-1.5*rg.random(),.1,rg.uniform(1.2,1.5),d=.2)
    elif n=='pas_sable':
        if any(t<=p[0]<=E for p in PI_['5']):pieds(t,E,('z35','z48','zi2','zi'),'sab',db+2)
        else:pasr(t,E,.55,'sab',db)
        fond('air',t,E+4.5,db-10,.5,.8,hi=500)
    elif n=='pas_verre':
        q=[p[0] for p in PI_['5'] if t<=p[0]<=E] or [t+.1,t+.62,t+1.12]
        for a in q:e(a,'verre2',db-4,.05,.72,d=.3,w=.45);e(a,'marche',db+1,.05,.8,w=.3)
    elif n=='vide':fond('air',t,E,db-10,.4,.4,hi=420)
    elif n=='quai':lieu('foule',t,E,db-3,.1,.25,hi=2600);fond('quA',t,E,db-5,.1,.25,hi=2200);e(3.4,'goeland',db-6,.5,1.0,w=.4,d=1.6);e(9.2,'cloche',db-8,-.5,.6,w=.4,d=2.5,fo=1.0)
    elif n=='roue_landau':
        t_=t
        while t_<E-.2:d=min(3.2,E-t_);e(t_,'rou',db+1,.1,1.0,d=d,fo=.15,fi=.05);t_+=3.2
    elif n=='bebe_rit':e(t,'bebB',db+3,.1,1.0,d=1.7,fo=.2)
    elif n=='rires':e(t,'rirV',db,-.3,.92,d=1.5);e(t+.12,'freres',db-1,.35,1.0,d=1.6);e(t+.3,'papa',db-2,.1,.95,d=1.5);e(t+.45,'soeur',db-4,-.15,.95,d=.9)
    elif n=='baille':e(t,'bail',db,0,.88*AGE)
    elif n=='pas_escalier':pasr(t,E,.40,'esc',db+2,0,.92,.35)
    elif n=='etagere':e(t,'chaise',db,-.1,.62,d=1.2,w=.3,fo=.2);e(t+.75,'raA',db-9,-.1,.5,hi=1500,d=1.0,w=.3);e(t+.35,'verre2',db-12,-.3,1.2,w=.3);e(t+.95,'verre2',db-13,-.2,1.35,w=.3);effort(t+.05,db-1)
    elif n=='doigt_mur':
        t_=t
        while t_<E:e(t_,'raB',db,.1,rg.uniform(1.0,1.2),d=.16,a=rg.uniform(0,.6),w=.2,fo=.06);t_+=.27
    elif n=='brique':e(t,'raB',db,.05,.62,d=1.0,w=.3,lo=250);e(t+.85,'galet',db+1,.1,.6,w=.3)
    elif n=='papier_sort':e(t,'pagB',db+2,.1,.9,w=.12)
    elif n=='pas_cave':pasr(t,E,.52,'sol',db+2,0,.85,.3)
    elif n=='chanson':# the song Nina learned at school, hummed by a man of sixty-four
        x=cut('hum',.76)[:int((E-t)*SR)];put(fx,room(x/lev(x),.8,.12),t,db+2,.15,.5)
    elif n=='souffle':e(t,'souB',db+1,0,.86*AGE);k==10 and e(t+1.5,'souffle',db-3,0,.8)
    elif n=='coup':e(t,'cogne',db,0,.8,w=.2);e(t+.01,'fer',db-8,0,.5,w=.25);sub(t,db-6,90,45,.25)
    elif n=='pas_nus':
        q=[p for p in PI_[str(k)] if t-.05<=p[0]<=E and p[1][0]=='z']
        if len(q)>1:pieds(t-.05,E,{p[1] for p in q},'nu',db+3,.95,near=5)
        else:pasr(t,E,.30 if k==9 else .48,'nu',db+(0 if k==9 else 1),0,.95)
    elif n=='cran':e(t,'ticB',db+1,.05,1.1,d=.12,a=.98*int(rg.integers(0,8)),w=.15)
    elif n=='metal_pied':e(t,'cogne',db,.1,.9,w=.15,hi=3000);e(t,'fer',db-6,.1,.7,w=.2)
    elif n=='cuir':e(t,'cuA',db,-.1,.75,d=E-t,w=.05,fo=.2)
    elif n=='choc':e(t,'crash',db-1,0,.9,fo=.7,w=.12);sub(t,db-2,95,32,.7);e(t+.02,'cogne2',db-3,0,.7)
    elif n=='verre_gros':verreg(t,db-1)
    elif n=='metal_lent':passe('grB',t,E-t,db-2,lambda u:(min(1,3*u,3*(1-u)+.1),.1),.42,hi=2600);passe('grA',t,E-t,db-4,lambda u:(min(1,2*u,3*(1-u)+.1),-.1),.40,hi=2200);fond('camI',t,E,db-10,.3,.3,r=.4,hi=160)
    elif n=='glisse':e(t,'draA',db,0,.9,d=min(1.2,E-t),fo=.15,fi=.05);e(t+.05,'raB',db-8,0,.7,d=min(1.0,E-t),lo=300)
    elif n=='dos_metal':e(t,'cogne2',db,0,.62,w=.2);e(t+.01,'poA',db-5,0,.55,hi=1200,w=.2);e(t,'tissu',db-10,0,.9)
    elif n=='genoux':e(t,'chA',db,-.1,.75,w=.12);e(t+.13,'chB',db-3,.1,.85,w=.12);e(t+.05,'oh1',db-8,0,.82,fo=.15)
    elif n=='goutte_main':e(t,'gouA',db,0,.85,w=.45,fo=.3);e(t+.002,'goutte',db-6,0,.9,d=.3,w=.45) if 'goutte' in CL else sub(t,db-9,300,180,.07)
    elif n=='tremble':fond('camI',t,E,db+1,.8,.02,r=.4,hi=200);e(t+.5,'verre2',db-8,.4,1.3,d=.2,w=.3);e(t+.9,'verre2',db-6,-.4,1.2,d=.2,w=.3);e(t+1.2,'verre2',db-5,.2,1.4,d=.2,w=.3)
    elif n=='monde':sub(t,db,110,30,1.1);e(t,'explose',db-3,0,.8,d=1.8,hi=700,fo=1.0);e(t,'eclair',db-4,.1,.9,d=2.6,fo=1.4)
    elif n=='pneus_fin':passe('skid',t,1.0,db,lambda u:(1-u**2,-.1),[1.0,.9,.75])
    elif n=='tole_choc':e(t,'crash',db-1,.2,1.0,fo=.6,w=.15);e(t+.32,'crashB',db-3,-.4,.9,d=1.2,fo=.5,w=.2);e(t+.7,'fracas',db-6,.5,.8,w=.2);sub(t,db-3,95,34,.6)
    elif n=='alarmes':fond('alA',t,E,db-2,.05,.4,s=0);fond('alB',t+.25,E,db-3,.05,.4,s=3.0 if t<16.5 else 6.0);fond('alC',t+.5,E,db-7,.05,.4,r=.88)
    elif n=='enfants_calmes':fond('ecB',t,E,db+2,.6,.8)
    elif n=='moteur_fin':# it runs, coughs, and stops for good
        d=E-t;passe('camI',t,d-1.4,db+1,lambda u:(.9 if u<.93 else max(0,(1-u)/.07)*.9,-.1),[.72,.72,.70,.66,.42]);e(E-1.65,'airA',db-1,-.1,.8,d=1.2,fo=.6)
    elif n=='barbe':e(t,'draA',db+2,0,1.25,d=.5,fo=.2);e(t+.75,'tissu',db,0,1.1)
    elif n=='papier_froisse':e(t,'fro',db-1,0,.95,d=E-t,fo=.2)
    elif n=='papier_deplie':e(t,'depA',db,0,1.0,d=E-t,fo=.2)
    elif n=='compte':e(t,'ticB',db-2,-.3,1.35,d=.05,a=.98*int(rg.integers(0,8)),fo=.02)
    elif n=='tissu':e(t,'draA',db,0,.85,d=E-t,fo=.35,fi=.06);e(t+.25,'tissu',db-3,.1,.85);e(t+.95,'souB',db-9,0,.8)
    elif n=='marche_metal':e(t,'poB',db-3,-.2,.9);e(t+.02,'cogne',db-1,-.1,.95,w=.12,hi=3000);e(t+.02,'fer',db-5,-.1,.75,w=.2)
    elif n=='pas_botte':put(fx,room(PAS['bot'][int(t*3)%len(PAS['bot'])],.5,.12),t,db,.002,.08)
    elif n=='souffle_tremble':e(t+.1,'hasA',db-4,.1,.70);e(t+1.0,'renA',db,.1,.9);e(t+2.1,'pleA',db-2,.1,.85,d=.6);e(t+3.1,'renB',db-2,.1,.9)
    elif n=='sanglot_rire':e(t,'pleA',db,.05,.9,d=1.3);e(t+1.35,'papa',db-3,.05,.95,d=.9)
    elif n=='porte_ouvre':e(t-.18,'poB',db-9,.1,1.1,d=.3);e(t,'poM',db-3,.05,1.0,d=2.0,fo=.6,fi=.03)
    elif n=='grillons':fond('ecA',t,E,-60);lieu('foule',t,E,-60);fond('air',t,E,db-8,.4,.4,hi=400);[e(q,'oiseau',db-2,.5,.9,w=.4) for q in(t+.3,)]
    elif n=='maison_calme':
        fond('air',t,E,db-10,.5,.5,hi=350);t_=t+.3;i=0
        while t_<E-.3:e(t_,'ticB',db+1,-.5,.9,d=.25,a=.98*(i%10)+.02,w=.35);t_+=1.0;i+=1
    elif n=='assiette_pose':e(t,'assA',db-1,.1,.9,w=.12)
    elif n=='gateau_pose':e(t,'assA',db-1,0,.62,w=.12,d=.35);e(t+.02,'bois',db-4,0,.7);e(t+.85,'allumette',db-5,.1,1.0);e(t+1.0,'torche',db-12,.1,1.2,d=.5)
    elif n=='ecole_loin':fond('ecA',t,E,db,.4 if t<1 else .15,.03 if k==14 and t<1 else .8,s=5,hi=3800)
    elif n=='vent_feuilles':fond('feA',t,E,db,.4 if t<1 else .2,.03 if t<1 else .8)
    elif n=='horloge_tic':
        t_=t;i=0
        while t_<E-.1:e(t_,'ticB',db+2,-.25,.82,d=.35,a=.98*(i%10)+.02,w=.35);t_+=.5;i+=1
    elif n=='mains':e(t,'maB',db-6,0,.8,d=.5,fo=.2)
    elif n=='cri_nina':e(t,'criN',db-1,.05,1.0,end=TSTOP,fo=.012,w=.12)
    elif n=='monde_doux':sub(t,db-5,70,38,.8);e(t+.35,'peO',db-6,.5,1.0,w=.3);e(t+2.1,'peO',db-9,-.5,1.12,w=.35);e(t+.15,'pagB',db-14,.2,.8)
    else:raise SystemExit('no sound for '+n)
# music: what the chapter asks for -> piece, from second, level, how it comes, how it goes
MU={(1,'suspendu'):('Ice_and_Snow',6,-3,.8,2.0),(2,'tendre'):('Lovely_Piano_Song',0,-4,.05,1.2),(3,'attente'):('Go_On_Without_Me',8,-4,1.2,1.5),(4,'labeur'):('Stunted_Adventure',0,-5,.3,.8),(4,'large'):('Cornfield_Chase',42,-2.5,.05,2.0),
(5,'tendre2'):('Shining_Stars',0,-4,.1,.8),(5,'manque'):('Nostalgic_Piano',0,-3,.6,2.0),(6,'accordeon'):('Champ_de_tournesol',4,-4,.05,.10),(6,'mystere'):('Night_Vigil',216,-3,.8,1.8),(7,'attente'):('Go_On_Without_Me',74,-4,.6,.6),(7,'tension'):('The_Drama',0,-4,.4,1.6),
(8,'labeur2'):('Stunted_Adventure',50,-5,.2,.8),(8,'regard'):('Pond',0,-3,.6,2.2),(9,'attente'):('Go_On_Without_Me',86,-4,.8,.5),(9,'tendre2'):('Shining_Stars',38,-3,.1,.6),(9,'tension'):('The_Drama',20,-3.5,.2,1.5),(10,'labeur3'):('The_Range',0,-4,.4,.8),(10,'dernier'):('Emotional_Blockbuster_2',None,-1.5,.6,.05),
(11,'reveil'):('Travelers_Notebook',60,-5,.8,.05),(11,'large2'):('Emotional_Blockbuster_2',95.5,-4,.4,.8),(12,'nina'):('Painting_Room',0,-3,.3,.8),(12,'calin'):('Romantic_Inspiration',43.6,-2,.05,1.6),(13,'chauffeur'):('Nostalgic_Piano',60,-4,.6,1.6),(13,'maison'):('Lovely_Piano_Song',55,-3.5,.2,1.6),
(14,'annees'):('Shining_Stars',0,-4,.1,.6),(14,'arret2'):('Ice_and_Snow',6,-4,.5,1.0),(14,'vieux'):('Piano_Magic_Motive',0,-3,.1,.7),(14,'trois'):('Romantic_Inspiration',43.6,-1.5,.03,2.6)}
def extra(c):
    if c==7:z('Shining_Stars',58,41.6,LEN+.6,-4,.5,1.2,0)# "Tu croyais que ce bus pesait douze tonnes"
def musique(kind,t,end):
    n,a,db,fi,fo=MU[(C_,kind)]
    if a is None:# the great return of the theme falls on "Les livres"
        if n not in MZ:MZ[n]=load(f'assets/sfx/musique/{n}.mp3')
        m=np.sqrt((MZ[n][int(36*SR):int(46*SR)]**2).mean(1));k=int(.05*SR);g=m[:len(m)//k*k].reshape(-1,k).mean(1);j=int(np.argmax([g[i:i+6].mean()/(g[max(0,i-6):i].mean()+1e-6) if i>6 else 0 for i in range(len(g)-6)]));a=36+j*.05-(47.30-t);print('theme at',round(36+j*.05,2));z(n,a,t,47.28,db-1.5,fi,.02,0);z(n,a+47.28-t,47.28,end,db+3,.02,fo,0);return
    z(n,a,t,end,db,fi,fo,0 if fi>.35 else 1)
# ---- the voice, one recording: only its level is touched
V_,r=sf.read('camion/voice/film.wav');V_=V_.mean(1) if V_.ndim>1 else V_
from scipy.signal import resample_poly
V_=resample_poly(V_,160,147) if r==44100 else V_;V_=bp(np.stack([V_,V_],1),70);V_=V_+.18*bp(V_,2800,8000);p=np.sqrt(fftconvolve(V_[:,0]**2,np.ones(int(.12*SR))/int(.12*SR),'same').clip(1e-12));p97=np.percentile(p,97);V_/=p97;p/=p97;th=np.percentile(p[p>.08],55);V_*=np.where(p>th,(p/th)**-.35,1)[:,None]
_f=butter(3,(260,4400),'band',fs=SR,output='sos');_H=48
def _e(x,ms,n):e_=(sosfiltfilt(_f,x,axis=0)[:n]**2).mean(1).reshape(-1,_H).mean(1);return np.sqrt(uniform_filter1d(e_,ms)+1e-12)
VL=np.percentile(np.sqrt(fftconvolve((V_**2).mean(1),np.ones(4800)/4800,'same').clip(1e-12)),95);V_/=VL
def comp(x,th,ra):m=np.sqrt(fftconvolve((x**2).mean(1),np.hanning(int(.06*SR))/np.hanning(int(.06*SR)).sum(),'same').clip(1e-12));g=np.where(m>th,(m/th)**(1/ra-1),1);return x*g[:,None]
TAIL=1.5;res=np.zeros((int(sum((FJ['start'].get(str(c+1)) or FJ['end'])-FJ['start'][str(c)] for c in CH)/30*SR)+int(TAIL*SR)+10,2),'f4');st_={k:res.copy() for k in('vo','fx','am','mz')} if os.environ.get('STEMS') else {};pos=0;lines=[]
for C_ in CH:
    s0=FJ['start'][str(C_)];s1=FJ['start'].get(str(C_+1)) or FJ['end'];LEN=(s1-s0)/30;N=int((LEN+TAIL)*SR);fx=np.zeros((N,2));am=np.zeros((N,2));mz=np.zeros((N,2));vo=np.zeros((N,2));rg=np.random.default_rng(7+C_)
    AGE={1:1.12,2:1.12,3:1.1,4:1.02,5:.97,6:.95,7:.90,8:.86,9:.86,10:.80,11:.80}.get(C_,.80);x=V_[int(s0/30*SR):int(s1/30*SR)];vo[:len(x)]=x
    TSTOP=next((q['t'] for q in CU['14']['sfx'] if q['n']=='mus' and q.get('kind')=='arret2'),0)+.05
    for q in CU[str(C_)]['sfx']:
        if q['n']=='mus':musique(q['kind'],q['t'],min(q['end'],LEN+(1.0 if C_<14 and q['end']>LEN-.05 and C_ not in(10,) else 0)))
        else:son(q['n'],q['t'],q['db'],q.get('end'))
    extra(C_) if 'extra' in globals() else None
    # nothing that lasts goes over the cut of the chapter, except the music
    k=int(LEN*SR);f=np.ones(N);w=int(.12*SR);f[k:k+w]=np.linspace(1,0,w);f[k+w:]=0;fx*=f[:,None];am*=f[:,None]
    _n=N//_H*_H;k=int(.09*SR);w=np.hanning(2*k);w/=w.sum();pv=np.sqrt(fftconvolve((vo**2).mean(1),np.ones(int(.12*SR))/int(.12*SR),'same').clip(1e-12));on=fftconvolve((pv>.05).astype(float),w,'same').clip(0,1)[:,None];_v=maximum_filter1d(_e(vo,60,_n),260);_o=on[:_n:_H,0][:len(_v)]
    def under(x,duck,gap):# where the voice lives, everything stays its own distance under the word being said; in the pauses it comes through whole
        x=x*10**(-on*duck/20);b=maximum_filter1d(_e(x,40,_n),60);g=np.clip(_v*10**(-gap/20)/b,.05,1);g=1-(1-g)*np.clip(_o*3,0,1);g=np.interp(np.arange(N),np.arange(len(g))*_H+_H/2,uniform_filter1d(g,70))[:,None];m=sosfiltfilt(_f,x,axis=0);return x-m+m*g
    fx=under(comp(fx,1.0,2.4),2.5,14);am=under(am,4,18);m=np.sqrt(fftconvolve((fx**2).mean(1),np.hanning(int(.25*SR))/np.hanning(int(.25*SR)).sum(),'same').clip(1e-12));mz=under(mz*(1/(1+.45*(m/.9)))[:,None]*.72,4,19)
    o=vo+fx+am+mz;i=int(pos*SR);res[i:i+N]+=o[:len(res)-i];[st_[k].__setitem__(slice(i,i+N),st_[k][i:i+N]+v[:len(res)-i]) for k,v in(('vo',vo),('fx',fx),('am',am),('mz',mz)) if k in st_];pos+=LEN
    b=fx+am+mz;fb=butter(4,(300,4000),'band',fs=SR,output='sos');B_=sosfilt(fb,b,axis=0);A_=sosfilt(fb,vo,axis=0);E=lambda x:(x**2).mean()+1e-12
    for i,l in enumerate(json.load(open(f'camion/voice/{C_}/lines.json'))):
        a,c=int(l['t']*SR),int((l['t']+l['dur'])*SR);v=10*np.log10(E(A_[a:c])/E(B_[a:c]))
        if v<8:lines.append(f'ch{C_} line {i}: {v:.1f} dB')
    print('ch',C_,'voice',round(20*np.log10(np.sqrt(E(vo))),1),'fx',round(20*np.log10(np.sqrt(E(fx))),1),'music',round(20*np.log10(np.sqrt(E(mz))),1),flush=True);del fx,am,mz,vo,o,b,B_,A_;gc.collect()
print('voice less than 8 dB above the rest:',lines or 'nowhere');n=int(pos*SR);res=res[:n];res=bp(res,28).astype('f4');k=int(.004*SR);res[:k]*=np.linspace(0,1,k)[:,None];res[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None]
res*=.16;w=OUT+'.t.wav';sf.write(w,res,SR,subtype='FLOAT');[sf.write(OUT[:-4]+'_'+k+'.wav',v[:n]*.16,SR) for k,v in st_.items()]
def lufs(f):r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[1];return float(r.split('I:')[1].split()[0]),' '.join(r.split())
G=-14-lufs(w)[0]
for _ in range(3):# -14 LUFS, true peaks held at -1.2 dB
    subprocess.run(['ffmpeg','-v','error','-y','-i',w,'-af',f'volume={G}dB,aresample=192000,alimiter=limit=.86:attack=4:release=90:level=disabled,aresample={SR}','-c:a','pcm_s24le',OUT],check=True);i,r=lufs(OUT);G+=-14-i
os.remove(w);print(r)
