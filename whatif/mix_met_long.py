# python3 mix_met_long.py workdir part [part...] : every sound of the full film "Et si tu vivais 10 ans sous une pluie de météorites ?" (11 min 32), one part at a time -> workdir/sN.npz (what happens, the places).
# python3 mix_met_long.py workdir fin out.wav : all the parts under the voice -> out.wav.
# When: the cues written by the shots themselves (workdir/tN.json). How each thing sounds: here. Real recordings only, no music, and a camera that moves makes no sound.
import sys,json,os
W_=sys.argv[1];_a=sys.argv[2:]
if _a[0]!='fin':
    _t=f'{W_}/t{_a[0]}.json';_t=_t if os.path.exists(_t) else f'{W_}/q{_a[0]}/timeline.json'
    _m=open('mix_meteore.py').read();_m=_m[:_m.index("C_='1'\nfor s in SFX")].replace("OUT,TL=sys.argv[1:3];_k=","OUT,TL='',_t;_k=",1);exec(_m);son30=son
    Z='assets/sfx/geant/'
    for q in [('vacA','vac1',.85,2.35,60,8000),('vacB','vac2',.85,2.1,60,8000),('phoA','pho1',.0,.36,200,11000),('phoB','pho2',.75,.98,200,11000),('corA','cor1',.05,5.6,50,5000),('telA','tel1',0,1.0,300,9000),('telB','tel2',1.0,9.8,300,9000),('telC','tel3',0,1.5,300,9000),
     ('verC','caf1',.65,4.9,150,8000),('tasA','cui1',0,.42,250,10000),('chrA','cha1',1.15,2.05,120,7000),('chrB','cha1',3.8,7.2,90,5000),('sniA','sni1',.05,.40,300,8000),('sniB','sni1',2.1,2.5,300,8000),('sniC','sni2',.05,.85,250,8000),('metA','met1',.3,19.5,120,5000),('metB','met2',.3,17.2,120,5000),
     ('btn','btn1',.05,.26,200,10000),('bipA','bip1',0,.28,300,8000),('valA','val1',1.15,1.40,150,9000),('valB','val1',2.75,3.25,150,9000),('crF','cri1',.2,13.2,220,7000),('crM','cri2',.1,11.9,160,6000),('crD','cri3',.02,1.5,300,8000),('sacA','sac1',1.3,2.55,300,8000),('sacB','sac1',7.05,8.05,300,8000),
     ('noiA','noi1',2.25,2.95,150,10000),('noiB','noi2',.25,.85,150,10000),('noiC','noi3',.55,2.1,150,10000),('balA','bal1',4.3,9.5,200,7000),('balB','bal1',14.1,17.0,200,7000)]:neuf(*q,M)
    for q in [('glaB','gla2',.3,3.2,300,10000),('glaD','gla4',6.0,9.4,200,9000),('neC','nei1',1.4,2.5,120,5000)]:neuf(*q,Z)
    neuf('gril','gril',.5,18,2500,9000,J);neuf('foul','foule',.3,8.9,160,3800,V);neuf('ress','ressac',.2,14.5,50,2000,V)
    pan_=lambda a=.5:rg.uniform(-a,a);cnt={}
    def nx(k,L):cnt[k]=cnt.get(k,-1)+1;return L[cnt[k]%len(L)]
    def pasN(t,db,sol,r=1,w=.08):i=cnt['p']=cnt.get('p',0)+1;x=PAS[sol];put(fx,room(rate(x[i*2%len(x)],r*rg.uniform(.93,1.05)),.4,w),max(0,t-.005),db,.002,.05,-.1 if i%2 else .1)
    def tenuf(n,t,E,db,g,r=1,hi=None,pan=0,lo=None):x=loop(cut(n,r,None,0,lo,hi),E-t+.02,.25)[:int((E-t)*SR)];fxe(x,t,db,g,pan,E)
    def tonne(t,db,f=1):e(t,'eclair',db,-.1,.9*f,d=2.6,fo=1.2,w=.2);e(t+.1,'tonnerre2',db-4,.1,.8*f,d=3.4,fo=1.8,w=.2)
    def gros(t,db,far=0):# the biggest blows of the film: the recording of a great explosion, the ground, what falls back
        hi=None if not far else 500;e(t,'exp3',db+1,0,.62,d=2.2,fo=1.1,w=.2+.2*far,hi=hi);e(t,'explose',db,0,.46,d=2.4,hi=360,fo=1.2);sub(t,db+2,95,23,1.5)
        if not far:e(t,'crash',db-3,0,.58,d=1.6,fo=.8,w=.2);e(t,'chB',db-1,0,.42,w=.2);[e(t+.12+.06*(p>0),'gravats',db-8,p,.80,d=2.6,a=.3+.5*(p>0),fo=1.4,w=.2) for p in(-.75,.75)]
    def son(n,t,db,end):
        E=end or t+2;c=C_
        if n=='impact_loin' and c==1 and t<10.6:db-=2.5# "il en tombe tous les matins" must be heard
        if n=='mer':
            k=[(t,E,-2)] if c!=2 or t>50 or t<20 else [(t,E,-2)]
            for a,b,q in k:fond('vagues',a,b,db+q,.3 if a>.05 else .05,.35,s=a+c)
        elif n=='mer_jour':fond('vagues',t,E,db-3,.3,.4,s=t+3*c);fond('goel',t,E,db-5,.4,.4,s=t)
        elif n=='vol_feu':tenuf('feuL',t,E,db,[.22,.35,.55,.8,1],1.05,2600,.15);tenuf('feuT',t,E,db-9,[.3,.5,.8,1],.8)
        elif n=='siffle_gros':tenuf('feuL',t,E,db-1,[.03,.08,.2,.45,1],1.12,2600,-.3 if t<30 else pan_(.4))
        elif n=='siffle':x=cut('mis',1,None,.15);nn=int((E-t)*SR);i=np.cumsum(np.linspace(1.22,.80,nn))%(len(x)-2);fxe(x[i.astype(int)],t,db-3,[.08,.2,.5,1],pan_(.35),E)
        elif n=='passe_feu':passe('feuP',t-.10,.95,db+1,lambda u:(np.exp(-((u-.16)/.14)**2)+.35*(1-u)**2,-.5+1.2*u),[1.35,1.0,.72,.62]);e(t,'feuT',db-4,.1,.8,d=.35,fo=.2)
        elif n=='cou':e(t,'draA',db+2,.05,1.05,d=.32,fo=.15)
        elif n=='impact':i=cnt['i']=cnt.get('i',0)+1;choc(t,db,[1,.92,1.1,.98,1.04][i%5],0,[0,-.4,.4,-.2,.25][i%5])
        elif n=='pluie_feu':tenuf('feuL',t,E,db-4,[.3,.8,1,1,.6],.75,900)
        elif n=='toit_perce':e(t,'bran',db,0,.85,w=.12);e(t,'planches',db-1,.1,.8,w=.12);e(t+.03,'bois',db-3,-.1,.7,w=.12);sub(t,db-3,90,36,.3);e(t+.10,'gravats',db-10,.1,1.2,d=.7,a=.6,fo=.4);tenuf('feuP',max(0,t-.18),t+.02,db-8,[.2,1],1.4)
        elif n=='pierre_sol':e(t,'stoB',db-1,0,.95,w=.1);e(t,'galet',db-2,0,.7,w=.1);e(t+.16,'galet',db-9,.05,.95,w=.1)
        elif n=='pierre_pose':son30('pose_pierre',t,db,None)
        elif n=='pierre_oreiller':e(t,'chA',db-2,0,.9,d=.4,fo=.2,hi=1500);e(t,'draA',db-4,0,.8,d=.35,fo=.2);sub(t,db-6,85,45,.2)
        elif n=='chaussette':e(t,'feuT',db,.1,1.5,d=.45,fo=.3);e(t+.05,'draA',db-8,.1,1.3,d=.3)
        elif n=='gresille':e(t,'gresB',db,.05,1.05,d=.7,fo=.4,w=.05);e(t+.3,'gresA',db-4,.05,1.05,d=max(.2,E-t-.3),fo=.4,w=.05)
        elif n=='oeuf_gresille':e(t,'gresB',db-1,.05,1.0,d=.8,fo=.4,w=.05);e(t+.2,'gresA',db-2,.05,1.0,d=E-t-.2,fo=.4,w=.05)
        elif n=='oeuf_casse':e(t-.005,'noiB',db-1,.05,1.35,d=.22,fo=.06);e(t+.04,'clac',db-8,.05,1.3,d=.1);e(t+.28,'gouB',db-4,0,.8,d=.3,fo=.15)
        elif n=='tasse_tremble':
            u=0
            while u<(E-t if end else .55):e(t+u,'tasA',db-3-6*(u if not end else 0)+rg.uniform(-2,1),.1,rg.uniform(1.25,1.45),d=.10,fo=.05,w=.05);u+=rg.uniform(.055,.085)
        elif n=='grondement':
            g=[.10,.35,.62,.72,.70,.85,1] if c!=5 else [.5,.8,.7,.85,.7,.8,.6];q=db-(2 if E-t<20 else 6);tenuf('gron',t,E,q,g,.72);tenuf('feuL',t,E,q-9,g,.55,420)
        elif n=='geant_arrive':e(t,'exp3',db-2,0,.42,d=1.9,fo=1.0,w=.35,hi=1800);sub(t,db-1,66,26,1.7);tenuf('feuL',t,E,db-5,[.3,.8,1,1],.52,1100);e(t+.10,'long',db-6,0,.62,d=min(1.8,E-t),fo=.9,w=.4,hi=1600)
        elif n=='foule':fond('crM',t,E,db-6,.2,.5,s=t,b=fx);fond('foul',t,E,db-5,.2,.5,b=fx)
        elif n=='foule_dehors':fond('foul',t,E,db,.2,.4,b=fx)
        elif n=='foule_crie':fond('crF',t,E,db-3,.12,.8,s=.5+3*(c==5),b=fx);fond('crM',t,E,db-7,.12,.8,s=t,b=fx)
        elif n=='metro_foule':fond('metA',t,E,db-2,.25,.4,b=fx);fond('crM',t,E,db-10,.25,.4,s=4,b=fx)
        elif n=='marche_arr':x=cut('remA',1.0)[::-1];put(fx,x/lev(x),t,db+2,.02,.1);e(t+.75,'ticB',db-1,0,1,d=.4,w=.2)
        elif n=='maison_calme':
            u=0;i=0
            while t+u<E-.1:e(t+u,'clik',db+6,-.3,.50 if i%2 else .56,d=.09,w=.15,hi=3500);u+=.5;i+=1
            fond('oi1',t,E,db-3,.4,.4)
        elif n=='horloge':
            u=0;i=0
            while t+u<E-.1:e(t+u,'clik',db+2,.3,.46 if i%2 else .52,d=.10,w=.2,hi=3500);u+=.5;i+=1
        elif n=='guepes':# two wasps: the wings, 200 beats a second
            nn=int((E-t)*SR);T_=np.arange(nn)/SR;x=sum(np.sign(np.sin(2*np.pi*(f*T_+6*np.sin(2*np.pi*v*T_)/v/6.28)))*(.6+.4*np.sin(2*np.pi*v*.7*T_+p)) for f,v,p in((205,3.1,0),(236,4.3,2)));x=bp(np.stack([x,np.roll(x,300)],1),250,3800);fxe(x/lev(x),t,db-3,[.4,1,.7,1,.5],.2,E)
        elif n=='cri':e(t,'criZ',db-1,0,1.0,d=min(E-t+.15,1.3),fo=.25,w=.12)
        elif n=='cri_court':e(t,'criZ',db-1,0,1.10,d=.42,fo=.14,w=.12)
        elif n=='cri_loin':e(t,'criZ',db,.35,1.0,d=1.0,fo=.4,w=.5,hi=1800)
        elif n=='cri_dame':e(t,'crD',db-3,.15,.95,d=.8,fo=.3,w=.15)
        elif n=='cri_paris':fond('crF',t,t+3,db+6,.3,1.2,hi=1500,b=fx)
        elif n=='aie':e(t,'oh1',db+1,0,1.18,d=.5,fo=.15,w=.06)
        elif n=='tonnerre':tonne(t,db+1)
        elif n=='eclair':e(t,'eclair',db-6,0,1.1,d=.9,fo=.6,w=.2,hi=2500)
        elif n=='grille_tic':
            u=0
            while t+u<E-.02:e(t+u,'clik',db+2,.1,.85,d=.07,hi=5000);u+=.25
        elif n=='grille_ding':e(t-.02,'grC',db-7,.1,1.6,d=.14,fo=.05);e(t,'clE',db-4,.1,1.75,d=1.0,fo=.7,w=.08);e(t,'met3',db-6,.1,1.9,d=.2,fo=.1)
        elif n=='tartine':e(t,'croA',db,.1,1.0,d=.7,fo=.2,w=.04)
        elif n=='tricote':
            u=.02;i=0
            while t+u<E:e(t+u,'clik',db-(2 if i%2 else 0)+rg.uniform(-1,1),-.05+.1*(i%2),(1.15,1.42)[i%2]*rg.uniform(.97,1.03),w=.05);i+=1;u+=.24 if i%2 else .21
        elif n=='pas_pave':pasN(t,db+3,'sol',1.0,.10)
        elif n=='pas_course':pasN(t,db-1,'sol',1.08,.12)
        elif n=='pas_terre':pasN(t,db+1,'sab',.95)
        elif n=='pas_fer':e(t,'fer',db-1,nx('f',[-.1,.1]),rg.uniform(.84,.98),w=.14);e(t,'enc',db-13,0,.62*rg.uniform(.95,1.05),d=.3,fo=.2,w=.2)
        elif n=='nuit':
            fond('gril',t,E,db-5,.4,.4,s=t);fond('vagues',t,E,db-6,.4,.4,s=t,hi=1200)
        elif n=='mise_au_point':[e(t+.13*i,'menotte',db-i,.1,1.1,d=.08,fo=.04) for i in range(4)];e(t,'remA',db-6,.1,1.3,d=.5,fo=.15)
        elif n=='espace':x=np.stack([bp(noise(E-t),None,120,2)]*2,1) if noise(.01).ndim==1 else bp(noise(E-t),None,120,2);put(am,x/lev(x),t,db-4,1.0,1.0,0,E)# almost nothing: the void
        elif n=='pose_geant':sub(t,db+2,72,28,.9);e(t,'stoA',db,0,.5,w=.2)
        elif n=='passe_grave':tenuf('gron',t,t+2.4,db+1,[.1,.6,1,.5,.05],.55,None,0)
        elif n=='craie_rouge':e(t,'craie',db+6,.1,.80,d=.75,a=.1,fo=.06,w=.1)
        elif n=='craie':
            u=0
            while t+u<E-.1:d_=rg.uniform(.16,.34);e(t+u,'craie',db+1,.1,rg.uniform(.9,1.05),d=d_,a=.05+.4*rg.random(),fo=.05,w=.08);u+=d_+rg.uniform(.05,.12)
        elif n=='craie_trait':e(t-.01,'craie',db+2,.1,.92,d=.22,a=.12,fo=.05,w=.12);e(t-.01,'clik',db-9,.1,.55,w=.1)
        elif n=='papier':e(t,'depA',db+1,.05,1.0,d=.7,fo=.25)
        elif n=='rires':db+=5;e(t,'papa',db,-.25,1.0,d=E-t,fo=.5,w=.15);e(t+.12,'freres',db-2,.3,.95,d=E-t-.12,fo=.5,w=.15);e(t+.5,'rirV',db-4,.05,1.0,d=E-t-.5,fo=.5,w=.15)
        elif n=='rire_enfant':e(t,'rieA',db,.1,1.0,d=1.5,fo=.3,w=.08)
        elif n=='moteur_barque':passe('mobP',t,E-t,db-1,lambda u:(.45+.55*np.sin(np.pi*min(1,u*1.05)),-.3+.6*u),[.62,.66,.64],hi=2600);fond('ress',t,E,db-10,.3,.4,s=2,b=fx)
        elif n=='valise':e(t,'valA',db,-.1,1.0,d=.2);e(t+.14,'valB',db-2,.1,1.0,d=.45);e(t+.18,'zip',db-9,0,1.1,d=.4)
        elif n=='sac_pose':e(t,'chB',db-2,0,.9,d=.5,fo=.25,hi=1600);e(t,'sacA',db-2,.05,.85,d=.6,fo=.25)
        elif n=='sac_secoue':e(t,'sacA',db+1,.05,1.05,d=.55,fo=.15);e(t+.02,'sacB',db-1,-.05,1.1,d=.5,fo=.15)
        elif n=='fer_pose':e(t,'enc',db-1,.05,.70,w=.12);e(t,'met1',db-4,.05,1.0,d=.7,fo=.4,w=.1);sub(t,db-7,110,55,.2)
        elif n=='bisou':e(t,'clac',db-2,0,1.35,d=.10,fo=.05);e(t-.06,'sip',db-9,0,1.6,d=.10,fo=.04) if 'sip' in CL else None
        elif n=='porte_bois':e(t,'grince',db-3,.1,1.0,d=1.1,fo=.2,w=.08);e(t+1.05,'ferme',db,.1,.95,d=.5,fo=.2,w=.1)
        elif n=='bois_choc':e(t,'bois',db+2,0,.8,w=.1);e(t,'planches',db,0,.9,w=.1);sub(t,db-3,95,45,.2)
        elif n=='bonk':e(t,'galet',db+1,0,.72,w=.1);e(t,'bois',db,0,1.15,w=.08);e(t,'cogne',db-3,0,1.5,d=.25,w=.08)
        elif n=='pierre_radio':e(t,'casse',db-3,.1,1.2,d=.8,fo=.4,w=.1);e(t,'met3',db-2,.1,1.3,d=.4,fo=.2,w=.1);e(t,'galet',db,.1,.8,w=.1)
        elif n=='photo':e(t,'phoA',db+1,nx('ph',[-.4,.3,.1,-.2,.4]),rg.uniform(.95,1.1),w=.08);e(t+.02,'phoB',db-4,pan_(.4),1.0,w=.08)
        elif n=='bateau_casse':e(t,'planches',db,0,.7,w=.15);e(t+.04,'bran',db-1,.2,.7,w=.15);e(t,'crash',db-5,0,.8,d=.9,fo=.5,w=.15);e(t+.2,'bois',db-3,-.4,.8,w=.2);e(t+.38,'bois',db-5,.4,.95,w=.2);sub(t,db-2,90,32,.5)
        elif n=='corne':e(t,'corA',db,.15,.92,d=2.2,fo=.7,w=.35)
        elif n=='mouette_cri':e(t,'goeland',db+6,.2,1.05,d=1.2,fo=.4,w=.12)
        elif n=='fourchette':e(t,'pose',db,.05,1.0);e(t,'tasA',db-4,.05,1.1,d=.25)
        elif n=='reveil_tic':
            u=0;i=0
            while t+u<E-.04:e(t+u,'clik',db,.05,.60 if i%2 else .68,d=.08,w=.06,hi=5000);u+=.5;i+=1
        elif n=='pierre_oeuf':e(t,'galet',db-2,pan_(.3),rg.uniform(.9,1.2),w=.1);e(t,'noiB',db-4,pan_(.3),1.3,d=.2,fo=.08)
        elif n=='effort':e(t,nx('ef',['hu2','oh1','hu1','eh2']),db+1,0,1.02,d=.45,fo=.12,w=.05)
        elif n=='poele_coup':son30('pong',t,db,None)
        elif n=='tousse':e(t,'tousse',db+4,.05,1.0,d=1.5,fo=.2,w=.06)
        elif n=='main_front':e(t,'draA',db,0,.75,d=.5,fi=.08,fo=.25,hi=1800)
        elif n=='main_tremble':
            u=0
            while t+u<E:e(t+u,'enc',db-7+rg.uniform(-2,1),0,rg.uniform(1.3,1.5),d=.07,fo=.04,w=.05);u+=rg.uniform(.07,.11)
        elif n=='souffle_loin':tenuf('feuL',t,E,db-2,[.05,.2,.5,1],.95,1400,.3)
        elif n=='attrape':e(t-.005,'clac',db-1,0,1.0,d=.14,fo=.08);e(t,'galet',db+1,0,.9,w=.08);e(t+.05,'gresB',db-7,0,1.3,d=.35,fo=.2)
        elif n=='inspire':e(t,'inspire',db,0,1.0,d=.45,fo=.12)
        elif n=='souffle_bougie':e(t,'bou',db-1,0,.9,d=.36,fo=.15)
        elif n=='klang':e(t,'enc',db,0,rg.uniform(.85,1.0),w=.12,d=.7,fo=.4);e(t,'stoB',db-4,0,1.1,w=.08);e(t,'mart',db-6,0,1.0,d=.2) if 'mart' in NEW else None
        elif n=='noix':e(t,'noiA',db+1,0,.80,d=.7,fo=.2,w=.08);e(t,'fenA',db-2,0,.65,w=.12);e(t+.05,'galet',db-4,-.3,.9,w=.1);e(t+.09,'galet',db-5,.3,1.0,w=.1)
        elif n=='cailloux_tremblent':tenuf('galA',t,E,db-1,[.5,1,1,.5],1.15)
        elif n=='jet_gaz':e(t,'vap',db-7,.2,.8,d=.30,fi=.03,fo=.15,hi=1500)
        elif n=='balles':tenuf('balA',t,E,db,[1,.9,.8,.5],.85);sub(t,db-5,80,40,.4);tenuf('galA',t,E,db-5,[1,.8,.6,.3],.8)
        elif n=='para_marteau':son30('klang',t,db,None)
        elif n=='para_ouvre':e(t-.03,'para1',db-1,0,1.0,d=.55,fo=.25,w=.08);e(t+.02,'cuA',db-6,0,1.2,d=.3,fo=.15);e(t+.10,'enc',db-7,0,1.05,d=.4,fo=.25,w=.1)
        elif n=='vache':e(t,'vacA',db+4,.15,1.0,d=1.4,fo=.25,w=.12)
        elif n=='BOOM':gros(t,db,1 if db<-6 else 0)
        elif n=='sol_enfonce':e(t,'chB',db-1,0,.5,w=.1);e(t,'gravats',db-5,0,.75,d=1.4,a=.8,fo=.7,w=.12);sub(t,db-1,70,28,.8)
        elif n=='fer_grince':e(t,'grB',db-1,0,.62,d=E-t,fi=.05,fo=.4,w=.15);e(t+.2,'grA',db-6,0,.7,d=max(.4,E-t-.3),fo=.3,w=.15)
        elif n=='chaise_grince':e(t,'chaise',db+1,.1,.95,d=.8,w=.08);e(t+.35,'boiA',db-3,.1,1.0,d=.6,fo=.2,w=.08)
        elif n=='chaise_racle':e(t,'chrA',db,pan_(.5),rg.uniform(.95,1.15),d=.6,fo=.15,w=.12)
        elif n=='verse':e(t,'verC',db,.05,1.0,d=E-t,fo=.2)
        elif n=='tasse_pose':e(t,'tasA',db,.05,.95,w=.05);e(t,'bois',db-7,.05,1.1,w=.05)
        elif n=='tasse_choc':e(t,'tasA',db+1,.05,1.1,w=.06);e(t+.06,'gouA',db-6,.05,1.1,d=.3)
        elif n=='cafe_coule':e(t,'balB',db-4,.05,1.6,d=.5,fo=.2);e(t+.05,'galA',db-8,.05,1.8,d=.4,fo=.2)
        elif n=='grain_tombe':e(t,'clik',db-3,.05,1.5,d=.06);e(t+.14,'clik',db-9,.05,1.8,d=.05);e(t+.23,'clik',db-14,.05,2.0,d=.05)
        elif n=='tasses':
            u=0
            while t+u<E:e(t+u,'tasA',db-4+rg.uniform(-3,2),pan_(.8),rg.uniform(.85,1.35),d=.22,fo=.1,w=.15);u+=rg.uniform(.05,.13)
        elif n=='goutte':e(t,'gouA',db,.05,1.0,w=.12);e(t,'clik',db-14,.05,.8,d=.05)
        elif n=='marteau_bois':e(t,nx('mb',['clou','clou2','clou3']),db,.1,.92,w=.1)
        elif n=='lit_glisse':e(t,'chrB',db-2,0,.62,d=.75,fo=.2,w=.1,hi=2200)
        elif n=='ville':fond('quA',t,E,db-2,.5,.6,s=t);fond('oi2',t,E,db-5,.5,.6)
        elif n=='pluie':lieu('pluie',t,E,db-5,.5 if t>1 else .02,1.0 if E-t>5 else .3)
        elif n=='givre':e(t,'glaB',db-2,0,1.15,d=1.0,fo=.4);e(t+.3,'fenB',db-8,.1,1.6,d=.15)
        elif n=='pierre_tourne':e(t,'galB',db,0,1.0,d=.5,fo=.25)
        elif n=='gratte':e(t,'raB',db-2,0,1.35,d=.17,a=rg.uniform(0,.5),fo=.05)
        elif n=='telephone':[e(t+.95*i,'telA',db-3,.1,1.0,d=.75,fo=.06,w=.06) for i in range(int((E-t)/.95+.3))]
        elif n=='telephones':
            for i,(k,r_,p) in enumerate([('telA',1.0,-.6),('telB',1.0,.6),('telC',1.0,.2),('telA',1.19,.5),('telA',.84,-.3),('telC',1.26,-.7)]):
                u=.12*i
                while t+u<E-.2:e(t+u,k,db-6,p,r_,d=min(.8,E-t-u),fo=.06,w=.15);u+=1.05+.07*i
        elif n=='rex':e(t,'rug',db,0,.72,d=1.9,fo=.7,w=.3,hi=3500)
        elif n=='bip':e(t,'bipA',db-1,.1,1.0,d=.22)
        elif n=='renifle':e(t,nx('re',['sniA','sniB']) if c==5 else 'sniB',db+1,.05,1.05 if c==5 else .82,d=.36,fo=.1,w=.05)
        elif n=='neige_calme':fond('air',t,E,db-6,.5,.8,hi=500)
        elif n=='vitres':
            verreg(t,db-1);e(t+.03,'vitA',db-3,-.5,.9,w=.15);e(t+.08,'vitC',db-4,.5,.95,w=.15);[e(t+.4+.12*i,'verre2',db-9-i,pan_(.7),rg.uniform(1,1.5),d=.25,w=.2) for i in range(8)]
        elif n=='bouton':e(t,'btn',db+1,.05,.9,d=.18)
        elif n=='vent_haut':# up there: a low voice in the iron, never a hiss
            fond('air',t,E,db-10,.6,.5 if c!=5 else .1,hi=420);fond('ress',t,E,db-16,.8,.5,hi=350)
        elif n=='coeur':
            u=0
            while t+u<E:coeur(t+u,db-2);u+=.92 if c==5 and t<90 else 1.05
        elif n=='fil_monte':tenuf('draA',t,E,db-4,[.1,.5,.8,1],1.5,3500)
        elif n=='aspire':tenuf('air',t,E,db+5,[.10,.4,.7,.9,1],1.0,650);tenuf('gron',t,E,db+3,[.05,.3,.6,.9,1],.6);tenuf('galA',t+.8,E,db-3,[.1,.5,.8,1],1.1)
        elif n=='gong_fer':e(t,'gon1',db,0,.82,d=2.6,fo=1.4,w=.25);e(t,'enc',db-2,.05,.42,w=.3);[e(t+.09*i,'enc',db-10-1.5*i,.05,.55+.02*i,d=.2,w=.2) for i in range(1,7)]
        elif n=='petit_sable':tenuf('galA',t,E,db-1,[.6,1,.6,.3],1.7)
        elif n=='fissure':e(t,'fenD',db+1,pan_(.3),.52 if c!=6 else .40,d=.9,fo=.5,w=.2);e(t+.01,'bran',db-3,.1,.55,w=.2);sub(t,db-6,90,44,.25)
        elif n=='fend':e(t,'glaD',db,-.1,.50,d=min(E-t,2.4),fo=.7,w=.25);tenuf('gron',t,E,db-3,[.4,.8,1,.9],.62);[e(t+.25*i+.1*rg.random(),nx('fd',['fenA','fenB','fenC','fenD']),db-4,pan_(.6),.42+.04*(i%3),w=.25) for i in range(int((E-t)/.25))]
        elif n=='noix_geante':e(t,'noiA',db-1,0,.42,d=1.5,fo=.4,w=.25);e(t,'fenA',db,0,.32,w=.25);e(t+.02,'bran',db-1,0,.40,w=.25)
        elif n=='pierres_loin':
            for i in range(16):u=.1+(E-t-.6)*rg.random();e(t+u,'explose',db-9-3*u/(E-t),pan_(.8),rg.uniform(.6,.9),d=.9,hi=420,fo=.6,w=.3)
            e(t+.2,'long',db-5,0,.55,d=E-t-.3,fo=1.6,hi=900,w=.3)
        elif n=='pluie_pierres':tenuf('greA',t,E,db-9,[.5,1,.8,.45,.35,.2],.9,4500);tenuf('galA',t,E,db-12,[.5,1,.8,.4,.3,.1],1.0)
        elif n=='tic_zinc':e(t,'enc',db-3,pan_(.6),rg.uniform(1.9,2.8),d=.12,fo=.07,w=.10);e(t,'clik',db-8,pan_(.6),rg.uniform(1.0,1.4),d=.06)
        elif n=='pierre_prise':e(t,'galet',db-4,0,1.0,w=.06);e(t+.02,'galB',db-6,0,1.1,d=.3,fo=.2)
        elif n=='four':tenuf('feuT',t,E,db-3,[.6,1,1,.8],.8,2200);fond('poele',t,E,db-4,.1,.2,b=fx) if 'poele' in CL else lieu('poele',t,E,db-4,.1,.2)
        elif n=='lance_feu':e(t,'feuP',db,0,1.25,d=.55,fo=.35,w=.15);e(t-.01,'poB',db-3,.1,1.1,d=.2,fo=.1,w=.15);e(t-.02,'boiD',db-6,.1,.8,d=.3)
        elif n=='calme':pass# silence
        elif n=='roue':
            u=0;i=0;L_=['boiA','boiB','boiC','boiD']
            while t+u<E:e(t+u,L_[i%4],db-1,.2,.62+.05*(i%3),d=.55,fo=.2,w=.18);i+=1;u+=.47
            tenuf('feuL',t,E,db-12,[.7,1,1,.6],.9,900,.3)
        elif n=='ronfle':e(t,'ronB',db+2,-.1,1.12,d=.8,fo=.15,w=.12);e(t+1.15,'ronB',db-1,-.1,1.05,d=.7,fo=.12,w=.12)
        elif n=='laine_noeud':e(t,'draA',db,0,1.25,d=.35,fo=.15);e(t+.22,'draA',db-3,0,1.5,d=.2,fo=.1)
        elif n=='feuilles_pop':e(t-.02,'liA',db,.05,1.15,d=.14,fo=.08);e(t+.10,'liA',db-2,-.05,1.3,d=.12,fo=.08);e(t+.02,'feA',db-8,0,1.2,d=.35,fo=.2)
        elif n in('gorgee','impact_loin','plouf','tasse_vole','tasse_main','soupir','bonnet','eclate','para_prend','plic'):son30(n,t,db,end)
        else:print('??',n)
    for a in _a:
        C_=int(a);p=f'{W_}/t{a}.json';p=p if os.path.exists(p) else f'{W_}/q{a}/timeline.json';d=json.load(open(p));L=d['frames']/30;END=L;N=int((L+3)*SR);rg=np.random.default_rng(7+C_);cnt.clear()
        fx=np.zeros((N,2));am=np.zeros((N,2));bad=0
        for s in d['sfx']:
            try:son(s['n'],s['t'],s['db'],s.get('end'))
            except Exception as x_:print('ERR',s,repr(x_));bad+=1
        for a_,b_,q_ in{7:[(15.4,46.2,-22),(57.6,116.4,-22)],3:[(14,29.4,-34)],2:[(34.8,37.4,-22),(41.5,53.4,-22)]}.get(C_,[]):fond('vagues',a_,min(b_,L),q_,.5,.5,s=a_%9)# the island is never quite silent
        # what lasts stops at the cut of the part; the tail of a blow goes on
        k=int(L*SR);w=int(.05*SR);am[k:k+w]*=np.linspace(1,0,w)[:,None];am[k+w:]=0;np.savez(f'{W_}/s{a}.npz',fx=fx.astype('f4'),am=am.astype('f4'),L=L);print('part',a,len(d['sfx']),'sounds, errors',bad,'fx',round(20*np.log10(abs(fx).max()+1e-9),1),flush=True)
else:exec(open('meteore/fin.py').read())
