// The full film: when each sentence is said, how an old shot is played again, and the places that several chapters share.
import * as K from './k.js'; import * as L2 from './lieux2.js'; import * as L3 from './lieux3.js'; import * as Core from '../maman.js';
export * from './k.js';
const{PR,INS,S_,add,sub,mul,norm,cross,mix,mixv,clamp,ss,sm,out,euler,mv,mm,axis,w,rn,PI,hand,PP,CLIP,LUM,LAMPE,MET,FEU,BOUM,VOL,BANK,ZF,ZF2,lef,dirY,MAINT,CUP,TASSE,NOEUD,M,sol,HI,TT,PARA,HP,CENDRES}=K;
Object.assign(S_,M,L2,L3);const X_=M.MOODM;
const jour={...X_.aubeI,env:[1.10,1.06,.98],tint:[.62,.58,.82],dp:[.40,.38,.62],fog:'#c4d6ea',fogK:.0022,ciel:['#3f74c8','#6fa4e0','#cfe4f2','#7fb0e4','#dcebf4'],merA:'#4f9fd0',merB:'#2f6ab0',cielK:[.55,0,0]},piece={...X_.nuitC,env:[1.04,.98,.90],tint:[.62,.52,.74],dp:[.36,.28,.50],sun:[-.42,.70,.58],fogK:.0005,fog:'#d8c4a8',rim:[1.2,1.05,.80,.7],rimD:[.6,.5,0]};
Object.assign(Core.MOOD,{jour,jourB:{...jour,sun:[-.50,.66,.52],rimD:[.6,.5,0]},piece,pieceB:{...piece,sun:[.45,.70,.55],rimD:[-.6,.5,0]},bureauM:{...piece,env:[.84,.88,1.02],tint:[.46,.46,.74],dp:[.24,.24,.48]},
  espace:{...X_.ile,env:[1.0,1.0,1.06],tint:[.30,.30,.56],dp:[.10,.10,.26],fogK:.00001,fog:'#0c1030',ciel:['#070a20','#141a44','#1e2a60','#0a0e2c','#182050'],cielK:[.75,1,0],lune:[0,.3,-1,0],sun:[-.70,.40,.50],rimD:[.6,.5,0]},
  neige:{...jour,env:[1.0,1.02,1.10],tint:[.58,.62,.90],fog:'#d8e4f2',fogK:.004},rougeP:{...X_.rougeI,fogK:.0011},rougeS:{...X_.rougeI,env:[1.16,.90,.80],fogK:.0014,sun:[.40,.62,.55],rimD:[-.5,.6,0]},rougeV:{...X_.rougeN,fogK:.0010},parisJ:{...Core.MOOD.gris,sky:7,...jour,fogK:.0016},parisB:{...jour,sun:[-.50,.66,.52],rimD:[.6,.5,0],fogK:.0016},parisN:{...X_.ile,env:[.92,1.0,1.16],fogK:.0022},parisO:{...X_.aubeI,fogK:.0016},parisOB:{...X_.aubeB,fogK:.0016}});
// ---------------------------------------------------------------- the voice: sentence k (numbers of texte_10min.txt, whole film) starts at V(k) and ends at E(k), seconds of this chapter
const D=await(await fetch('/meteore/voix.json')).json(),CH=+(new URLSearchParams(location.search).get('ch')||11)-10;
export const OFF=D.ch[CH]??0,FIN=(D.ch[CH+1]??0)-OFF,V=k=>D.t[k][0]-OFF,E=k=>D.t[k][1]-OFF,VM=(k,u)=>mix(V(k),E(k),u);
// how far the mouth is open for the sentence(s) k at the time t
export const DIT=(t,...ks)=>{for(const k of ks){const e=D.env[k],i=(t-V(k))*30;if(e&&i>=0&&i<e.length){const a=e[Math.floor(i)],b=e[Math.min(e.length-1,Math.floor(i)+1)];return clamp(mix(a,b,i%1)*1.15)}}return 0};
export const PARLE=(fc,t,...ks)=>({...fc,talk:DIT(t,...ks)});
export const now=()=>Core.now();
// ---------------------------------------------------------------- an old shot again: from second `at` of it, v times as fast, until `to`
export const BANQUE=async f=>{BANK.on=1;BANK.t=f==='a'?0:12.3;await import(`./${f}.js`);BANK.on=0};
export const RE=(n,to,o={})=>{const S=BANK.S[n],{at=0,v=1,m,son=1,...x}=o,T0=now(),A=S.t0+at,f=t=>A+(t-T0)*v,g=a=>T0+(a-A)/v,len=S.t1-S.t0,o_=S.o;if(son)for(const[t,c,db,q]of BANK.C){const e=q?.end;if(t<S.t0-.12||t>=S.t1||g(t)>=to||(e?g(e)<=T0:g(t)<T0-.05))continue;K.cue(Math.max(T0,g(t)),c,db,{...(q||{}),...(e?{end:Math.min(to,g(e))}:{})})}
  const F=L=>L?.map(([a,...r])=>[g(a),...r]).filter(q=>q[0]>=T0-.01&&q[0]<to);
  return K.Q((o.nom||n)+'_'+Core.shots.length,to,m||S.m,{...o_,shake:F(o_.shake),impact:F(o_.impact),...(o_.eclat?{eclat:(t,l)=>o_.eclat(f(t),at+l*v)}:{}),fade:undefined,...x,cam:x.cam||((u,l,t)=>o_.cam((at+l*v)/len,at+l*v,f(t))),go:(t,l)=>{o_.go(f(t),at+l*v);o.plus?.(t,l)}})};
// a shot named by the sentence it plays under
let NQ=0;export const P=(k,to,m,cam,go,o={})=>{NQ++;return K.Q(`s${k}_${NQ}`,to,m,{sol:'',cam,go,...o})};
export const son=(t,n,db=0,o)=>K.cue(t,n,db,o);
// ---------------------------------------------------------------- hands
export const POSE=(s,p,yaw,o={})=>{const m=s==='L'?1:-1,l=lef(yaw),f=dirY(yaw);return[s,hand(s,p,o.f||add(mul(f,.9),mul(l,-m*.3)),o.a||[0,-1,0],o.c||[.35,.35,.4,.45,.3],add(mul(l,m*.8),[0,-.8,0])),o.k??1]};
// both hands on a thing at c, half width r, palms to it
export const TIENT=(c,yaw,r=.1,o={})=>{const l=lef(yaw),f=dirY(yaw);return['L','R'].map(s=>{const m=s==='L'?1:-1;return[s,hand(s,add(c,add(mul(l,m*(r+.02)),add([0,-.03,0],mul(f,-.02)))),norm(add(mul(f,.9),add(mul(l,-m*.25),[0,.35,0]))),norm(add(mul(l,-m),[0,.25,0])),o.c||[.6,.6,.65,.7,.45],add(mul(l,m*.8),[0,-.8,0])),o.k??1]})};
// sitting: p is the place on the ground right under the hips
export const ASSIS=(n,t,p,yaw,o={},fc,pins,x)=>PP(n,CLIP('banc',2.1-.55*Math.cos(t*.42+(o.t0||0)*1.7),{p:add(p,add(mul(dirY(yaw),.382),mul(lef(yaw),.039))),yaw,ici:0,tete:.2,hk:.04,...o}),fc,pins,x);
export const DEB=(n,t,p,yaw,o={},fc,pins,x)=>PP(n,CLIP(o.clip||'regarde',(o.t0??3)+t*(o.v??1),{p,yaw,ici:1,a:1.5,b:14,boucle:1.2,tete:.2,head:[0,-.12,0],...o}),fc,pins,x);
export const MARCHE=(n,d,p,yaw,o={},fc,pins,x)=>PP(n,K.RN(n,o.g||'pas',d,{p,yaw,...o}),fc,pins,x);
// something held by both sides of the head: a scared one
export const TETE_=(p,yaw,h=1.55,o={})=>['L','R'].map(s=>{const m=s==='L'?1:-1,l=lef(yaw),f=dirY(yaw);return[s,hand(s,add(p,add(mul(l,m*(o.e||.25)),add([0,h,0],mul(f,.07)))),norm(add([0,1,0],mul(l,-m*.3))),mul(l,-m),[.3,.3,.3,.35,.2],add(mul(l,m),[0,-.3,0])),o.k??1]});
// ---------------------------------------------------------------- PARIS: the terrace. his table [2.75,.85], his chair [3.35,.55]; Zoé on the chair behind; the street goes to -z, the Tower at its end
export const TC=[2.75,.757,.85],SZ=[3.24,0,.64],YZ=-1.12;
export const CAFE=(o={})=>{K.set('ruelle');if(o.tour!==0)PR('tourE',S_.tourE,[-14,-14,-640],euler(.5),1,0);if(o.ter!==0)PR('terrasse',S_.terrasse,[0,0,0],euler(0),1,1)};
// him at the table. o.main 1: a hand on the cup
export const ZIT=(t,o={},fc,pins=[],x)=>{const a=ASSIS('zi',t,SZ,YZ,{...o},fc||ZF,pins,x);if(o.noeud!==0)NOEUD(a);return a};
export const ZOE=(t,p,yaw,o={},fc,pins,x)=>o.assis?ASSIS('nina',t,p,yaw,o,fc||{lid:.10,m:.11,bend:.025},pins,x):DEB('nina',t,p,yaw,o,fc||{lid:.10,m:.11,bend:.025},pins,x);
export const PZ=[3.18,0,1.52],YZO=-2.15;// where Zoé stands, near his table
export const CRI_={lid:-.10,in:.10,up:.06,m:.13,open:.07};
// people who run: [who, x, z, yaw, speed]
export const FUITE=(t,L_,o={})=>L_.forEach(([n,x,z,yaw,v,ph=0],i)=>{const d=v*t+ph,p=[x+Math.sin(yaw)*v*t,0,z+Math.cos(yaw)*v*t],e=/nina|^e\d/.test(n)?.8:1;const y=o.puits?-Math.max(0,o.puits-p[2])*.62:0;if(y<-1.9)return;PP(n,K.RN(n,'sprint',d,{p:add(p,[0,y,0]),yaw,lean:.06,head:[.25*Math.sin(t*3+i),-.05,0]}),o.fc||CRI_,o.bras===0?[]:i%2?[]:TETE_(add(p,[0,y,0]),yaw,1.56*e,{e:.22}))});
// ---------------------------------------------------------------- the big one. c = centre, R; the fire hangs below
export const GROSSE=(t,c,R,o={})=>{const F=o.F||[];PR(o.mk||'geante',S_[o.mk||'geante'],c,o.rot||euler(.5+t*.02,.3+t*.014,.2),R,2);const d=norm(o.d||[0,-1,.35]),x=norm(cross(d,[0,0,1])),y=cross(d,x),n=o.n||150;for(let i=0;i<n;i++){const u=(rn(i)+t*(o.v||.55)*(.6+.6*rn(i,1)))%1,a=rn(i,2)*6.283,q=(o.q0??1.05)+1.5*u,r=q<PI/2?Math.sin(q):1+.18*(q-PI/2),h=q<PI/2?-Math.cos(q):(q-PI/2)*1.1,p=add(c,add(mul(d,-h*R*1.03),add(mul(x,Math.cos(a)*r*R*1.05),mul(y,Math.sin(a)*r*R*1.05))));F.push({p,s:R*(.035+.075*rn(i,3))*(.6+.9*u)*(o.fs||1),h:1.12-.62*u-.25*rn(i,4),g:.55,b:rn(i,5),r:i+t*2,pres:0})}return F};
// ---------------------------------------------------------------- the top of the Tower: he stands on the platform; TOP0 is the floor at his place
export const TOP0=[1.32,12.92,1.32],SOMMET=(o={})=>{K.set('paris');PR('tourZ',S_.tourZ,[0,0,0],euler(0),1,1)};
// ---------------------------------------------------------------- the big stone in his hand, the one with a story
export const PSTONE=(p,R=euler(.4,.6),s=.085,n='pg',laine=0)=>{PR(n,S_.rocheF,p,R,s,2);if(laine)PR(n+'t',S_.tour_l,p,R,s,2)};
// the wool shawl and the wheel for the morning on the hill
export const RP=TT(1.7,.2),MP=TT(-.9,2.3),TBP=TT(-2.9,.3);
export const HAUT=(t,o={})=>{K.ILE({feu:0});const F=K.ROUE(t,RP,{jets:0,ang:o.ang??1.3,...(o.r||{})});if(o.tab!==0)PR('tableauM',S_.tableauM,o.tab||TBP,euler(o.tabY??.42),1,1);if(o.lun!==0){PR('lunetteA',S_.lunetteA,TT(-3.9,2.9),euler(.9),1,1);PR('lunetteB',S_.lunetteB,TT(-3.0,4.6),euler(.35),1,1)}if(o.four!==0)PR('four',S_.four,TT(4.4,-1.6),euler(-.7),1,1);if(o.tas!==0)INS('cailloux',S_.cailloux,M.TASR.map(q=>({...q,p:add(q.p,TT(5.4,1.6))})),1);if(o.mais)PR('maisonM',S_.maisonM,TT(-5.4,-3.4),euler(.75),1,1);return F};
// ---------------------------------------------------------------- the cabin; by candle light; somebody in the bed; somebody who knits standing
export const CAB=(o={})=>{K.set('dedans');PR('oreiller',S_.oreiller,[-.80,.575,-.90],euler(0),1,1);if(o.co!==0)PR('couette',S_.couette,[.30,.655,-.90],euler(0),[1.02,1.25,1.02],1)};
export const NUITL=(t,k=1)=>{CAB();LAMPE([-1.62,1.02,-1.0],k*(2.7+.08*Math.sin(t*19)));LAMPE([-1.2,1.35,-.2],1.9*k);LUM('bou',[-1.62,.80,-1.15],.30,'#ffc070',.8);FEU([0,1,2].map(i=>({p:[-1.62+.004*Math.sin(t*20+i),.745+i*.018,-1.15],s:.016-.004*i,h:1.05-.2*i,g:.7,b:0,r:i,pres:0})))};
export const LIT=(n,fc,h,pins=[],x)=>PP(n,{p:[-.02,0,-.90],yaw:PI/2,rx:-PI/2,y:-.235,hk:.985,lL:[.10,0,0,.02],lR:[-.10,0,0,.02],head:h||[-.95,.05,0],tt:1},fc,[['R',hand('R',[.02,.70,-.62],[1,0,0],[0,-1,0],[.3,.3,.3,.3,.3],[.2,-.8,.6]),1],['L',hand('L',[-.10,.72,-1.0],[1,0,.3],[0,-1,0],[.3,.3,.3,.3,.3],[.2,-.8,-.6]),1],...pins],x);
export const TRIC=(t,p,yaw)=>{const f=dirY(yaw),l=lef(yaw),k=Math.sin(t*9),c=add(p,add(mul(f,.31),[0,1.02,0]));for(const s of[-1,1]){const g=add(c,add(mul(l,s*.085),[0,.012*k*s,0])),d=norm(add(add(mul(l,-s*.62),mul(f,.35)),[0,.50+.10*k*s,0])),x=norm(K.cross(d,f)),z=K.cross(x,d);PR('aig'+s,S_.aiguille,add(g,mul(d,.07)),[x,d,z],1,2)}PR('tricot',S_.tricot,add(c,[0,.03,0]),euler(yaw,-.15),1.05,2);return{c,pins:['L','R'].map(s=>{const m=s==='L'?1:-1;return[s,hand(s,add(add(c,mul(l,m*.085)),add(mul(l,m*.03),add(mul(f,-.05),[0,.012*k*m,0]))),norm(add(mul(f,.9),mul(l,-m*.45))),norm(add(mul(l,-m*.6),[0,-.6,0])),[.75,.95,1.1,1.15,.55],add(mul(l,m*.9),[0,-.7,0])),1]})}};
