# Sound score of chapter 5: the current, Gérard, and the minute when the sea stops.
e(.42,'plonge',-1,.1,end=2.6,fo=.5);z('New_Hero_in_Town',0,0,17.3,-1);lieu('mer',0,4.3,-21,.05,.2);e(2.95,'goeland',-14,.4,end=4.3,fo=.4)
lieu('ressac',4.2,16.3,-16,.05,.2);boum(4.28,-6);e(6.5,'eclab',-6,-.4);e(7.3,'plouf',-7,.4,r=.8);e(8.3,'eclab',-6,.3,r=.8)
for i,n in enumerate(('nage','nage2','nage3','nage4','nage','nage2')):e(10.0+i*.42,n,-6,(-1)**i*.25,fo=.22)
for i in range(3):e(12.55+i*.45,('nage3','nage','nage4')[i],-5,(-1)**i*.3,fo=.22)
v(13.6,'etouffe',-6);e(14.0,'plonge2',-5,r=.8,end=15.0);v(14.75,'souffle',-6);e(14.98,'plonge',-3,.1,r=.85,end=16.4,fo=.3);boum(16.72,-3);e(16.74,'galet',-4,r=.7);v(16.9,'souffle',-6,r=.85)
for i in range(4):e(17.5+i*.32,'marche',-10,r=.85,w=.35)
e(18.85,'horloge',-14,.4,end=20.9,w=.2);e(20.1,'tissu2',-8);boum(20.96,-5)
z('Comic_Game_Loop_-_Mischief',0,21.0,33.0,-1);e(20.98,'planches',-6,r=.7);v(22.45,'ronfle',-3,r=.62,w=.15);v(23.85,'groin',-7,r=.7);v(24.3,'ronfle2',-5,r=.62,end=25.3)
v(25.45,'grouik',-3,r=.62,end=26.2,w=.1);v(26.6,'grouik',-6,r=.7,end=27.7);e(28.2,'plonge2',-5,.2,end=29.8,fo=.4);lieu('mer',27.8,33.2,-22);e(30.0,'saut',-5,r=.7);v(30.9,'groin',-8,r=.62);e(31.7,'goeland',-14,.4,end=33)
e(33.05,'plonge',-2,.1,r=.85,end=35.7,fo=.5);lieu('bulles',34.2,35.8,-18,.1,.2)
# the slack water: one sound after the other stops
lieu('mer',35.7,38.4,-20,.1,1.6);z('Night_Vigil',52,35.76,45.0,3);e(40.05,'goelands',-16,.4,fo=.6);e(42.3,'plume',-12,-.2,d=.4);e(43.0,'plume',-12,.2,d=.4)
e(45.12,'montre',-7,end=47.7);boum(47.72,-6,r=.42);e(47.75,'montre',-7,end=LEN,r=1.0)
