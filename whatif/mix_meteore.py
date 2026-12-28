# python3 mix_meteore.py out.wav timeline.json : every sound of "Et si tu vivais 10 ans sous une pluie de météorites ?". No music, no voice: real recordings only (meteore/son/SOURCES.md and those of the earlier films).
# When: the cues written by the shots themselves (timeline.json, made by render.js). How each thing sounds: here. A camera that moves makes no sound.
import sys,json
OUT,TL=sys.argv[1:3];_k=open('mix_chien.py').read();_i=_k.index("# the ball:");_k=_k[:_i].replace("OUT,TL=sys.argv[1:3];","");exec(_k)
END=d['frames']/30;M='assets/sfx/meteore/';V='assets/sfx/vrai/';G_='assets/sfx/geant/'
for q in [('feuP','bfeu1',.05,1.15,70,3200),('feuL','bfeu2',.20,3.3,45,2200),('feuT','bfeu3',2.0,2.45,60,2600),('gon1','gong1',.45,6.0,60,7000),('gon2','gong2',.45,6.0,50,6000),('enc','enc1',0,.70,150,11000),('pA','poe1',.05,.58,90,9000),('pB','poe2',.29,2.4,120,9500),('pC','poe3',.40,3.2,90,9000),
 ('dent','dent1',.4,9.0,250,8000),('gresA','gre1',.3,14,300,8000),('gresB','gre2',1.38,2.6,300,8000),('galA','gal1',.1,3.5,150,8000),('galB','gal2',.05,1.9,150,8000),('greA','grele',.6,17,300,7500),('para1','ail1',.90,1.75,60,8000),('para2','ail2',.72,1.60,60,8000),('boiA','bois1',.60,1.45,180,6500),('boiB','bois1',4.1,5.4,180,6500),('boiC','bois1',5.5,6.4,180,6500),('boiD','bois2',.05,1.6,150,6000),
 ('ronB','ron2',5.15,7.2,60,6000),('gron','grond',.1,2.35,28,500),('clik','cla',0,.16,300,11000),('bran','bran',.03,.75,120,9000),('imB','impb',0,1.5,35,3000)]:neuf(*q,M)
neuf('mis','mis1',.1,1.6,250,6000,G_);neuf('goel','goelands',.3,12,400,6500,V);neuf('vagues','mer',.5,20,90,3000,V)
fxe=lambda x,t,db,g,pan=0,E=None:put(fx,x/lev(x)*np.interp(np.arange(len(x))/len(x),np.linspace(0,1,len(g)),g)[:,None],t,db,.02,.06,pan,E)
def tenu(n,t,E,db,g,r=1,hi=None,pan=0):fxe(loop(cut(n,r,None,0,None,hi),E-t,.25)[:int((E-t)*SR)],t,db,g,pan,E)# one recording held, with its own curve
def choc(t,db,r=1,far=0,p=0):# a burning rock meets the ground
    w=.12+.35*far;e(t,'exp1' if not far else 'explose',db,p,.80*r,d=1.5,fo=.8,w=w,hi=None if not far else 900);e(t,'imB',db-1,p,.72*r,d=1.1,fo=.6,w=w,hi=None if not far else 700);sub(t,db-1,92*r,30,.6)
    if not far:e(t+.02,'stoA',db-4,p,.8*r,w=.1);e(t+.16,'gravats',db-9,p,1.05,d=.9,a=rg.uniform(0,1.5),fo=.6)
nb=dict(pas=0,imp=0,lance=0)
def son(n,t,db,end):
    E=end or t+2
    if n=='mer':fond('vagues',t,E,db-(0 if t<5 else 2),.3,.3,s=t)
    elif n=='gorgee':x=bp(F('sip'),200,9000);q=np.convolve((x**2).mean(1),np.ones(2400),'same');k=int(np.argmax(q>.05*q.max()));x=x[k:k+int(.62*SR)];x=x/lev(x);put(fx,room(x,.4,.05),t,db+3,.01,.12,-.05)
    elif n=='siffle_gros':tenu('feuL',t,1.34,db-1,[.03,.06,.14,.34,1],[1.0][0]*1.15,2600,-.4)
    elif n=='passe_feu':passe('feuP',t-.10,.95,db+1,lambda u:(np.exp(-((u-.16)/.14)**2)+.35*(1-u)**2,-.5+1.2*u),[1.35,1.0,.72,.62]);e(t,'feuT',db-4,.1,.8,d=.35,fo=.2)
    elif n=='impact':nb['imp']+=1;choc(t,db,[1,.92,1.1,.98][nb['imp']%4],0,[0,-.4,.4,-.2][nb['imp']%4] if t>3 else -.25)
    elif n=='impact_loin':choc(t,db+1,rg.uniform(.85,1.15),1,rg.uniform(-.6,.6))
    elif n=='plouf':e(t,'plouf',db,rg.uniform(-.6,.6),.85,d=1.2,fo=.5,w=.35,hi=3500);sub(t,db-6,80,36,.3)
    elif n=='tasse_vole':e(t+.03,'gouB',db+2,.1,1.2,d=.5);e(t,'papier',db,0,1.1,d=.15)
    elif n=='tasse_main':e(t-.01,'clac',db-4,.1,.85,d=.12,fo=.06);e(t,'papier',db+1,.1,.9,d=.18,fo=.08);e(t+.03,'gouA',db-1,.1,1.0,d=.35,fo=.15)
    elif n=='pluie_feu':tenu('feuL',t,E if end else 6.9,db-4,[.3,.8,1,1,.6],.75,900)
    elif n=='pas_terre':nb['pas']+=1;put(fx,room(rate(PAS['sab' if t<12 else 'sol'][nb['pas']*2%3],rg.uniform(.92,1.04)),.4,.08),max(0,t-.005),db+1,.002,.05,-.1 if nb['pas']%2 else .1)
    elif n=='pose_pierre':e(t,'stoB',db-1,-.05,.9,w=.08);e(t,'galet',db-3,-.05,.7,w=.08);sub(t,db-4,95,45,.22);e(t+.05,'gravats',db-13,0,1.2,d=.4,fo=.2)
    elif n=='poele_pose':e(t,'pA',db+1,.1,.92,w=.07);e(t+.01,'galet',db-9,.1,1.1)
    elif n=='gresille':e(t,'gresB',db-1,.1,1.0,d=.8,fo=.4,w=.05);e(t+.25,'gresA',db-3,.1,1.05,d=9.28-t-.25,fo=.1,w=.05)
    elif n=='brosse':x=cut('dent',1.12,10.60-t,.6);put(fx,x/lev(x),t,db+2,.03,.08,-.05,10.60)
    elif n=='siffle':
        T1=9.92 if t<10 else 11.32;x=cut('mis',1,None,.15);nn=int((T1-t)*SR);i=np.cumsum(np.linspace(1.25,.80,nn))%(len(x)-2);x=x[i.astype(int)];fxe(x,t,db-2,[.08,.2,.5,1],.35,T1)# it comes down: the note falls
    elif n=='pong':e(t-.004,'pC',db,.15,.96,d=1.1,fo=.7,w=.14);e(t-.004,'pB',db-2,.15,.80,d=.9,fo=.6,w=.1);sub(t,db-7,150,80,.16)
    elif n=='ronfle':e(t,'ronB',db+2,-.1,.95,d=.68,fo=.12,w=.12);e(t+1.06,'ronB',db+1,-.1,.92,d=.62,a=.0,fo=.1,w=.12)
    elif n=='attrape':e(t-.005,'pun3' if 'pun3' in NEW else 'clac',db-3,0,1.15,d=.2,fo=.1,w=.1);e(t,'galet',db-2,0,.85,w=.1);e(t+.03,'gresB',db-9,0,1.3,d=.35,fo=.2)
    elif n=='pose_tas':e(t,'galet',db,.05,.75,w=.15);e(t,'stoC',db-4,.05,1.1,w=.12);e(t+.08,'galA',db-8,.1,.9,d=.4,fo=.25,w=.12)
    elif n=='craie_trait':e(t-.01,'craie',db+1,.15,.92,d=.17,a=.12,fo=.05,w=.12);e(t-.01,'clik',db-9,.15,.55,w=.1)
    elif n=='grondement':# it comes from under the feet, grows, and stops at once: a whole second of nothing before the blow
        tenu('gron',t,E+.05,db+2,[.10,.35,.62,.72,.70,.85,1],.72);tenu('feuL',t+.6,E+.05,db-5,[.05,.3,.5,.5,.6,.9,1],.60,700)
    elif n=='cailloux_tremblent':tenu('galA',t,E,db-1,[.3,.7,1,1],1.15)
    elif n=='geant_arrive':e(t,'exp3',db-2,0,.42,d=1.9,fo=1.0,w=.35,hi=1800);sub(t,db-1,66,26,1.7);tenu('feuL',t,E+.1,db-5,[.5,1,.9,.6],.52,1100);e(t+.10,'long',db-6,0,.62,d=1.8,fo=.9,w=.4,hi=1600)
    elif n=='para_prend':e(t,'cuA',db-2,-.1,1.1,d=.35,fo=.15);e(t+.08,'pA',db-6,-.15,1.7,d=.3,w=.08)
    elif n=='klang':e(t-.05,'para1',db-3,-.05,1.0,d=.5,fo=.25,w=.08);e(t,'enc',db-1,-.05,.62,w=.2);e(t,'gon2',db-3,-.05,1.55,d=.55,fo=.35,w=.2);e(t,'met1',db-4,0,.85,d=.55,fo=.3,w=.15);sub(t,db-6,130,60,.2)
    elif n=='BOOM':
        e(t,'exp3',db+1,0,.70,d=1.24,fo=.4,w=.18);e(t,'crash',db-3,0,.60,d=1.2,fo=.6,w=.2);e(t,'explose',db,0,.46,d=1.3,hi=360,fo=.6);e(t,'chB',db-1,0,.42,w=.2);sub(t,db+2,95,23,1.25);[e(t+.10+.05*(p>0),'gravats',db-9,p,.85,d=1.1,a=.3+.5*(p>0),fo=.5,w=.2) for p in(-.75,.75)]
    elif n=='gong_fer':e(t,'gon1',db,0,.82,d=1.24,fo=.45,w=.25);e(t,'enc',db-2,.05,.42,w=.3);[e(t+.09*i,'enc',db-10-1.5*i,.05,.55+.02*i,d=.2,w=.2) for i in range(1,7)]
    elif n=='fissure':e(t,'fenD',db,rg.uniform(-.3,.3),.46,d=1.0,fo=.5,w=.2);e(t+.01,'bran',db-2,.1,.50,w=.2);e(t,'chA',db-3,0,.55,w=.2);sub(t,db-5,90,44,.3)
    elif n=='eclate':
        e(t,'exp2',db,0,.75,d=1.6,fo=.9,w=.25);e(t,'exp1',db-1,0,.60,d=1.4,fo=.8,w=.25);sub(t,db,84,25,1.0)
        for i,p in enumerate((-.8,-.3,.3,.8)):e(t+.12+.15*i,'gravats',db-5-i,p,.75+.08*i,d=1.5,a=.4*i,fo=.8,w=.25)
    elif n=='pluie_cailloux':
        tenu('galA',t,E+.15,db-3,[.5,1,.9,.6,.3,.08],1.0);k=0
        for i in range(74):# on the iron roof
            u=23.33+1.65*rg.random()**.85;e(u,'enc',db-9-9*(u-23.3)/1.7+rg.uniform(-3,2),rg.uniform(-.35,.2),rg.uniform(1.5,3.0),d=.13,fo=.08,w=.08)
    elif n=='plic':e(t,'gouA',db+2,.15,1.05,w=.12);e(t+.01,'gouB',db-4,.15,1.4,d=.4);e(t,'clik',db-12,.15,.7)
    elif n=='soupir':e(t,'souB',db+2,-.05,.92,w=.06)
    elif n=='pierre_prise':e(t,'maA',db-3,0,.9,d=.25,fo=.1);e(t+.04,'galet',db-3,0,1.0,w=.08);e(t+.02,'galA',db-10,0,1.1,d=.3,fo=.2)
    elif n=='roue':
        g=lambda u:0 if t+u<27.25 else 2;u=0;L_=['boiA','boiB','boiC','boiD'];i=0
        while t+u<E:e(t+u,L_[i%4],db-1+g(u),.4 if u<1.2 else -.35,.62+.05*(i%3),d=.55,fo=.2,w=.18);i+=1;u+=.47
        tenu('feuL',t,E,db-10,[.7,1,1,.6],.9,1500,.3)
    elif n=='tricote':
        u=.02;i=0
        while t+u<E:e(t+u,'clik',db+(2 if u<.8 else -3 if u<1.2 else -10)-(2 if i%2 else 0),-.05+.1*(i%2),(1.15,1.42)[i%2]*rg.uniform(.97,1.03),w=.05);i+=1;u+=.21 if i%2 else .19
    elif n=='lance_feu':nb['lance']+=1;q=-6 if t<27.2 else 0;e(t,'feuP',db+q,.3 if t<27.2 else -.25,1.30+.06*(nb['lance']%3),d=.5,fo=.35,w=.15);e(t-.01,'poB',db+q-3,.3 if t<27.2 else -.25,1.2,d=.15,fo=.1,w=.15)
    elif n=='roue_stop':e(t,'boiD',db,.35,.62,d=.55,fo=.3,w=.15);e(t+.42,'poB',db-3,.35,.8,w=.15,d=.3,fo=.1)
    elif n=='laine_noeud':e(t,'draA',db,0,1.25,d=.25,fo=.12)
    elif n=='bonnet':e(t-.03,'draA',db-2,.05,1.6,d=.20,a=.6,fo=.1,w=.05);e(t,'liA',db-5,.05,.82,d=.12,fo=.08,w=.05);e(t,'bmB',db-6,.05,1.5,d=.16,fo=.1)
    else:print('??',n)
C_='1'
for s in SFX:
    try:son(s['n'],s['t'],s['db'],s.get('end'))
    except Exception as x_:print('ERR',s,repr(x_))
fond('vagues',22.9,END,-23,.8,.05,s=6);fond('goel',23.5,END,-25,.8,.05);fond('vagues',7.0,10.6,-24,.3,.2,s=3)# the sea, and the birds of the morning
def comp(x,th,ra):m=np.sqrt(fftconvolve((x**2).mean(1),np.hanning(int(.06*SR))/np.hanning(int(.06*SR)).sum(),'same').clip(1e-12));g=np.where(m>th,(m/th)**(1/ra-1),1);return x*g[:,None]
_g=open('mix_gateau.py').read();i=_g.index('def shelf(');exec(_g[i:_g.index('out=shelf(')])
print('fx',20*np.log10(abs(fx).max()),'am',20*np.log10(np.sqrt((am**2).mean())+1e-9))
out=shelf(comp(fx,1.6,2.2)+am,130,-4.0);out=bp(out,30);out=comp(out*.16,.24,1.6)[:int(END*SR)];k=int(.09*SR);out[-k:]*=np.linspace(1,0,k)[:,None];sf.write(OUT,out*2.2/max(1,abs(out*2.2).max()/.97),SR,subtype='FLOAT')
