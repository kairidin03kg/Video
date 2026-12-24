// Everything a chapter of the dinosaur film needs in one place: people, beasts, cameras, weather.
import * as Core from '../maman.js'; import * as L from '../maman/lib.js'; import {rex,posed,gait,REX} from './rex.js'; import * as Bs from './beasts.js';
const{w,W,A,M,prop,put,MOOD,moodMix,FACE}=Core,{add,sub,mul,norm,cross,mix,mixv,clamp,ss,euler}=L,{mm,mv,axis,len}=M;
export const PI=Math.PI,H2=PI/2,FR=1/24;export{L,rex,posed,gait,REX,Bs};
export const P=(n,o,fc,x)=>{const a=put(n,o,fc);if(x)Core.face(a,fc,x);return a};
export const PR=(n,mk,p,R,s=1,mov=1)=>{const g=prop(n,mk,mov);W.mat4(g,p,R||M.I3,Array.isArray(s)?s:[s,s,s]);return g};
// ---- beasts: one function each; the pose is described in rex.js and beasts.js
const bst=(n,mk,ps)=>{const get=()=>prop(n,()=>{const a=mk();a.g.A=a;return a.g}).A,f=q=>{const a=get();ps(a,q);return a};f.a=get;return f},tyr=(n,v)=>bst(n,()=>rex(v),posed);
export const MA=tyr('mere',REX.mum),BO=tyr('borgne',REX.borgne),CR=tyr('croc',REX.croc),MI=tyr('miette',REX.miette),CR2=tyr('croc2',{...REX.croc,s:.92,head:1.04}),MI2=tyr('miette2',{...REX.miette,s:.70,head:1.12,snout:.92,eye:1.35,cell:1.05}),CR0=tyr('croc0',{...REX.croc,s:.20,head:1.6,leg:.85,eye:1.6,snout:.80,pupil:.85,cell:1.6}),MI0=tyr('miette0',{...REX.miette,s:.155,head:1.7,eye:1.8,snout:.76,cell:1.8});
export const RA=[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>bst('rap'+i,()=>Bs.raptor(i?{col:['#cf7a45','#c9853f','#b9693f','#d08a55','#bf7a50','#c4703a'][i%6],seed:i+3}:{}),posed));
export const TR=bst('trike',()=>Bs.trike(),Bs.posedQ),TR2=bst('trike2',()=>Bs.trike({col:'#a9744c'}),Bs.posedQ),AN=bst('anky',()=>Bs.anky(),Bs.posedQ),QU=bst('quetz',()=>Bs.quetz(),Bs.posedF);
// a point of the drawing of a head (metres of the mother), on the head as it is now
export const hd=(f,b,x,y,z)=>{const a=f.a(),k=(a.v.head||1)*1.24,o=[0,4.72,3.10];return mul(a.sk.at(b,add(o,mul(sub([x,y,z],o),k))),a.S)};
export const NOSE=f=>hd(f,'head',0,4.88,4.92),JAW=f=>hd(f,'jaw',0,4.55,4.72),SKULL=f=>hd(f,'head',0,5.24,3.42),EYE=(f,s='L')=>hd(f,'head',s==='L'?.335:-.335,5.02,3.80);
// thrown or lying: the legs go with the body. roll>0 falls towards the animal's right hand (-x when it faces +z)
export const thrown=(f,q)=>{const A_=f.a(),o=A_.sk.o,S=A_.S,R=mm(axis([0,1,0],q.yaw||0),mm(axis([1,0,0],q.pitch||0),axis([0,0,1],q.roll||0))),c=[(q.p||[0,0])[0],(o.pelvis[1]+(q.y||0))*S+(q.h||0),(q.p||[0,0])[1]],k=q.kick||0,legs={};for(const s of['L','R']){const d=q.legsAt?.[s]||[0,0,0],m=s==='L'?1:-1,v=[o['toe'+s][0]+d[0],o['toe'+s][1]-o.pelvis[1]+.35+d[1]+.25*Math.sin(k*9+m)*(k?1:0),d[2]+.35*m*Math.sin(k*7)*(k?1:0)];const W_=add(c,mv(R,mul(v,S)));W_[1]=Math.max(W_[1],.2*S);legs[s]={world:W_,lift:.3}}return f({...q,legs})};
// ---- cameras. way: a list of [second, place, looked at, lens, roll, easing]; places may be functions of the time in the shot
export const way=(...N)=>(u,l)=>{let i=0;while(i<N.length-2&&l>=N[i+1][0])i++;const v=q=>typeof q==='function'?q(l):q,a=N[i],b=N[i+1],k=(b[5]||Core.E)(clamp((l-a[0])/(b[0]-a[0])));return[mixv(v(a[1]),v(b[1]),k),mixv(v(a[2]),v(b[2]),k),mix(a[3],b[3],k),mix(a[4]||0,b[4]||0,k)]};
export const fast=u=>1-Math.pow(1-clamp(u),4),fall=u=>u*u,lin=u=>u;
// smooth path through points: P = [[t,[x,y,z]],...]
export const path=(P_,t)=>{const n=P_.length;if(t<=P_[0][0])return P_[0][1];if(t>=P_[n-1][0])return P_[n-1][1];let i=0;while(t>P_[i+1][0])i++;const a=P_[Math.max(0,i-1)],b=P_[i],c=P_[i+1],d=P_[Math.min(n-1,i+2)],h=c[0]-b[0],u=(t-b[0])/h,u2=u*u,u3=u2*u;const z=Array.isArray(b[1])?b[1].length:0,f=(a1,b1,c1,d1)=>{const m0=(c1-a1)/Math.max(.001,c[0]-a[0])*h,m1=(d1-b1)/Math.max(.001,d[0]-b[0])*h;return(2*u3-3*u2+1)*b1+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c1+(u3-u2)*m1};return z?b[1].map((_,j)=>f(a[1][j],b[1][j],c[1][j],d[1][j])):f(a[1],b[1],c[1],d[1])};
// film time -> time of the action, straight between the given pairs: slow motion and sudden speed
export const warp=(...N)=>t=>{if(t<=N[0][0])return N[0][1]+(t-N[0][0]);for(let i=1;i<N.length;i++)if(t<=N[i][0])return mix(N[i-1][1],N[i][1],(t-N[i-1][0])/(N[i][0]-N[i-1][0]));const a=N[N.length-1];return a[1]+(t-a[0])};
// ---- weather. bolt: seconds of the flashes; returns the mood of this moment
export const bolt=(base,t,B,k=1)=>{let a=0;for(const b of B){const d=t-b;if(d>=0&&d<.30)a=Math.max(a,d<.045?1:d<.09?.25:d<.135?.8:.8*(1-(d-.135)/.165))}if(!a)return base;const m=typeof base==='string'?MOOD[base]:base,f=m.fogRGB||Core.hex(m.fog);return{...m,env:mixv(m.env,[1.25,1.32,1.5],a*.75*k),fogRGB:mixv(f,[.72,.80,.98],a*.7*k),tint:mixv(m.tint,[.30,.32,.55],a*.6)}};
// flat light in the sky, always turned to the lens (c = where the lens will be)
export const sky=(n,mk,p,s,c,roll=0)=>{const g=prop(n,mk,0),z=norm(sub(c,p)),x=norm(cross([0,1,.001],z)),y=cross(z,x),k=Math.cos(roll),q=Math.sin(roll);W.mat4(g,p,[add(mul(x,k),mul(y,q)),add(mul(y,k),mul(x,-q)),z],[s,s,s]);return g};
// a run along +z turned by yaw; keeps the feet off the ground when both are up
export const RUN=(ph,o)=>A.run(ph,{...o,p:add(o.p,[0,.03*Math.max(0,Math.cos(12.566*(ph-.42))),0])});

// bring a point of the beast to a place: moves the hips (y down to -2.4 m) and the neck until it is there
export const reach=(f,q,tgt,pt=NOSE)=>{const k=Core.FLAGS.skip,o={neck:.4,y:0,...q};Core.FLAGS.skip=1;let p=[...(q.p||[0,0])];for(let i=0;i<7;i++){f({...o,p});const n=pt(f),d=sub(tgt,n),S=f.a().S;p=[p[0]+d[0],p[1]+d[2]];const y=clamp(o.y+d[1]/S*.8,q.ymin??-2.2,q.ymax??.10);const left=d[1]/S-(y-o.y);o.y=y;o.neck=clamp(o.neck-left*.33,-1.0,1.55)}Core.FLAGS.skip=k;return f({...o,p})};
// held by the scruff: arms and legs hang; sw = swing
export const HANG=(sw=0,c=0)=>({hk:mix(.98,.80,c),lean:.10+.12*c,lL:[.10+.35*c+.12*sw,.02+.28*c,.35,.02],lR:[.02+.30*c-.10*sw,.02+.22*c,.40,.02],aL:{w:[.30,-.86,.16+.1*sw],f:[.2,-1,.2],a:[-.2,.1,1],curl:[.5,.55,.6,.6,.4]},aR:{w:[.30,-.86,.12-.1*sw],f:[.2,-1,.2],a:[-.2,.1,1],curl:[.5,.55,.6,.6,.4]},head:[0,.12,0]});

// ---- people of this film
const SC=n=>Core.CAST[n].S;
// somebody in the air, turned about the middle of the body: c = middle, R = turn
export const float=(n,c,R,o,fc,x)=>P(n,{...o,p:sub(c,mv(R,[0,.88*SC(n),0])),R0:R,yaw:0},fc,x);
export const spin=(a,b,c)=>euler(a,b,c);
export const TUMBLE=t=>({hk:.80,lL:[.30+.2*Math.sin(t*7),.25,.2],lR:[.05-.2*Math.sin(t*7),.15,.5],aL:{w:[.55,.15+.2*Math.sin(t*9),.15],f:[.9,.3,.2],a:[-.2,.3,-.9],pole:[.4,-.6,-.6]},aR:{w:[.55,.2-.2*Math.sin(t*9+1),.15],f:[.9,.3,.2],a:[-.2,.3,-.9],pole:[.4,-.6,-.6]},head:[.1*Math.sin(t*5),-.06,.1*Math.sin(t*6)]});
export const SITF={...L.SIT,hk:.24,lL:[.60,.12,-.3,.05],lR:[.66,0,-.2,.05],lean:-.02,aL:{w:[.26,-.72,.20],f:[.2,-.6,.8],a:[-.3,.2,.9],pole:[.6,.1,-1]},aR:{w:[.26,-.72,.20],f:[.2,-.6,.8],a:[-.3,.2,.9],pole:[.6,.1,-1]}};
export const BEB=(t,p,yaw,o={},fc='calm',x)=>P('bebe',{...SITF,p,yaw,...o},fc,x);
// ---- the door through time. s = radius in metres, k = how far it is open
export const DOOR=(t,p,s,k=1,R,sp=1)=>{if(k<=.01)return;const G=PR('portail',Core.S_.portail,p,R,s*k*(1+.012*Math.sin(t*31)),0);Core.S_.whirl(G,t*sp);return G};
// light that dims: a big shadow over everything
export const dim=(m,k)=>{if(typeof m==='string')m=MOOD[m];return{...m,env:mul(m.env,1-.42*k),fogRGB:mul(m.fogRGB||Core.hex(m.fog),1-.30*k)}};
// ---- the tunnel of time round the lens, running past at v metres a second
export const TUN=(x,z=0,roll=0)=>{const k=((x%12.5)+12.5)%12.5;const g=PR('tunnel',Core.S_.tunnel,[0,0,z-k],axis([0,0,1],roll),1,0);return g};

// ---- the nest and what lies in it
export const E1=[-1.30,.50,.42],E2=[-.42,.50,-1.05],SHELL=[1.15,.12,-.30],MID=[-.72,.10,-.22];
export const nest=(shell=1)=>{PR('nid',Core.S_.nid,[0,0,0],null,1,0);if(shell)PR('coq',Core.S_.coquilleD,SHELL,euler(.7,.10,.12),1.15)};
// a point on a four-legged beast or on the flyer
export const qp=(f,b,x,y,z)=>mul(f.a().sk.at(b,[x,y,z]),f.a().S);
export const BEAK=f=>qp(f,'head',0,1.92,3.72),CLUB=f=>qp(f,'tail4',0,.96,-4.05);
export const reachQ=(f,q,tgt,pt=BEAK)=>{const k=Core.FLAGS.skip,o={neck:.5,...q};Core.FLAGS.skip=1;let p=[...(q.p||[0,0])];for(let i=0;i<6;i++){f({...o,p});const d=sub(tgt,pt(f));p=[p[0]+d[0],p[1]+d[2]];const y0=o.y||0;o.y=clamp(y0+d[1]*.5,q.ymin??-.55,.05);o.neck=clamp(o.neck-(d[1]-(o.y-y0))*.38,-.6,1.5)}Core.FLAGS.skip=k;return f({...o,p})};
// somebody pushing with both hands against the point c (the hands w to each side); k = how hard, d = way he looks
export const PUSH=(n,t,c,yaw,k,o={},fc='strain',x)=>{const S=SC(n),d=[Math.sin(yaw),0,Math.cos(yaw)],r=[d[2],0,-d[0]],wd=.13*S,h=q=>add(add(c,mul(r,q*wd)),mul(d,-.03*S)),st=o.step||0,p=add([c[0],0,c[2]],mul(d,-(.72+.13*k)*S));return P(n,{p,yaw,hk:mix(.95,.72,k),lean:mix(.05,.52,k),lL:[mix(.1,.16,k)+.08*Math.sin(t*(o.v||19))*k*st,.05*k*st*Math.max(0,Math.sin(t*(o.v||19))),0],lR:[mix(-.1,-.60,k)-.10*Math.sin(t*(o.v||19))*k*st,.05*k*st*Math.max(0,-Math.sin(t*(o.v||19))),.35*k],aL:L.hand('L',h(1),add([0,1,0],mul(d,.25)),d,[.12,.1,.1,.12,.1]),aR:L.hand('R',h(-1),add([0,1,0],mul(d,.25)),d,[.12,.1,.1,.12,.1]),head:[o.turn||0,mix(0,.10,k)+(o.nod||0),.04*Math.sin(t*29)*k*(o.shake??1)]},fc,x)};
// running raptor; f = -1..1 how it snaps
export const RUNR=(i,t,p,yaw=0,o={})=>{const g=gait((o.rate||2.5)*t+i*.37,3.1,.95,1);return RA[i]({...g,p,yaw,neck:.55,pitch:.10,head:-.02,jaw:.18+.18*Math.sin(t*17+i*2),lid:.05,brow:.55,arms:.5+.2*Math.sin(t*13+i),wag:.35,...o,y:g.y+(o.y||0)})};
export const RIDE={hk:.44,hz:-.02,lean:.16,lL:[.02,.06,.5,.20],lR:[.02,.06,.5,.20]};
