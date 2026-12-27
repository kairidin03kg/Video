import * as K from './k.js'; const{Q,cam,RUE,X,PP,ZF,CLIP,DUR}=K;let t=0;const go=(n,d,m,o)=>{t+=d;Q(n,t,m,{fc:1,...o})};
const q=new URLSearchParams(location.search).get('clips');const L=(q?q.split('.'):Object.keys((await import('./clips.js')).CLIPS));
L.forEach((n,i)=>{const d=DUR(n);go('k_'+n,d,'rue',{dof:0,cam:()=>[[4.6,1.35,2.6],[1.2,.80,2.6],28,0],go:(T,l)=>{RUE(0,{nina:0,g:0,bus:0,auto:0,scoot:0});PP('zi',CLIP(n,l,{p:[1.2,0,2.6-0],yaw:.0,tapis:1,b:d}),ZF)}})});
