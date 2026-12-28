// What all the shots share: Rex (he moves like a dog that weighs seven tonnes), the lead, the cup, the ball, the cars.
import * as K from '../camion/k.js'; import * as Core from '../maman.js'; import * as L from './lieux.js'; import {rex,posed,gait} from '../dino/rex.js'; import {REXV,troupe} from './gens.js'; import {traces as traits} from '../gateau/lieux.js';
export * from '../camion/k.js'; export{L,gait};
const{PR,INS,S_,add,sub,mul,norm,mix,mixv,clamp,ss,euler,mv,mm,axis,w,W,rn,PI,hand,PP,CAST,FLAGS}=K,H2=PI/2;
Object.assign(S_,L);troupe(CAST);S_.marques=S_.traces;S_.traces=traits;K.U.uMouil.value=0;Core.MOOD.rue={...Core.MOOD.rue,dust:[.92,.89,.85]};Core.MOOD.place=L.PLACE;
const get=()=>Core.prop('rex',()=>{const a=rex(REXV);a.g.A=a;return a.g},1).A;
let RA=null;export const rexA=()=>RA;
// a thing drawn in the rest pose of the beast, carried by one of its bones
const PORTE=(n,mk,b,A)=>{const B=A.sk.B[b],S=A.S;PR(n,mk,mul(A.sk.at(b,[0,0,0]),S),B.R,S,1)};
export const os=(b,p)=>mul(RA.sk.at(b,p),RA.S);
const HK=1.24,hh=(x,y,z)=>[x*HK,4.72+(y-4.72)*HK,3.10+(z-3.10)*HK];
export const tete=(x,y,z,b='head')=>os(b,hh(x,y,z));
export const GUEULE=(u=.5)=>mixv(tete(0,4.62,4.75),tete(0,4.58,4.72,'jaw'),u);
// Rex. everything of posed() + lg (tongue 0/1), co (collar), med (swing of the tag)
export const REX=(q={})=>{const A=get();RA=A;posed(A,q);if(q.co!==0){PORTE('collier',S_.collier,'neck2',A);const B=A.sk.B.neck2,c=L.COL,a=c.a,dn=[0,-Math.sin(a),Math.cos(a)],p=os('neck2',add(c.c,mul(dn,c.r+.11))),y=q.yaw||0;PR('medaille',S_.medaille,p,mm(euler(y),axis([1,0,0],q.med||0)),1,1)}if(q.lg)PORTE('langue',S_.langue,'jaw',A);return A};
// where the lead is fixed: k = 0 on the nape, 1 at the left side of the neck, -1 at the right
export const ANNEAU=(k=0)=>{const c=L.COL,up=[0,Math.sin(c.a),-Math.cos(c.a)],a=PI/2-k*1.0;return os('neck2',add(c.c,add(mul(up,(c.r+.20)*Math.sin(a)),[(c.r+.12)*Math.cos(a),0,0])))};
// his run and his walk: d = metres done; feet stay where they are on the ground
export const COURSE=(d,o={})=>{const len=o.len||3.3,g=gait(d/(len/.36),len,o.h||.95,1);return{...g,neck:.62,pitch:.06,head:.0,arms:.35+.15*Math.sin(d*1.3),wag:.12,tailUp:-.18,jaw:.42+.10*Math.sin(d*.7),lid:.10,lg:1,med:.5*Math.sin(d*1.34+.6),...o,y:g.y+(o.y||0),roll:g.roll*1.2+(o.roll||0)}};
export const MARCHE=(d,o={})=>{const len=o.len||2.4,g=gait(d/(len/.60),len,o.h||.62,0);return{...g,neck:.35,wag:.10,jaw:.10,lid:.14,med:.2*Math.sin(d*2),...o,y:g.y+(o.y||0)}};
export const VITC=(len=3.3)=>len/.36;
// standing, alive: breath, weight, tail
export const DEBOUT=(t,o={})=>({neck:.40,y:-.10+.03*Math.sin(t*2.2),chest:.012*Math.sin(t*2.2),wag:.10,ph:t*2.2,lid:.12+(Math.abs((t%2.7)-1.6)<.07?.9:0),jaw:.10+.05*Math.sin(t*2.2),arms:.10+.08*Math.sin(t*1.7),tailUp:.05,...o});
// the lead from a to b: k = how much it hangs (0 tight), v = a wave that runs in it
export const LAISSE=(a,b,k=0,o={})=>{const n=o.n||30,l=Math.hypot(...sub(b,a)),q=u=>{const p=mixv(a,b,u),s=4*u*(1-u);return add(p,[(o.vx||0)*s,-k*l*s+(o.v||0)*Math.sin(u*PI*3-(o.ph||0))*s,(o.vz||0)*s])},Ls=[];for(let i=0;i<n;i++){const x=q(i/n),y=q((i+1)/n),d=sub(y,x);x[1]=Math.max(x[1],.03);y[1]=Math.max(y[1],.03);Ls.push({p:mixv(x,y,.5),d,s:[1,1,Math.hypot(...d)]})}INS('laisse',S_.laisse,Ls,1)};
export const BALLE=(p,R=euler(.4,.6),s=1)=>PR('ballon',S_.ballon,p,R,s,2);
export const TASSE=(p,R=[[1,0,0],[0,1,0],[0,0,1]],s=1)=>PR('gobelet',S_.gobelet,p,R,s,2);
// the cup in his left hand in front of the breast. y = turn of the body, p = the ground under him
export const MAINT=(c,yaw,s='L')=>{const f=K.dirY(yaw),l=K.lef(yaw),m=s==='L'?1:-1;return[s,hand(s,add(c,add(mul(l,m*.052),add([0,-.01,0],mul(f,-.045)))),add(mul(f,.95),mul(l,-m*.35)),mul(l,-m),[.62,.66,.72,.78,.50],add(mul(l,m*.8),[0,-1,0])),1]};
// a car: k = how far it is folded
export const AUTO=(n,p,yaw=0,k=0,o={})=>{const g=PR('v_'+n+(o.i||0),S_[n],add(p,[0,o.y||0,0]),mm(euler(yaw),euler(0,o.px||0,o.rz||0)),1,1);for(const[q,s]of[[g.a,1],[g.b,-1]]){q.matrixAutoUpdate=true;q.rotation.set(-s*k*.62,0,0);q.position.set(0,-k*.13,-s*k*.12)}return g};
// something that falls and bounces: heights at the time t after the let-go at h0 (g, how much comes back)
export const REBOND=(t,h0,r=.115,c=.58,g=9.8,v0=0)=>{let y=h0,v=v0,T=t;for(let i=0;i<9;i++){const d=(v+Math.sqrt(v*v+2*g*Math.max(0,y-r)))/g;if(T<=d)return y+v*T-.5*g*T*T;T-=d;v=c*(g*d-v);y=r;if(v<.25)return r}return r};
export const GOUT=(n,L_)=>INS(n,S_[n],L_,1);
// the street with its parked cars. o.a = which cars stand there
const PARC=[['autoB',4.35,-62],['autoC',4.35,-54.5],['autoR',4.35,-43],['autoV',4.35,-31],['autoG',4.35,-24.5],['autoC',-2.35,-50],['autoV',-2.35,-37]];
export const RUEC=(o={})=>{K.set('rue');K.U.uT.value=o.uT??4.2;if(o.parc!==0)PARC.forEach(([n,x,z],i)=>{if(o.sans?.includes(i))return;AUTO(n,[x,0,z],x>0?PI:0,0,{i:'p'+i})});if(o.bus)PR('bus',S_.bus,o.bus,euler(PI),1,0)};
export const REGARDE=(n,t,p,yaw,c,o={},fc)=>PP(n,K.CLIP(o.clip||'regarde',t,{p,yaw,ici:1,tete:.5,...o,head:c?K.VERS(p,yaw,c,o.hy||1.6):(o.head||[0,0,0])}),fc);

// the times when a foot comes down: d0 metres at t0, v metres a second
export const APPUIS=(t0,t1,d0,v,len=3.3,k=.45)=>{const p=VITC(len)/2,o=[];for(let i=Math.ceil(d0/p);;i++){const t=t0+(i*p-d0)/v;if(t>t1)break;o.push([t,k])}return o};
// ---------------------------------------------------------------- him with his cup. c = where the cup is; sip = how far it is at the mouth
export const CUP=(p,yaw,o={})=>{const f=K.dirY(yaw),l=K.lef(yaw),b=add(add(p,[0,o.h??1.14,0]),add(mul(f,o.f??.34),mul(l,o.l??.20))),m=add(add(p,[0,o.mh??1.525,0]),add(mul(f,o.mf??.275),mul(l,o.ml??.015)));return mixv(b,m,o.sip||0)};
export const ZT=(t,p,yaw,o={},fc,pins=[],x)=>{const{sip=0,cup={},clip='regarde',t0=2,...q}=o,c=CUP(p,yaw,{sip,...cup}),a=PP('zi',K.CLIP(clip,t0+t,{p,yaw,ici:1,tete:.35,...q}),fc||K.ZF,[MAINT(c,yaw),...pins],x);TASSE(c,mm(euler(yaw),euler(0,-.55*sip+(cup.px||0),cup.rz||0)));return a};
// one arm that points at something with the finger, or says no
export const DOIGT=[.04,1.35,1.45,1.45,.95];
export const COUPS=(t,L_)=>L_.reduce((s,[a,k,w=7])=>t<a?s:s+k*Math.exp(-(t-a)*w)*Math.cos((t-a)*26),0);
// two hands round a ball at c
export const DEUX=(c,yaw,r=.115,k=1)=>{const f=K.dirY(yaw),l=K.lef(yaw);return[['L',hand('L',add(c,mul(l,r+.005)),add(f,[0,.25,0]),mul(l,-1),[.45,.45,.5,.55,.35],add(mul(l,.8),[0,-.8,0])),k],['R',hand('R',add(c,mul(l,-r-.005)),add(f,[0,.25,0]),l,[.45,.45,.5,.55,.35],add(mul(l,-.8),[0,-.8,0])),k]]};
// the truck that comes down the other side of the street (its front looks at -z). z = where its front is
export const CAMR=(z,o={})=>{const x=o.x??3.0,yw=PI+(o.yaw||0),R=mm(euler(yw),euler(0,o.pitch||0,o.rz||0)),p=[x,o.y||0,z],at=v=>add(p,mv(R,v)),g=PR('camion',S_.camion,p,R,1,0);for(const r of g.roues){r.matrixAutoUpdate=true;r.rotation.set(o.roule||0,o.vire||0,0,'YXZ')}g.vol.rotation.z=o.volant||0;
  if(o.phares!==0)for(const s of[-1,1])K.LUM('ph'+s,at([s*.93,.70,.04]),.62*(o.phares||1),'#ffe9b0',.34);
  if(o.chauf!==0){const v=S_.CAB?.v||[.56,1.93,-.60],W0=euler(0,-.75,0),q=a=>at(add(v,mv(W0,[Math.sin(a)*.225,Math.cos(a)*.225,0]))),A0=o.va??.75,d=u=>mv(R,u);PP('chauf',{p:at([v[0],1.05,-1.10]),yaw:yw,raide:1,hk:.86,lean:.30,roll:.05,twist:0,head:[0,.10,0],lL:[.38,.10,.45,0],lR:[.40,.10,.45,-.02],kL:[.2,.3,1],...(o.chaufP||{})},o.fc||K.CRI,[['L',hand('L',q(A0+PI*.5),d([-.25,.75,.5]),d([0,.2,-1]),[1.25,1.3,1.3,1.3,.8],d([.9,-.6,-.4])),1],['R',hand('R',q(A0-PI*.42),d([.25,.75,.5]),d([0,.2,-1]),[1.25,1.3,1.3,1.3,.8],d([-.9,-.6,-.4])),1]])}
  return{g,at,R}};
// the postman on his scooter, where they put him
export const FACTEUR=(t,o={})=>{const p=o.p,yaw=o.yaw||0,R=euler(yaw),q=v=>add(p,mv(R,v)),l=K.lef(yaw),f=K.dirY(yaw),h=(s,x)=>hand(s,q([x,1.12,.36]),add(f,mul(l,s==='L'?-.3:.3)),[0,-1,.1],[1.1,1.1,1.1,1.1,.7],add(mul(l,s==='L'?.8:-.8),[0,-.5,0]));PR('scooter',S_.scooter,p,R,1,1);PP('fac',{p:q([0,.36,-.20]),yaw,hk:.62,lean:.12,twist:0,lL:[.40,0,0,.05],lR:[.40,0,0,.05],head:[o.tourne??-.5,-.05,.0]},{lid:-.12,in:.10,up:.07,m:.12,open:.03+(o.saut?.06:0),...(o.fc||{})},[['L',h('L',.27),1],['R',h('R',-.27),1]])};

Core.MOOD.loin={...Core.MOOD.rueB,fogK:.0012,fog:'#c8d6e0',dust:Core.MOOD.rue.dust};
Core.MOOD.abri={...Core.MOOD.rueD,tint:[.72,.71,.80],env:[1.20,1.15,1.11],dust:Core.MOOD.rue.dust};// under the belly: light comes back from the road
