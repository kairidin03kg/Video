// What the shots of "Le gâteau" share: exact contacts, the cake that always stays level, guns, sparks, bullets.
import * as C from '../jumeau/kit.js'; import * as Core from '../maman.js'; import {MECHE} from './lieux.js'; import * as MV from './mouv.js';
export * from '../jumeau/kit.js';
const{put,PR,prop,face,add,sub,mul,norm,cross,mix,mixv,clamp,ss,euler,mv,mm,axis,hand,w,W,LUM,lampe,S_,U,THREE,PI,K,E,fx,G,crack,now,shot}=C,CAST=Core.CAST;
export{MECHE};export const A={...C.A,run:MV.run,walk:MV.walk},B=A.blend,br=t=>MV.debout(t);
export const FP=30,SI=(name,to,set,mood,o)=>shot(name,to,{set,mood,dof:.45,...o}),fr=x=>Math.round(x*FP)/FP;
export const dirY=y=>[Math.sin(y),0,Math.cos(y)],lef=y=>[Math.cos(y),0,-Math.sin(y)];
// whole body turned about the hips: rx forward, rz to the side, y = height above the floor, everything in metres
export const RT=(n,o)=>{if(!(o.rx||o.rz||o.y||o.ry))return o;const a=CAST[n],S=a.S,k=A.KIND[act_(n)],hj=(k.ah+k.L*(o.hk??.985)+.04*k.s)*S,R0=mm(euler(o.yaw||0),euler(o.ry||0,o.rx||0,o.rz||0)),q={...o,R0,yaw:0,p:add(add(o.p||[0,0,0],[0,o.y||0,0]),sub([0,hj,0],mv(R0,[0,hj,0])))};delete q.rx;delete q.rz;delete q.y;delete q.ry;return q};
const act_=n=>CAST[n].k?CAST[n].k:n==='zi'?'z':n==='fille'?'e':'p';
// legs of somebody in metres; phase of a gait after d metres
export const JAMBE=n=>A.KIND[act_(n)].L*CAST[n].S,PH=(n,g,d)=>d/MV.foulee(g,JAMBE(n));
// a pose, then hands that must be in an exact place: pins = [side, result of hand(), how far 0..1]
export const PP=(n,o,fc,pins=[],x)=>{const a=put(n,RT(n,o)),S=a.S,pd=Core.FLAGS.pied?.(n);if(pins.length||pd){const r=A.body(a,a.kind||'h',a.pose);if(pd)for(const s in pd){const G=r.pre['leg'+s];if(G)r.pre['leg'+s]={...G,ankle:add(G.ankle,mul(pd[s],1/S))}}for(const[s,h,k=1]of pins){if(k<=0)continue;const P=r.pre['arm'+s],q=h.world;r.pre['arm'+s]={...P,wrist:mixv(P.wrist,mul(q.wrist,1/S),k),f:norm(mixv(P.f,q.f,k)),a:norm(mixv(P.a,q.a,k)),pole:mixv(P.pole,q.pole,k),curl:P.curl.map((c,i)=>mix(c,h.curl[i],k))}}a.sk.solve(r.pre);a.update();for(const[s,h,k=1]of pins)if(h.gat){const d=sub(mul(a.sk.B['hand'+s].p,S),h.world.wrist);GAP=k>=1&&Math.hypot(...d)<.6?{c:h.gat,d}:null}}if(fc)face(a,fc,x);return a};
// where the arm really ended when it could not reach the plate: the plate goes to the palm, never the other way round
let GAP=null;
const EZ={s:u=>u*u*(3-2*u),in:u=>u*u*u,out:u=>1-Math.pow(1-u,3),lin:u=>u,back:u=>1+2.9*Math.pow(u-1,3)+1.9*Math.pow(u-1,2)};
// a foot that changes its place on the floor is lifted and put down, the one behind first
const PIED=(a,b,u,q)=>{if(!a.lL||!b.lL)return q;for(const s of['lL','lR']){const x=a[s]||[0,0,0],y=b[s]||[0,0,0],d=Math.hypot(y[0]-x[0],(y[3]||0)-(x[3]||0));if(d<.07||x[1]>.08||y[1]>.08)continue;const v=clamp((s==='lL')===(a.lL[0]<=(a.lR||[0])[0])?u*1.5:u*1.5-.5),e=v*v*(3-2*v),h=Math.min(.12,.05+.12*d);q[s]=[mix(x[0],y[0],e),mix(x[1],y[1],e)+h*Math.sin(PI*v),mix(x[2]||0,y[2]||0,e)+.35*Math.sin(PI*v)*(1-v),mix(x[3]||0,y[3]||0,e)]}return q};
export const KEY=(L,t)=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<L[i][0]){const x=L[i-1][1],y=L[i][1],u=(t-L[i-1][0])/(L[i][0]-L[i-1][0]);return PIED(x,y,u,A.blend(x,y,EZ[L[i][2]||'s'](u)))}return L[L.length-1][1]};
const CH={root:['p','yaw','rx','rz','ry','y','hx','hz'],leg:['hk','lL','lR','hroll','tuck'],chest:['lean','twist','roll'],arm:['aL','aR'],head:['head']};
export const ATT={chest:.02,arm:.04},HIT={chest:.03,arm:.06,leg:.07,root:.04};
export const ACT=(L,t,lag={})=>{const o={};for(const c in CH){const P=KEY(L,t-(lag[c]||0));for(const k of CH[c])if(P[k]!==undefined)o[k]=P[k]}return o};
// number through time: [[t,v,ease],...]
export const N=(L,t)=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<L[i][0]){const k=EZ[L[i][2]||'s']((t-L[i-1][0])/(L[i][0]-L[i-1][0])),a=L[i-1][1],b=L[i][1];return Array.isArray(a)?mixv(a,b,k):mix(a,b,k)}return L[L.length-1][1]};
// ---------------------------------------------------------------- the cake. p = the underside of the plate
export const GT=(p,o={})=>{if(GAP&&Math.hypot(...sub(p,GAP.c))<1e-4)p=add(p,GAP.d);const s=o.s||1,R=euler(o.yaw||0,o.px||0,o.rz||0);PR('gateau',S_.gateau,p,R,s,2);const T=U.uT.value,m=add(p,mv(R,[0,MECHE*s,0])),on=o.on??1,k=(o.k??1.25)*s*on;
  if(on>.02){const f=prop('flamme',S_.flamme,0),q=f.mat.uniforms;q.T.value=T;q.mode.value=0;q.lean.value=(o.lean||0)+.06*Math.sin(T*9)+.04*Math.sin(T*23);w.bill.push([f,add(m,[0,.036*k,0]),[.030*k,.043*k*(1+.05*Math.sin(T*17))],0]);LUM('fl',add(m,[0,.03*k,0]),(o.halo??.26)*k/1.25,'#ffb860',o.ha??.55);lampe(7,add(m,[0,.05,.02]),(o.lamp??.55)*on)}
  if(o.fume>0){const f=prop('fumee',S_.flamme,0),q=f.mat.uniforms;q.T.value=T;q.mode.value=1;q.lean.value=o.flean||0;q.k.value=Math.min(1,o.fume);q.k0.value=o.fume0||0;w.bill.push([f,add(m,[0,.17*s,0]),[.080*s,.17*s],0])}return m};
// where the plate is when he carries it: in front of his left side
export const CK=(p,yaw=0,o={})=>add(add(p,[0,o.h??1.10,0]),add(mul(dirY(yaw),(o.f??.37)*.86),mul(lef(yaw),(o.l??.36)*.90)));
export const HL=(c,yaw=0)=>{const d=dirY(yaw),l=lef(yaw);const h=hand('L',add(c,[0,-.014,0]),add(mul(d,.85),mul(l,-.45)),[0,1,0],[.10,.06,.06,.12,.15],add(mul(l,.8),[0,-.9,0]));h.gat=c;return h};
// Ziko with the cake; o = pose, c = plate (null: it is in the air)
export const Z=(o,fc,c,pins=[],x,g)=>{const yaw=o.yaw||0;const a=PP('zi',o,fc,c?[['L',HL(c,yaw)],...pins]:pins,x);if(c&&g!==0)GT(c,{yaw:yaw+.4,...(g||{})});return a};
export const RN=(n,g,d,o={})=>MV.allure(g,PH(n,g,d),o);
// he walks or runs: d = metres done, o.g = which gait
export const MR=(d,o={})=>A.walk(PH('zi',o.g||'pas',d),o),RR_=(d,o={})=>A.run(PH('zi',o.g||'sprint',d),{g:'sprint',...o});
// faces of the ball
export const BO={lid:.46,in:-.012,up:-.045,m:.070,bend:-.012},BOF=(lx,ly,o={})=>({...BO,lx,ly,...o}),COLD={lid:.40,in:-.075,up:-.05,m:.075,bend:-.014},SM={lid:.40,in:.0,up:-.01,m:.085,bend:.030};
// the giant's fist (or any fist) with its knuckles at tip, moving along d
export const POING=(s,tip,d,L,up=[0,1,0])=>{const f=norm(d);let a=norm(sub(up,mul(f,f[0]*up[0]+f[1]*up[1]+f[2]*up[2])));return{world:{wrist:sub(tip,mul(f,L)),f,a,pole:[s==='L'?.6:-.6,.3,0]},curl:G}};
export const LT=.335;// from the wrist to the knuckles of the giant
// ---------------------------------------------------------------- guns
const loc3=(g,R,p)=>add(g,mv(R,p));
export const ARME=(n,i,p,yaw,o={},fc,x)=>{const d=dirY(yaw),l=lef(yaw),S=CAST[n].S,rec=o.rec||0,R=euler(yaw+(o.dy||0),-(o.up||0)-.05*rec,0),g=add(add(p,[0,(o.h??1.40)*S,0]),add(mul(d,(o.f??.46)-.06*rec),mul(l,o.l??-.10)));PR('fu'+i,S_.fusil,g,R,1.12);
  return[PP(n,{p,yaw,hk:.92,lean:.14,twist:-.25,lL:[.26,0,0,.05],lR:[-.24,0,.1,.05],head:[.12,.06,-.10],...(o.pose||{})},fc,[['R',hand('R',loc3(g,R,[-.01,-.10,-.11]),add(mul(d,1),[0,.25,0]),l,[1.0,1.2,1.3,1.3,.7],add(mul(l,-.7),[0,-1,0]))],['L',hand('L',loc3(g,R,[.0,-.045,.36]),add(mul(d,.7),add(mul(l,-.6),[0,.1,0])),[0,1,0],[.7,.8,.8,.9,.6],add(mul(l,.7),[0,-1,0]))]],x),loc3(g,R,[0,.013,.95]),d]};
export const FEU=(n,p,s,r=0,k=1,h=1)=>{const g=prop('feu'+n,S_.eclat,0);w.bill.push([g,p,s*k,r]);if(h>0)LUM('fe'+n,p,s*2.6*k*Math.sqrt(h),'#ffc070',.8*h)};
// shots of a gun: seconds between shots -> time since the last one
export const RAF=(t,t0,t1,per,ph=0)=>{const q=t-t0-ph;if(q<0||t>t1)return 9;return q%per};
// ---------------------------------------------------------------- many small things
const M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),ZZ=new THREE.Vector3(0,0,1),V1=new THREE.Vector3(),V2=new THREE.Vector3(),EU=new THREE.Euler(),D1=new THREE.Vector3();
export const INS=(n,mk,L,mov=2)=>{if(Core.FLAGS.skip)return;const g=prop(n,mk,mov),I=g.a;let i=0;for(const q of L){if(i>=I.count)break;if(q.d)QQ.setFromUnitVectors(ZZ,D1.set(...norm(q.d)));else QQ.setFromEuler(EU.set(...(q.r||[0,0,0])));const s=q.s;V2.set(...(Array.isArray(s)?s:[s,s,s]));M4.compose(V1.set(...q.p),QQ,V2);I.setMatrixAt(i++,M4)}M4.makeScale(0,0,0);for(;i<I.count;i++)I.setMatrixAt(i,M4);I.instanceMatrix.needsUpdate=true};
export const rn=(i,k=1)=>{const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s)};
// sparks: bursts [[time,point,direction,n,speed]]
export const ETIN=(t,L)=>{const o=[];L.forEach(([a,p,d,n=14,v=6,z=1],j)=>{const e=t-a;if(e<0||e>.42)return;for(let i=0;i<n;i++){const q=j*37+i,dd=norm(add(d,[(rn(q,1)-.5)*1.7,(rn(q,2)-.4)*1.7,(rn(q,3)-.5)*1.7])),V=v*(.35+rn(q,4)),x=add(add(p,mul(dd,V*e)),[0,-4*z*e*e,0]),k=1-e/.42;o.push({p:x,d:dd,s:[z*k,z*k,z*(.05+.05*V*k)]})}});INS('traces',S_.traces,o)};
export const PF=(t,p,o={})=>({k:'puff',t,p,n:26,r:1.0,r0:.15,s:.16,h:.35,life:1.1,...o}),PL=(t,p,o={})=>({k:'plate',t,p,n:22,v:2.6,up:3.0,s:.13,life:2.4,...o});
export const CLK=(p,R,h,m,s,k=1)=>{const g=PR('horloge',S_.horloge,p,R,k);const z=a=>axis([0,0,1],-a);W.mat4(g.h,[0,0,0],z((h%12+m/60)/12*2*PI));W.mat4(g.m,[0,0,0],z((m+s/60)/60*2*PI));W.mat4(g.s,[0,0,0],z(s/60*2*PI));return g};
export const XY=(p,yaw,x,y,z)=>add(p,add(mul(lef(yaw),x),add([0,y,0],mul(dirY(yaw),z))));
// ---------------------------------------------------------------- the blade: p = the middle of the grip, d = where the point looks, e = where the edge looks (made square to d)
export const LAME=1.42;export const SAB=(p,d,e,pole=[-.7,-.5,.2],s='R')=>{d=norm(d);const q=norm(sub(e,mul(d,e[0]*d[0]+e[1]*d[1]+e[2]*d[2]))),n=s==='R'?cross(d,q):cross(q,d);PR('sabre',S_.sabre,p,[cross(mul(q,-1),d),mul(q,-1),d],1);return[s,{world:{wrist:sub(sub(p,mul(q,.080)),mul(n,.034)),f:q,a:d,pole},curl:[1.35,1.4,1.45,1.45,.9]}]};
// the white wake of a point that moves fast: f(time) -> place; radii from grip to point
export const SIL=(t,f,o={})=>{const L=[],n=o.n||7,dt=o.dt||1/60;for(const r of o.r||[.62,.80,1])for(let i=0;i<n;i++){const a=f(t-i*dt,r),b=f(t-(i+1)*dt,r),d=sub(a,b),l=Math.hypot(...d);if(l<.02)continue;const k=(1-i/n)*(o.k||1);L.push({p:a,d,s:[k,k,l*1.02]})}return L};
// put somebody so that a point of the head lies exactly at c; the legs bend until the feet are on the floor (o.vol: they hang)
export const TETE=(n,o,c,off=[0,0,0],pins=[],fc,x)=>{const q={tt:1,...o,p:o.p||[0,0,0]};for(let i=0;i<4;i++){const a=PP(n,q,fc,pins,x),d=sub(c,C.at(a,'head',add(a.sk.o.head,off)));q.p=[q.p[0]+d[0],q.p[1]+(o.vol?d[1]:0),q.p[2]+d[2]];if(!o.vol)q.hk=clamp((q.hk??.985)+d[1]/(.82*CAST[n].S),.22,1.0)}return PP(n,q,fc,pins,x)};
export const HALL=()=>{const g=C.set('halle');W.mat4(g,[0,-.004,-48],C.M.I3);return g};
// stars that always look at the lens: [[place, size, turn], ...]
export const ETO=(n,mk,L,o_={})=>{const c=w.cam.position,o=[];for(const[p,s]of L){const d=sub([c.x,c.y,c.z],p);if(Math.hypot(...d)<(o_.min||0))continue;o.push({p:add(p,mul(norm(d),.15*s+(o_.av||0))),d,s:[s,s,s]})}INS(n,mk,o,0)};
// a ring that opens at p for a few frames, e = seconds since the blow
export const ANN=(n,p,e,s=.3)=>{if(e<0||e>.16)return;const g=prop('ann'+n,S_.anneau,0);w.bill.push([g,p,s*(.35+.65*Math.sqrt(e/.16)),0])};
// head angles for a body turned by R0, so that the face looks along F in the world and its top is near U
export const TETEW=(R0,F,U=[0,1,0])=>{F=norm(F);const X=norm(cross(U,F)),Y=cross(F,X),t=v=>R0.map(c=>c[0]*v[0]+c[1]*v[1]+c[2]*v[2]),a=t(X),b=t(Y),c=t(F);return[Math.atan2(c[0],c[2]),Math.asin(clamp(-c[1],-1,1)),Math.atan2(a[1],b[1])]};
