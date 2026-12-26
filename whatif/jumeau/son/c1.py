# Sound score of chapter 1, the hook: every action has its own recording, real music behind, and nothing at all under the three lines that matter.
# e: something that happens. v: a voice. lieu: the place. z: music. boum: a door blow, slowed. dB against the loud syllables of the voice.
lieu('pluie',0,2.5,-24,.02,.4);e(0,'veste',-10,.15);e(.12,'inspire',-7,-.1);boum(.38,-5);e(1.40,'tonnerre',-6,.2,end=3.3,fo=.8);z('Think_About_It',10,.38,13.35,2)
lieu('poele',2.2,14.6,-23);e(2.9,'buche',-20,.5,fo=.3);e(3.40,'verse',-6,.05,r=.95,end=4.78,w=.15);e(4.35,'cuillere',-15,.2);e(3.02,'couvert',-16,-.35)
v(4.84,'papa',-5,-.12,r=.92,end=6.5,w=.15,fo=.4);v(6.35,'soeur',-6,.12,w=.15)
e(7.60,'pose',-14,-.3);e(8.42,'chaise',-13,.1,r=.8,w=.2);e(9.05,'horloge',-13,.3,end=13.4,w=.15);boum(9.42,-8);boum(10.42,-9);e(11.3,'tissu',-17)
boum(13.42,-4,r=.42)
e(14.68,'eclair',-3,.25,end=16.4,fo=.6);e(14.95,'tonnerre2',-7,.1,end=17.1,fo=.6);lieu('pluie',14.62,17.1,-23,.05,.1);v(16.35,'ricane',-4,r=.80,end=17.1,w=.2)
# ten years before: the boat, the two brothers, the jackets
z('Managing_Mischief',0,17.12,27.05,1);S(17.12,motor([(0,1.0),(.9,1.1),(1.9,1.16)]),-9,19.05,fi=.03,fo=.12);lieu('mer',17.1,33.0,-21,.05,.4)
v(17.25,'freres',-6,-.15,r=.95,end=19.0);e(17.62,'eclab',-9,.35);e(18.45,'plouf',-10,-.35)
e(19.05,'goeland',-12,-.5,end=20.8,fo=.4);e(20.92,'tissu',-9,.1);e(21.22,'veste',-6,-.2);e(21.52,'veste',-4,.25,r=.85);e(21.60,'tissu2',-10,.2)
e(22.95,'zip',-9,.1,r=1.3);e(23.55,'saut',-3,.1);e(23.62,'planches',-6);e(23.75,'eclab',-8,-.2);e(24.05,'demarre',-4,end=25.4,fo=.5)
S(24.6,motor([(0,.65),(.5,.9),(1.0,1.05),(2.6,1.2)]),-4,27.15,fi=.35,fo=.15);e(25.55,'eclab',-9,.3);v(26.35,'ricane',-6,r=.76,end=27.1)
# the lighthouse: everything goes away
S(27.05,bp(motor([(0,1.15),(3.2,1.06)]),70,900),-12,30.4,pan=-.4,fi=.05,fo=2.4);z('Night_Vigil',12,27.1,32.6,3);e(27.9,'goeland',-12,.5,end=29.6,fo=.5);e(29.4,'goelands',-13,-.45,fo=.5)
boum(30.68,-7);e(31.55,'horloge',-10,r=2.0,end=32.80,w=.1)
# count the plates
lieu('pluie',32.80,34.9,-24,.05,.3);boum(32.88,-6);z('Think_About_It',46,32.88,LEN,2,fo=.1);lieu('poele',34.6,LEN,-24)
for i,q in enumerate((34.72,34.90,35.08,35.26,35.44)):e(q,'assiette',-13+i*.5,-.5+i*.22,r=1+i*.04)
e(36.62,'assiette2',-5,.35,r=.9,w=.2);e(38.55,'cuillere',-9,.1,w=.2);e(37.3,'horloge',-14,-.3,end=41.0,w=.15);boum(40.15,-6,r=.42)
