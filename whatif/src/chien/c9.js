import '../camion/a0.js'; const K=await import('./k.js');
const{Q,cam,REX,DEBOUT,COURSE,LAISSE,ANNEAU,RUEC,PP,CLIP,ZF,PI,PR,S_,euler,hand,TASSE,MAINT,add,mul,mm,CAMION}=K;
Q('t1',1,'rue',{cam:cam([0,[-1.2,1.5,9.5],[.8,2.5,0],30,0],[1,[-1.2,1.5,9.5],[.8,2.5,0],30,0]),go:(t,l)=>{RUEC();REX(DEBOUT(t,{p:[1.6,-3],yaw:-.3,lg:1,jaw:.35}));PP('zi',CLIP('regarde',2,{p:[-.6,0,2.4],yaw:0}),ZF,[['R',hand('R',[-.85,1.0,2.55],[0,.2,1],[1,0,0],[1.2,1.2,1.2,1.2,.7],[-1,-1,0]),1]]);LAISSE(ANNEAU(),[-.85,1.0,2.6],.12)}});
Q('t2',2,'rue',{cam:cam([0,[-2.6,.7,8.0],[.6,2.7,0],24,0],[1,[-2.6,.7,8],[.6,2.7,0],24,0]),go:(t,l)=>{RUEC();REX(COURSE(3+l*12,{p:[1.2,-2],yaw:-.15}))}});
Q('t3',3,'rue',{cam:cam([0,[-1.4,3.6,6.4],[.7,4.6,0],40,0],[1,[-1.4,3.6,6.4],[.7,4.6,0],40,0]),go:(t,l)=>{RUEC();REX(DEBOUT(t,{p:[.8,-3.4],yaw:-.25,lg:1,jaw:.3,tilt:.25}))}});
Q('t4',4,'rue',{dof:.1,cam:cam([0,[0,1.5,6],[0,3.4,-20],30,0],[1,[0,1.5,6],[0,3.4,-20],30,0]),go:(t,l)=>{K.set('ruelle');PR('tourE',S_.tourE,[-30,-4,-560],euler(.3),1,0);PR('banc',S_.banc,[0,0,0],euler(0),1,1);REX(DEBOUT(t,{p:[0,-20],yaw:0}));PR('tourP',S_.tourP,[-9,5,-15.2],mm(euler(0,0,-PI/2),euler(0)),1,1)}});
Q('t5',5,'rue',{cam:cam([0,[7,2.2,3],[-1,2.2,-6],28,0],[1,[7,2.2,3],[-1,2.2,-6],28,0]),go:(t,l)=>{RUEC();CAMION(7,{pitch:.3,y:0});REX(DEBOUT(t,{p:[-1.15,-1],yaw:PI,neck:1.3}));K.AUTO('autoB',[2.6,0,1],PI,.9,{i:'x'})}});
