# python3 mix_chien.py out.wav timeline.json : every sound of "Et si ton chien était un T-Rex ?" (60 s). No music, no voice: real recordings only (chien/son/SOURCES.md and those of the earlier films).
# When: the cues written by the shots themselves (timeline.json, made by render.js). How each thing sounds: here. A camera that moves makes no sound.
import sys,json
OUT,TL=sys.argv[1:3];_c=open('mix_camion.py').read();_b=_c.index('def verreg(');exec(_c[:_b].replace("json.load(open('camion/voice/film.json'))","{}").replace("CH=[int(c) for c in sys.argv[2].split(',')] if len(sys.argv)>2 else list(range(1,15))","CH=[]"))
exec(_c[_b:_c.index('def son(')]);D='assets/sfx/chien/';d=json.load(open(TL));SFX=d['sfx']
for q in [('hal','hal2',1.0,21.8,180,7000),('hal1','hal1',8.0,16.0,180,7000),('pla','pla1',.28,1.25,150,8000),('plb','pla1',1.62,2.30,150,8000),('plc','pla1',3.0,3.62,150,8000),('pld','pla4',.22,.60,150,8000),('ple','pla3',2.3,3.6,150,8000),
 ('lecA','lec1',8.6,14.2,200,9000),('ducA','duc1',1.72,2.18,250,10000),('ducB','duc1',.18,.42,250,10000),('alaA','ala4',.05,11.4,250,7000),('mobA','mob4',.6,14.0,70,7000),('mobP','mob3',2.4,6.0,70,7000),
 ('groA','gro1',1.62,3.30,70,6000),('groB','gro3',.10,.68,70,7000),('groC','gro2',2.4,3.6,70,6000),('cheA','che2',.42,.90,120,9000),('cheB','che2',1.95,2.35,120,9000),('ronA','ron1',0,.80,40,5000),('enjA','enj1',.05,2.30,200,10000),
 ('homA','hom1',0,1.66,150,8000),('trA','tra2',2.90,3.35,90,9000),('trB','tra2',5.10,5.6,90,9000),('raC','tra3',.25,3.1,150,6500),('stoA','sto1',6.0,6.6,30,7000),('stoB','sto1',7.2,7.8,30,7000),('stoC','sto1',9.85,10.4,30,7000),('stoD','sto1',13.15,13.8,30,7000),
 ('vap','vap1',4.0,13.0,200,6000),('liA','bou1',.55,1.0,200,9000),('liB','bou1',2.15,2.6,200,9000),('rug','rug2',3.95,5.90,60,6000),('rugB','rug2',7.4,9.4,60,6000),('rieA','rie1',.10,1.58,200,9000),('rieB','rie2',.15,.80,250,9000),('bmA','bmb0',0,1.3,35,6000),('bmB','bmb1',.24,1.4,35,6000),
 ('oi1','ois1',.3,14,900,9000),('oi2','ois2',.3,14,700,9000),('oi3','ois3',.3,14,500,9000),('oi4','ois4',.3,14,900,9000)]:
    f,b=q[1],q[3];x=load(D+f+'.wav') if f not in RN else RN[f];RN[f]=x;neuf(q[0],f,q[2],min(b,len(x)/SR-.02),q[4],q[5],D)
# the ball: every bounce of the recording, cut alone
BAL=[];x=bp(load(D+'bas1.wav'),90,9000);m=np.sqrt(fftconvolve((x**2).mean(1),np.ones(240)/240,'same').clip(1e-12));i=0;th=.35*m.max()
while i<len(m)-9600:
    if m[i]>th:k=i+int(np.argmax(m[i:i+2400]));q=x[max(0,k-300):k+int(.22*SR)];BAL.append(q/lev(q));i=k+int(.5*SR)
    i+=48
print('balls',len(BAL))
n_=dict(pas=0,bal=0,haut=0)
def pasrex(t,db,far=0,r=1):# four tons on a paw: the blow, the ground, a little gravel
    n_['pas']+=1;i=n_['pas'];p=-.12 if i%2 else .12;k=['stoA','stoC','stoB','stoD'][i%4];hi=None if not far else 1400 if far<.5 else 420
    e(t,k,db-1,p,.50*r*rg.uniform(.95,1.05),w=.12+.35*far,fo=.25,hi=hi);e(t+.004,'bmA' if i%2 else 'bmB',db-5,p,.62*r,d=.7,fo=.45,w=.1+.3*far,hi=hi or 3500);sub(t,db-2.5,78*r,30,.42)
    if not far:e(t+.03,'gravats',db-15,p,1.2,d=.35,a=.4*(i%5),fo=.2)
def balle(t,db,r=1):n_['bal']+=1;q=rate(BAL[n_['bal']*3%len(BAL)],r*rg.uniform(.96,1.04));put(fx,room(q,.4,.10),max(0,t-.006),db,.001,.05)
def soufflerex(t,E,db,r=.60,a=0):x=cut('hal',r,E-t,a);put(fx,(lambda q:q/lev(q))(x),t,db,.04,.12,.05,E)# the breath of a big dog
def tole2(t,db):e(t,'crash',db-1,-.1,.95,d=.9,fo=.4,w=.08);e(t,'chB',db-2,-.1,.75,w=.1);sub(t,db-3,95,40,.3)
def son(n,t,db,end):
    E=end or t+2
    if n=='pas_rex':pasrex(t,db+(4 if t<5 else 1))
    elif n=='pas_rex_lent':pasrex(t,db+1,0,.78);e(t+.05,'verre2',db-17,.3,.9,w=.3)
    elif n=='thump':pasrex(t,db-3+0,max(0,min(1,(48.6-t)/2.2)),.9);e(t+.03,'verre2',db-20,.2,.8,d=.2)
    elif n=='halete':soufflerex(t,E,db-(3 if t<1 else 0),.60,.7*(t%5))
    elif n=='halete_stop':e(t,'pld',db+2,.1,.62,w=.06)
    elif n=='glisse':# rubber soles pulled over asphalt: it slows down with him
        for a,b,r0,r1,g in((0,5.05,1.0,1.0,1),(5.05,7.85,.95,.38,.8)):# the heels judder: a rattle, not a hiss
            n0=int((b-a)*SR);i=np.cumsum(np.interp(np.arange(n0)/n0,[0,1],[r0,r1]));x=cut('raC',1,None,0,120,2200);j=(i%(len(x)-2)).astype(int);x=x[j];x=x/lev(x);u=np.arange(n0)/n0;ph=np.cumsum(np.interp(u,[0,1],[24,24] if a==0 else [22,7]))/SR;h=np.exp(-((ph%1)*5.5));x=x*(.12+h)[:,None]*((1-u)**(0 if a==0 else .6))[:,None]*g
            put(fx,x,a,db-5,.01,.08,-.05)
        for k in range(26):
            u=.15+k*.29+.05*rg.random()
            if u<7.4:e(u,'trA' if k%2 else 'trB',db-6-(max(0,u-5)*2.2),-.05,rg.uniform(1.0,1.25),d=.16,fo=.08)
    elif n=='rue':# birds and a far town under the whole street; almost nothing while the heart beats
        for a,b,q in((0,26.25,0),(26.25,30.6,-14),(30.6,42.6,0)):fond('oi1',a,b,-24+q,.25,.25);fond('quA',a,b,-26+q,.25,.25,lo=150,hi=1200)
    elif n=='scooter':
        db-=3;passe('mobA',0,1.62,db-2,lambda u:(.35+.25*u,.45-.2*u),[1.18,1.22,1.25]);passe('mobA',1.60,1.55,db+4,lambda u:(.55+.45*u,.35-.5*u),[1.22,1.28,1.32]);passe('mobA',3.12,1.0,db+4,lambda u:(.8,-.1),[1.32,1.36],a=3);passe('mobA',4.10,1.6,db-2,lambda u:(.6*(1-u)**1.2,-.3-.5*u),[1.3,1.12],a=5)
    elif n=='renifle':e(t,'flaire',db+1,.05,.52,d=.50,w=.08,fo=.1);e(t,'cheB',db-5,.05,.62,d=.3)
    elif n=='cri_facteur':e(t,'homA',db,-.1,1.03,d=.80,fo=.14,w=.12)
    elif n=='pouet':e(t,'ducA',db,0,.92,w=.08)
    elif n=='freine_rex':x_=t;passe('raC',t,1.25 if t<10 else .45,db,lambda u:(1-.75*u**1.5,.1),[.72,.62,.45]);e(t,'gravats',db-5,.15,.9,d=1.2,fo=.6);[pasrex(t+.10*i,db-4-i,0,1.05) for i in range(3 if t<10 else 2)]
    elif n=='grr_doux':e(t,'pla' if t<20 else 'plb',db+2,.1,.50 if t<20 else .56,w=.12,d=.95,fo=.3);e(t,'groB',db-6,.1,.5,w=.1)
    elif n=='queue_air':pass
    elif n=='gorgee':F_=cut('marche',1);x=bp(F('sip'),200,9000);k=int(np.argmax(np.convolve((x**2).mean(1),np.ones(2400),'same')>.05*np.convolve((x**2).mean(1),np.ones(2400),'same').max()));x=x[k:k+int(.75*SR)];x=x/lev(x);put(fx,room(x,.4,.05),t,db+3,.01,.12,-.05)
    elif n=='queue_auto':
        k=round((t-8.72)/.4);tole2(t,db);e(t,'bmB',db-4,0,.8,d=.5,fo=.3)
        if k==0:verreg(t,db-6)
        else:e(t+.02,'casse',db-9,.2,1.1,d=.6);tole(t+.02,db-8,.9,.5)
    elif n=='alarme':
        if t<10:passe('alaA',t,E-t,db,lambda u:(1-.35*u,.35),[1.0,1.0],hi=5000)
        else:e(t-.02,'alaA',db+1,.2,.94,d=.62,fo=.12,w=.15)
    elif n=='lance':e(t-.10,'vst',db+2,-.05,1.5,d=.22,fo=.08);e(t-.04,'hu1' if t<50 else 'rieB',db-1,-.05,1.12 if t<50 else 1.05,d=.28,fo=.1)
    elif n=='depart_rex':pasrex(t,db);e(t,'gravats',db-4,.1,1.0,d=.7,a=.5,fo=.4);passe('raC',t,.35,db-5,lambda u:(1-u,.1),[.8,.65]);pasrex(t+.17,db-2)
    elif n=='toc_balle':balle(t,db+1,.95)
    elif n=='auto_tombe':e(t,'crash',db-1,.1,.72,d=1.5,fo=.7,w=.18);e(t,'chB',db,.1,.6,w=.2);sub(t,db,84,32,.7);e(t+.02,'explose',db-6,0,.7,d=.9,hi=300,fo=.5);verreg(t+.03,db-9);tole(t+.16,db-8,.75,.7);e(t+.24,'chA',db-7,.15,.75);e(t+.62,'caA',db-13,.3,1.0,d=.7,w=.2)
    elif n=='tss':e(t,'liB',db-1,-.1,2.3,d=.07,lo=500,fo=.03,w=.08);e(t+.02,'main',db-14,-.1,1.6,d=.08,lo=900) if 'main' in NEW else None
    elif n=='hum_rex':e(t,'plc' if t<40 else 'plb' if t<52 else 'pla',db+2,.1,.46 if t<40 else .52,w=.14,d=1.0,fo=.3);e(t+.02,'groB',db-9,.1,.55)
    elif n=='poteau':e(t,'met1',db,.1,.62,d=1.2,fo=.6,w=.2);e(t,'fer',db-2,.1,.45,w=.3);e(t+.01,'chA',db-3,.1,.8,w=.1);sub(t,db-6,110,50,.3);e(t+.02,'verre2',db-10,.2,.9,w=.2);e(t+.20,'met2',db-9,.2,.85,d=.5,w=.2)
    elif n=='bus_tombe':
        far=t>50;q=db-3 if far else db;w=.4 if far else .2;e(t,'chB',q,0,.52,w=w);e(t,'crashB',q-3,0,.58,d=1.6,fo=.8,w=w,hi=2500 if far else None);sub(t,q,68,28,.95);e(t,'explose',q-5,0,.6,d=1.2,hi=300,fo=.7)
        if far:tole(t+.05,q-6,.5,.7);return
        tole(t+.18,q-9,.55,1.1);e(t+.05,'verre2',q-9,.3,.9,w=.3);e(t+.10,'foule',q-10,-.1,1.15,d=.5,fo=.2)
    elif n=='scooter_tombe':e(t,'chA',db-1,.1,1.05,w=.12);e(t,'met3',db-3,.1,1.0,d=.6,fo=.3,w=.12);e(t+.12,'bmB',db-9,.1,1.3,d=.3);sub(t,db-7,120,60,.2);e(t+.05,'oh1',db-6,.1,.98,d=.35)
    elif n=='pouet_klaxon':
        for k in(0,.16):e(t+k,'klaA',db+1,.1,2.35,d=.11,fo=.03,w=.1);e(t+k,'klaA',db-3,.1,2.9,d=.11,fo=.03,w=.1)
    elif n=='patte':pasrex(t,db-3,0,1.15);e(t+.02,'verre2',db-14,.4,1.0,d=.18,w=.2);e(t+.02,'caA',db-16,.3,1.2,d=.2,w=.2)
    elif n=='ronron':x=cut('ronA',.55);put(fx,(lambda q:q/lev(q))(loop(x,E-t,.3)),t,db+5,.15,.2,.1,E);e(t+.1,'groB',db-6,.1,.42,w=.1)
    elif n=='pas_enfant':
        for i,u in enumerate(np.arange(t,E,.19)):put(fx,room(rate(PAS['sol'][i%6],1.38),.4,.12),u,db+3,.002,.05,.25-.05*i)
    elif n=='klaxon':
        for a,b in((t,.42),(t+.52,E-t-.52)):
            for f,r,g in(('klaA',.98,1),('klaA',1.24,-1),('klaB',.60,-5)):e(a,f,db+g,.1,r,d=min(b,1.5/1),end=a+b,fo=.05,w=.22)
    elif n=='freine_camion':# far, then near; while her eyes open wide the street is only a murmur
        def g(u):T_=t+u*(29.05-t);k=(.25+.75*u**1.3)*(.28 if 26.2<T_<27.0 else 1);return k,.6-.6*u
        passe('camA',t,29.05-t,db-2,g,[.85,.95,1.0,1.05]);passe('skid',t,29.05-t,db,g,[.80,.92,.98,.95,.90],hi=6500);passe('airA',27.0,1.2,db-6,lambda u:(1-u*.5,.2),[.9,.8])
    elif n=='souffle_enfant':e(t,'hasA' if t<30 else 'hasB',db+2,.05,1.02,w=.12)
    elif n=='coeur':coeur(t,db)
    elif n=='gobelet_lache':e(t,'papier',db+5,-.1,1.2,d=.18);e(t+.02,'gouB',db+5,-.1,1.4,d=.5);e(t+.10,'gouA',db+1,-.1,1.2,d=.2)
    elif n=='grogne_rex':e(t,'rug' if t<28 else 'rugB',db+1,0,.80,d=E-t-.05,fo=.15,w=.12,fi=.05);e(t,'groA',db-3,0,.50,d=E-t-.05,fo=.15,fi=.05)
    elif n=='impact':
        e(t,'crash',db,0,.78,d=2.0,fo=.9,w=.2);e(t,'crashB',db-1,0,.66,d=2.2,fo=1.0,w=.2);e(t,'chB',db,0,.5,w=.2);e(t,'explose',db-3,0,.62,d=1.8,hi=320,fo=1.0);sub(t,db+1,88,26,1.2);tole(t+.12,db-7,.6,1.3);e(t+.3,'grC',db-10,.2,.7,d=1.0,fo=.5)
    elif n=='verre':verreg(t,db+2)
    elif n=='remorque':e(t,'chB',db,.3,.5,w=.25);sub(t,db,64,26,.9);e(t,'crashB',db-4,.3,.55,d=1.4,fo=.8,w=.25);tole(t+.05,db-6,.5,1.2);[e(t+.16+.17*i,'caA',db-9-3*i,.3,.8-.05*i,d=.35,w=.2) for i in range(3)]
    elif n=='enjoliveur':e(t,'enjA',db+2,.15,1.22,w=.15,fo=.12);e(E-.02,'caA',db-9,.15,1.5,d=.25,w=.15)
    elif n=='vapeur':fond('vap',t,E,db-7,.5,.8,lo=300,hi=3000);[e(t+.6+u,'gouA',db-3,.3,1.1,d=.2,w=.2) for u in(0,.75,1.55,2.5,3.3)];fond('oi2',t+1.2,38.8,-25,1.2,.4)
    elif n=='souffle_nez':e(t,'cheA',db,-.1,.52,w=.1,fi=.03,fo=.25);e(t+.05,'groB',db-9,-.1,.45)
    elif n=='leche':
        e(t,'lecA',db,-.1,.55,d=.55,a=3.1,fo=.12,w=.05);e(t+.03,'eclab',db-5,-.05,.75,d=.5,fo=.2,hi=5000);e(t+.05,'croB',db-6,0,.40,d=.5,fo=.2,hi=3000);e(t+.45,'gouB',db-6,0,.9,d=.4)
    elif n=='rire_enfant':e(t,'rieA',db+1,.05,1.0,d=E-t,fo=.12,w=.08)
    elif n=='plic':e(t,'gouA',db+1,.05,1.0,w=.18)
    elif n=='elan':e(t,'trA',db+2,-.1,1.0,d=.3);e(t+.45,'trB',db+2,-.1,.9,d=.3);e(t+.30,'souffle',db,0,.95)
    elif n=='effort':e(t,'hu2',db+1,0,.98,d=.45,fo=.1,w=.1)
    elif n=='tink':e(t,'fer',db-1,.1,1.55,w=.55);e(t+.01,'cloche',db-6,.1,2.1,d=1.0,fo=.7,w=.6,lo=700);e(t+.42,'fer',db-11,.12,1.8,w=.6)
    elif n=='place':fond('oi2',t,49.4,-23,.4,.6);fond('oi3',t,49.4,-26,.4,.6);fond('oi2',51.4,60,-25,.5,.05);e(43.75-.9,'peO',-20,-.4,1.0,w=.3)
    elif n=='craque_loin':e(t,'fenC',db+1,.05,.50,w=.5,hi=2600);e(t+.03,'grC',db-2,.05,.52,d=1.0,fo=.4,w=.5,hi=1600);e(t+.5,'fenA',db-3,.05,.55,w=.5,hi=2600)
    elif n=='tombe_loin':e(t,'explose',db+2,.05,.62,d=1.8,hi=420,fo=1.0,w=.5);sub(t,db-2,58,27,.9);e(t+.03,'caA',db-6,.05,.5,w=.6,hi=1800);e(t+.2,'gravats',db-9,.05,.7,d=1.2,hi=1500,w=.5,fo=.6)
    elif n=='soupir':e(t,'souB',db+1,-.05,.92,w=.06)
    elif n=='bonk':# a mast across a street that is too narrow
        e(t,'bois',db-1,0,.36,w=.25);e(t,'met1',db-2,0,.50,d=1.5,fo=.9,w=.25);e(t,'chB',db-1,0,.62,w=.2);sub(t,db,105,38,.6);[e(t+.01,'casse2' if 'casse2' in NEW else 'gravats',db-8,p,.8,d=.6,fo=.3,w=.2) for p in(-.7,.7)];e(t+.12,'met2',db-9,0,.6,d=.8,fo=.4,w=.3)
    elif n=='gravats':
        for p in(-.75,.75):e(t+.08*(p>0),'gravats',db+1,p,rg.uniform(.85,1.0),d=1.0,a=rg.uniform(0,2),fo=.5,w=.2)
    elif n=='cligne':e(t,'liA',db+2,0,3.0,d=.04,lo=900,fo=.02)
    elif n=='tourne_fer':tole(t,db,.62,.7);e(t+.05,'grC',db-4,.05,.75,d=.6,fo=.2,w=.2)
    elif n=='stop_fer':e(t,'met2',db-2,0,.75,d=.8,fo=.5,w=.15);e(t,'chA',db-5,0,.8);[e(t+.075*i,'vibA' if 'vibA' in NEW else 'viA',db-7-2.2*i,0,1.15,d=.07,fo=.03) for i in range(6)];tole(t+.03,db-12,.9,.4)
    elif n=='plop':e(t,'liA',db+1,-.05,1.0,d=.35,fo=.2,w=.06)
    elif n=='queue_mur':e(t,'chB',db-1,.4,.75,w=.2);sub(t,db-4,90,40,.3);e(t+.03,'gravats',db-6,.4,.9,d=.5,fo=.3)
    else:print('??',n)
C_='1'
for s in SFX:
    try:son(s['n'],s['t'],s['db'],s.get('end'))
    except Exception as x_:print('ERR',s,repr(x_))
# the last half second: everything stops at the black
def comp(x,th,ra):m=np.sqrt(fftconvolve((x**2).mean(1),np.hanning(int(.06*SR))/np.hanning(int(.06*SR)).sum(),'same').clip(1e-12));g=np.where(m>th,(m/th)**(1/ra-1),1);return x*g[:,None]
_g=open('mix_gateau.py').read();i=_g.index('def shelf(');exec(_g[i:_g.index('out=shelf(')])
print('fx',20*np.log10(abs(fx).max()),'am',20*np.log10(np.sqrt((am**2).mean())+1e-9))
out=shelf(comp(fx,1.6,2.2)+am,130,-4.0);out=bp(out,30);out=comp(out*.16,.24,1.6);sf.write(OUT,out*2.2/max(1,abs(out*2.2).max()/.97),SR,subtype='FLOAT')
