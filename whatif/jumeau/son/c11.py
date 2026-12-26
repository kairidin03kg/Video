# Sound score of chapter 11: the mother. The quietest chapter: a clock, a cloth, one word, one kiss.
lieu('poele',0,14.1,-25,.1,.6);e(.1,'horloge',-13,.3,end=3.5,w=.15);e(1.6,'tissu',-10,-.1);e(2.4,'tissu',-12,.1,r=.9);e(3.6,'horloge',-14,.3,end=7.0,w=.15)
z('Think_About_It',46,5.56,13.2,1,fo=.3);boum(7.18,-7,r=.42);e(8.4,'tissu',-15);boum(9.98,-6,r=.42);e(10.9,'horloge',-14,-.3,end=13.2,w=.15)
# "Si." : nothing under it at all
z('Night_Vigil',72,15.0,24.0,4,fi=.4);e(15.6,'pas',-11,r=.8);e(16.2,'pas',-11,r=.8);e(16.9,'tissu',-13)
lieu('mer',20.6,23.95,-25,.2,.2);v(20.8,'enfants',-9,.2,end=22.1);e(21.3,'oiseau',-14,-.4)
for i in range(5):e(22.35+i*.28,'pas',-9,.3-.12*i,r=1.12)
boum(24.0,-5,r=.42);e(24.1,'papier',-11,end=25.4);z('Night_Vigil',98,25.92,41.8,3);e(26.0,'horloge',-14,.3,end=29.4,w=.15)
v(28.2,'ricane',-14,r=.78,end=28.9);e(33.0,'pose',-13,-.2);lieu('ressac',34.7,37.0,-22,.05,.2);e(34.8,'eclab',-9,.2,r=.8)
for i,q in enumerate((37.3,37.85,38.4,38.95,39.5)):e(q,'assiette',-11,-.4+i*.2,r=1+i*.03)
e(39.8,'horloge',-13,end=41.9,r=1.3,w=.15)
z('Think_About_It',46,41.92,47.1,1);e(43.3,'fourchette',-1,.1,r=.92,w=.3);boum(43.35,-5,r=.42);e(44.7,'toc',-7,-.3,w=.2);e(45.4,'grince',-13,-.3,d=.7);e(46.1,'chaise',-10,.2)
z('Honor_Bound',0,47.14,LEN,0);e(47.4,'papier',-6,end=48.6);e(48.55,'table',-3);e(49.3,'papier2',-10,end=50.3);boum(50.0,-6)
e(52.0,'pile',-9,-.2);e(53.0,'assiette2',-1,.05,r=.88,w=.35);boum(53.02,-7,r=.42);e(53.5,'horloge',-13,end=LEN)
