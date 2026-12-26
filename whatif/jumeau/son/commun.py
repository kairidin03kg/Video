# What every score can use: cuts of the real recordings (name: file, from, to, low cut, high cut), and short ways to write a cue.
CL={'aboi':('aboie',1.53,2.52,120,9000),'aboi2':('aboie',3.07,3.62,120,9000),'aboi3':('aboie',8.24,9.2,120,9000),'grogne':('grogne',.8,1.4,90,8000),'gemit':('gemit',.18,1.25,200,8000),'flaire':('flaire',.5,2.4,200,4500),'flaire2':('flaire',2.4,4.5,200,4500),
'ronfle':('ronfle',2.22,3.2,60,6000),'ronfle2':('ronfle',4.93,5.9,60,6000),'ronfle3':('ronfle',7.68,8.65,60,6000),'grouik':('cochon',.08,1.7,60,6500),'groin':('renifle',.2,1.0,60,6500),
'plonge':('saute_eau',2.41,5.0,45,4800),'plonge2':('saute_eau',6.46,9.1,45,4800),'plouf':('plouf',.05,1.0,60,4500),'eclab':('eclab',0,1.2,70,4200),
'toc':('toc',.2,.70,60,8000),'claque':('claque',3.02,3.5,40,8000),'cogne':('cogne',.15,.8,35,6000),'cogne2':('cogne',1.74,2.35,35,6000),'cogne3':('cogne',14.97,15.6,35,6000),'grince':('grince',.3,2.6,120,7500),'ferme':('grince',6.2,6.8,50,7000),
'dechire':('dechire',.12,1.05,200,9000),'dechire2':('dechire',.55,1.6,200,9000),'allumette':('allumette',3.26,3.6,200,9000),'torche':('torche',1.5,3.6,60,2600),
'etouffe':('etouffe',.87,1.3,120,7000),'etouffe2':('etouffe',4.7,5.2,120,7000),'nage':('nage',.17,.62,110,3600),'nage2':('nage',2.19,2.65,110,3600),'nage3':('nage',3.46,3.9,110,3600),'nage4':('nage',4.64,5.1,110,3600),
'explose':('explose',0,2.6,28,8000),'gravats':('gravats',0,7.2,28,8000),'long':('long',0,9.4,26,6000),'bois':('bois',.40,.75,70,8000),'galet':('galet',.05,.32,80,8000),
'sanglot':('sanglot',.66,2.2,150,7000),'sanglot2':('sanglot',2.27,5.1,150,7000),'plume':('plume',1.15,3.6,500,9000),'plume2':('plume',9.0,12.5,500,9000),'menotte':('menotte',.06,.32,200,9000),
'verre':('verre',7.74,8.3,200,10000),'verre2':('verre',4.98,5.5,200,10000),'casse':('casse',.15,3.8,120,10000),'fracas':('fracas',.03,1.18,50,9000),
'assiette':('assiette',2.16,2.55,140,9000),'assiette2':('assiette2',.56,1.3,140,9000),'pile':('pile',.99,1.75,140,9000),'pose':('pose',2.02,2.28,200,9000),'table':('table',0,.45,40,8000),
'fourchette':('fourchette',1.93,2.8,250,10000),'fourch2':('fourch2',.14,.95,250,10000),'marche':('marche',.02,.14,70,8000),'marche2':('marche',.35,.48,70,8000),'fer':('fer',0,.3,60,8000),
'enfants':('enfants',.6,2.05,220,9000),'enfants2':('enfants',2.35,3.25,220,9000),'clou':('clou',.5,.75,90,8000),'clou2':('clou',1.28,1.6,90,8000),'clou3':('clou',2.03,2.3,90,8000),
'bouchon':('bouteille',.66,1.1,120,9000),'bouteille':('bouteille',2.07,2.6,120,9000),'papier':('papier',0,1.3,400,6000),'papier2':('papier',1.5,2.6,400,6000),
'marteau':('marteau',1.89,2.15,70,8000),'marteau2':('marteau',2.56,2.85,70,8000),'grille':('grille',1.41,2.6,60,8000),'grille2':('grille',3.57,4.6,60,8000),'velo':('velo',.15,2.05,100,9000),
'tousse':('tousse',.55,2.2,110,8000),'tousse2':('tousse',2.5,3.05,110,8000),'tousse3':('tousse',4.62,5.5,110,8000),'montre':('montre',0,5.7,400,9000),'oiseau':('oiseau',.55,2.3,900,10000),
'cloche':('cloche',.08,3.77,120,8000),'bulles':('bulles',.1,12,90,5000),'pieces':('pieces',0,2.4,300,10000),'craie':('craie',0,3.4,400,8000),'foule':('foule',.3,8.9,160,4500),'sombre':('sombre',4.05,6.6,70,7000),
'souffle':('souffle',.15,.5,150,8000),'hoquet':('hoquet',.08,.85,150,8000),
'tonnerre':('tonnerre1',.45,3.4,40,5500),'tonnerre2':('tonnerre2',1.2,5.2,35,4500),'eclair':('tonnerre3',.95,3.6,45,7000),'veste':('pan_tissu',.08,.45,80,8000),'tissu':('blouson',3.9,4.55,120,8000),'tissu2':('blouson',7.95,8.5,120,8000),'zip':('zip',.25,1.2,150,8000),
'inspire':('inspire',.02,.40,150,7000),'horloge':('horloge',.70,4.1,150,7000),'verse':('verse',3.5,4.95,120,6500),'cuillere':('cuillere',2.28,2.7,300,5500),'couvert':('couvert',.18,.45,200,6000),'chaise':('chaise',0,.8,150,7000),
'papa':('rire_pere',.18,2.3,100,9000),'freres':('rire_freres',.6,2.4,100,9500),'soeur':('rire_soeur',.30,1.25,180,9000),'ricane':('ricane',.08,1.05,80,9000),
'goeland':('goeland',4.9,7.6,450,10000),'goelands':('goelands',3.6,5.6,450,10000),'demarre':('demarre',.12,1.5,55,7000),'pas':('pas',.17,.60,70,7000),'saut':('saut',.08,.62,45,7000),'planches':('planches',.28,.70,80,7000),'buche':('buches',16,17.4,250,8000)}
def cut(n,r=1,d=None,lo=None,hi=None):
    f,a,b,l,h=CL[n];return R(f,a,b if d is None else a+d*r,lo or l,hi or h,r)
def coup(r=.5,hi=260):return R('cogne',1.74,2.5,30,hi,r)# a real door blow, slowed: the only thing that says "boum" without an explosion
def e(t,n,db,pan=0,r=1,end=None,w=0,fo=.12,fi=.006,d=None,lo=None,hi=None):x=cut(n,r,d,lo,hi);db-=5*n.startswith('nage');S(t,room(x,.5,w) if w else x,db,end,pan,fi,fo)
def v(t,n,db,pan=0,r=1,end=None,w=0,fo=.12,fi=.004,d=None,lo=None,hi=None):x=cut(n,r,d,lo,hi);V(t,room(x,.5,w) if w else x,db,end,pan,fi,fo)
def boum(t,db,r=.5,hi=260,end=None):S(t,coup(r,hi),db,end,0,.004,.4)
AMB={'mer':(9.5,26,60,2400),'ressac':(0,14.8,50,2200),'pluie':(8,21.5,180,3000),'poele':(0,9.8,90,5500),'foule':(.3,8.9,160,3500),'bulles':(.1,12,90,4000),'moteur':(.1,5.4,55,5000)}
def loop(x,d,q=.5):# a place that lasts as long as the scene: the recording again and again, joined without a seam
    q=int(q*SR);n=int(d*SR);f=np.sqrt(np.linspace(0,1,q))[:,None];o=x.copy()
    while len(o)<n:o=np.concatenate([o[:-q],o[-q:]*f[::-1]+x[:q]*f,x[q:]])
    return o[:n]
def lieu(n,t,end,db,fi=.35,fo=.35,s=0):a,b,lo,hi=AMB[n];x=R(n,a,b,lo,hi);x=np.roll(x,-int(s*SR),0) if s else x;B(t,wide(loop(x,end-t)),db,end,fi,fo)
