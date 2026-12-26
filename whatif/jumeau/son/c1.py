# Sound score of chapter 1 (the hook). Every action has its own real recording; the camera itself makes no sound.
# V: laughs, in front. S(t, sound, dB, end=None, pan=0, fi, fo): something that happens. B: the place around it. M: music.
# dB is measured against the loud syllables of the voice. R(name, from, to, low cut, high cut, speed) cuts a recording.
# ---- outside, at night: a fist that never knocks
B(0,wide(R('pluie',8,11.2,200,4500)),-22,2.62,fi=.02,fo=.45);S(0,R('tonnerre2',3.2,6,None,2500),-15,1.5,fo=.8)
S(.04,R('pan_tissu',.08,.42,90,7000),-12,pan=.15);S(.14,R('inspire',.02,.40,150,7000),-8,.44,pan=-.1)
S(.40,BOOM,-6,1.3,fo=.5);S(.50,heart(),-7);S(1.02,heart(),-9)
S(1.56,R('tonnerre1',.45,3.0,45,6000),-6,3.3,pan=.2,fo=1.2)
# ---- the house: stove, clock, soup, father's laugh
B(2.12,wide(R('poele',0,9.8,90,7000)),-21,11.9,fi=.45,fo=.4);B(11.6,wide(R('poele',2,8,90,7000)),-22,16.6,fi=.35,fo=.1);S(2.85,R('buches',16.0,17.4,250,8000),-19,pan=.5,fo=.3)
B(2.3,R('horloge',.0,4.8,200,7000),-20,4.7,pan=.45,fi=.3)
S(3.40,room(R('verse',3.50,4.95,120,6500,.95)),-6,4.92,pan=.05,fi=.03,fo=.3);S(4.38,R('cuillere',2.28,2.70,300,5500),-17,pan=.2,fo=.25);S(3.02,R('couvert',.18,.45,200,6000),-17,pan=-.35)
V(4.56,room(R('rire_pere',.18,2.3,100,9000,.92)),-3,6.6,pan=-.12,fo=.6)
V(6.22,room(R('rire_soeur',.30,1.25,180,9000)),-7,7.1,pan=.12,fo=.2)
# ---- the stranger: the room goes quiet, only the clock and a heart
S(7.04,room(R('horloge',.70,4.0,150,7000)),-8,10.12,pan=.3,fo=.1);S(8.42,room(R('chaise',0,.8,150,7000,.8)),-13,pan=.1,fo=.2)
for q,v in((7.35,-11),(8.25,-9),(9.12,-7)):S(q,heart(),v)
S(9.16,BOOM,-10,10.6,fo=.8)
S(10.12,room(R('horloge',.70,4.1,150,7000)),-9,13.26,pan=-.3,fo=.02);S(10.75,R('blouson',2.95,3.6,150,7000),-18,fo=.2)
for q,v in((10.3,-9),(11.0,-8),(11.65,-8),(12.25,-7),(12.80,-6)):S(q,heart(),v)
S(13.29,BOOM,-5,14.3,fo=.7)
# ---- he sees you: lightning at the window, and a smile
B(14.28,wide(R('pluie',14,15.8,250,5000)),-19,15.26,fi=.03,fo=.05);S(14.50,R('tonnerre3',.95,3.2,45,7000),-4,16.0,pan=.25,fi=.003,fo=.9);S(14.88,R('tonnerre2',1.2,4.0,45,5000),-8,16.9,pan=.1,fo=1.0)
for q in(15.34,15.92):S(q,heart(),-7)
V(16.02,room(R('ricane',.08,1.05,80,9000,.78)),-4,16.74,fo=.08)
# ---- the sea, ten years ago: motor, spray, two brothers laughing
B(16.64,wide(R('mer',10,14,80,9000)),-17,18.62,fi=.02,fo=.12);S(16.64,motor([(0,1.0),(.9,1.08),(1.9,1.15)]),-4,18.64,fi=.03,fo=.12)
V(16.68,R('rire_freres',.60,2.4,100,9500,.9),-2,18.62,pan=-.15,fi=.02,fo=.3);V(17.72,R('rire_pere',.18,1.2,100,9500,1.04),-7,18.62,pan=.35,fo=.2)
S(17.10,R('eclab',0,1.0,90,8000),-9,pan=.35,fo=.4);S(17.95,R('plouf',.05,1.0,90,8000),-10,pan=-.35,fo=.4)
# ---- on the rock: gulls, jackets off, thrown, caught, zipped
B(18.52,wide(R('mer',14,22.8,80,9000)),-17,27.1,fi=.12,fo=.3);S(18.60,R('goeland',4.9,7.6,450,10000),-10,20.3,pan=-.5,fi=.08,fo=.5)
S(20.24,R('blouson',3.9,4.55,120,8000),-8,pan=.1,fo=.15);S(20.68,R('pan_tissu',.08,.45,80,8000),-7,pan=-.2);S(21.16,R('pan_tissu',.08,.45,80,8000,.85),-4,pan=.25);S(21.20,R('blouson',7.95,8.5,120,8000),-10,pan=.2,fo=.2)
S(21.68,R('zip',.25,1.20,150,8000,1.3),-10,22.45,pan=.1,fo=.1);S(22.72,R('goelands',4.4,5.6,450,10000),-11,pan=.45,fi=.05,fo=.3)
# ---- run, jump, landing in the boat, the motor starts and goes away
S(23.04,R('pas',.17,.60,70,7000),-7,pan=.25);S(23.86,R('saut',.08,.62,45,7000),-2,pan=.1,fo=.2);S(23.88,R('planches',.28,.70,80,7000),-5,pan=.05,fo=.15);S(23.98,R('eclab',0,1.2,90,8000),-7,pan=-.2,fo=.5)
S(24.12,R('demarre',.12,1.5,55,7000),-3,25.3,fi=.02,fo=.5);S(24.62,motor([(0,.62),(.5,.84),(1.0,1.0),(2.5,1.15)]),-3,27.12,fi=.35,fo=.15);S(24.95,R('plouf',.05,1.0,90,8000),-11,pan=-.3,fo=.5);S(25.95,R('eclab',0,1.1,90,8000),-10,pan=.3,fo=.5)
V(26.74,R('ricane',.08,1.05,80,9000,.76),-5,27.75,fo=.25)
# ---- alone: the motor fades far away, waves, gulls
S(27.02,bp(motor([(0,1.15),(2.9,1.08)]),80,1100),-11,29.8,pan=-.4,fi=.1,fo=2.2)
B(27.0,wide(R('ressac',0,9.5,70,7000)),-16,33.2,fi=.4,fo=.3);S(27.70,R('goeland',4.9,6.4,450,9000,.96),-12,pan=.5,fi=.08,fo=.5);S(29.05,R('goelands',3.6,5.2,450,9000),-12,pan=-.45,fi=.06,fo=.5)
# ---- his minute: days and nights, the clock runs, then stops
S(30.36,BOOM,-7,31.4,fo=.8);S(30.36,R('tonnerre1',.45,2.3,45,5500),-8,32.0,fo=.9);B(30.40,wide(R('pluie',9,10.6,250,4500)),-21,31.72,fi=.05,fo=.15)
S(30.40,R('horloge',.70,4.6,150,7000,2.0),-7,32.32,fo=.02)
S(32.33,BOOM,-4,LEN,fo=.4);S(32.44,heart(),-6);S(32.88,heart(),-7,LEN)
# ---- music, always behind
M('drone',0,3.0,f=46,db=-3);M('warm',2.75,7.05,prog=['F','C'],bpm=96,db=-5);M('drone',7.0,13.28,f=44,db=-3);M('drone',15.2,16.62,f=41,db=-1)
M('warm',16.7,27.0,prog=['F','C','Dm','Bb'],bpm=112,db=-9);M('drone',27.0,30.4,f=49,db=-3);M('drums',30.36,32.3,bpm=132,db=-4)
