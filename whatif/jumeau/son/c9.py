# Sound score of chapter 9: noon. Flat calm, the explosion, the steps, the ten metres, and two hundred and forty kilos.
z('Gothamlicious',0,.02,8.95,2);boum(.08,-5);lieu('mer',0,8.9,-22,.05,.5);e(1.0,'montre',-9,end=3.2);e(3.25,'montre',-7,end=5.1,r=1.3);e(3.35,'fer',-9)
v(5.2,'souffle',-6,r=.8);v(5.5,'grouik',-4,r=.62,end=6.3);e(5.95,'plonge2',-3,r=.8,end=7.8,fo=.4);v(7.1,'groin',-6,.2,r=.6)
# noon: one stroke of the bell, and nothing else moves
e(8.98,'cloche',-3,r=.8,end=12.5,fo=1.2,w=.3);e(11.35,'plonge',-3,end=13.0,fo=.3)
z('Evil_Incoming',30,12.3,28.6,1,fi=.1);lieu('mer',12.3,34.9,-20)
for i in range(3):e(12.4+i*.28,('nage','nage3','nage4')[i],-6,(-1)**i*.3,r=1.1,fo=.22)
S(13.22,cut('explose'),0,15.6,0,.002,.5);S(13.24,cut('gravats'),-2,19.8,0,.01,1.2);boum(13.22,-1)
for i,(q,n) in enumerate(((16.05,'plonge'),(16.6,'eclab'),(17.1,'plonge2'),(17.75,'eclab'),(18.3,'plouf'),(18.85,'plonge'),(19.5,'eclab'))):e(q,n,-3-.3*i,(-1)**i*.45,r=.7+.04*i,end=q+1.3,fo=.4)
for i in range(16):e(15.7+i*.375,('nage','nage2','nage3','nage4')[i%4],-9,(-1)**i*.25,r=1.1,fo=.22)
v(20.9,'souffle',-8);e(21.9,'eclab',-8,.2);lieu('ressac',22.8,34.6,-16,.8,.2);boum(23.44,-3)
for i in range(6):e(24.95+i*.38,('nage','nage4','nage2')[i%3],-5,(-1)**i*.3,r=1.12,fo=.22)
v(26.0,'hoquet',-8);e(27.36,'plonge2',-3,r=.75,end=28.9);v(27.9,'etouffe',-6)
# under water: the music goes, only bubbles
lieu('bulles',28.6,30.7,-10,.05,.1);e(28.7,'plonge',-9,r=.5,hi=900,end=30.7)
z('Strength_of_the_Titans',0,30.62,LEN,2);e(30.62,'plonge',-3,r=.8,end=32.2,fo=.3);e(32.28,'cogne2',0,r=.55);boum(32.28,0);v(32.32,'souffle',-4,r=.85);e(32.45,'plonge2',-2,r=.85,end=34.4,fo=.5)
v(33.65,'grouik',-3,r=.62,end=34.9);v(35.0,'groin',-5,r=.62);e(35.2,'plonge',-5,r=.9,end=36.6);e(36.4,'galet',-3,r=.7);v(36.5,'souffle',-6,r=.8);boum(36.45,-4);lieu('mer',34.8,LEN,-21)
