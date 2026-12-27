// tests: the street, the people, the recorded movements
import * as K from './k.js'; const{Q,cam,RUE,X,PP,ZF,PUTS,CAST,TRI}=K;let t=0;const go=(n,d,m,o)=>{t+=d;Q(n,t,m,{fc:1,...o})};
const V=(n,c,l,f,m,g)=>go(n,1,m,{cam:cam([0,c,l,f,0],[1,c,l,f,0]),go:g});
V('v1',[2.35,1.45,2.0],[-.75,1.0,-.35],35,'rue',()=>RUE(0));V('v2',[-4.4,2.1,7.5],[-.6,1.2,-1],24,'rue',()=>RUE(0));
V('v3',[.75,1.15,.55],[-.95,1.05,-.05],50,'rue',()=>RUE(0));V('v3b',[.55,1.05,.15],[-.95,1.12,0],70,'rue',()=>RUE(62));
V('v5',[12,10,-9],[0,1,2],28,'rueF',()=>RUE(30));V('v6',[-4.9,1.6,-3.2],[1.6,1.1,4],24,'rueF',()=>RUE(60));
const LG=[['zi','zi2','z35','z48','z60','z99','zv'],['nina','nina16','ninaV','chauf','maman','papi25','papi','e1','e2','ami']];
LG.forEach((l,j)=>go('g'+j,1,'rue',{cam:cam([0,[7.2,1.35,j?5.0:5.0],[2.0,1.0,2.4],j?40:42,0],[1,[7.2,1.35,j?5.0:5.0],[2.0,1.0,2.4],j?40:42,0]),go:()=>{RUE(0,{nina:0,g:0,bus:0,auto:0});l.forEach((n,i)=>PP(n,{p:[2+.25*(i%2),0,j?5.2-i*.62:5.0-i*.66],yaw:1.25,hk:.985,lL:[.02,0,0,.03],lR:[-.02,0,0,.03]},j?{lid:.1,m:.08}:ZF))}}));
