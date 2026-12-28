// What all the shots share: burning rocks, impacts, the iron umbrella, the wool, the cup, the island and the café.
import * as K from '../chien/k.js'; import * as Core from '../maman.js'; import * as M from './lieux.js'; import {troupe} from './gens.js'; import {THREE,hex} from '../engine.js'; import {eclatsR} from '../geant/lieux.js';
export * from '../chien/k.js'; export{M};
const{PR,INS,S_,add,sub,mul,norm,cross,mix,mixv,clamp,ss,euler,mv,mm,axis,w,rn,PI,hand,PP,CAST,FLAGS,LUM,lampe,N,fx,PF,PL,dirY,lef,ZF,CLIP}=K,H2=PI/2;
Object.assign(S_,M,{eclatsR});troupe(CAST);Object.assign(Core.MOOD,M.MOODM);
export const HI=M.HI,sol=(x,z,d=0)=>[x,HI(x,z)+d,z];
// a warm light with a reach of R metres; takes the first free place
export const LAMPE=(p,R)=>{if(FLAGS.skip||R<.05)return;const L=K.U.uLamp.value;for(let i=0;i<8;i++)if(L[i].y<-50){L[i].set(p[0],p[1],p[2],R);return}};
// between two lights
// shots of the half-minute film that are kept to be played again at another time (v.js: RE)
export const BANK={on:0,t:0,S:{},C:[]};
export const Q=(n,to,m,o)=>{if(!BANK.on)return K.Q(n,to,m,o);BANK.S[n]={n,t0:BANK.t,t1:to,m,o};BANK.t=to},cue=(t,n,db,o)=>BANK.on?BANK.C.push([t,n,db,o]):K.cue(t,n,db,o);
const H3=h=>Array.isArray(h)?h:hex(h),CD=['#101842','#2f427f','#6783b8','#1c2857','#384c8c'];
export const CIEL=(a,b,k)=>{a=Core.MOOD[a];b=Core.MOOD[b];const m=Core.moodMix(a===undefined?0:Object.keys(Core.MOOD).find(q=>Core.MOOD[q]===a),Object.keys(Core.MOOD).find(q=>Core.MOOD[q]===b),k),v=(q,d)=>mixv(q(a)??d,q(b)??d,k);const L=K.U.uLamp.value.map(q=>q.clone());Core.mood({...m,sky:7,dp:v(q=>q.dp),rim:v(q=>q.rim),rimD:v(q=>q.rimD),key:v(q=>q.key),dust:v(q=>q.dust),lune:[...(a.lune[3]>0?a:b).lune.slice(0,3),mix(a.lune[3],b.lune[3],k)],cielK:v(q=>q.cielK),ciel:CD.map((c,i)=>mixv(H3((a.ciel||CD)[i]),H3((b.ciel||CD)[i]),k)),merA:mixv(H3(a.merA||'#2f5fa8'),H3(b.merA||'#2f5fa8'),k),merB:mixv(H3(a.merB||'#16306e'),H3(b.merB||'#16306e'),k)});L.forEach((q,i)=>K.U.uLamp.value[i].copy(q))};
// ash and sparks in the air round c
export const CENDRES=(t,c,o={})=>{const n=o.n||70,B=o.box||9,L=[],cp=w.cam.position,wr=(x,l)=>((x%l)+l)%l-l/2;for(let i=0;i<n;i++){const v=.5+.7*rn(i,1),p=[c[0]+wr(rn(i,2)*B+t*(o.vx??.9)*v+.3*Math.sin(t*1.3+i)-c[0],B),c[1]+wr(rn(i,3)*B*.6-t*(o.vy??.55)*v-c[1],B*.6),c[2]+wr(rn(i,4)*B+.25*Math.cos(t*1.1+i)-c[2],B)],d=Math.hypot(p[0]-cp.x,p[1]-cp.y,p[2]-cp.z),s=(.022+.022*rn(i,5))*ss(.7,1.5,d)*(o.s||1),q=rn(i,6)<(o.chaud??.55);L.push({p,s,r:i+t*(1+2*rn(i,7)),h:q?1:.95,g:q?.68:.97,b:q?.22:1.1,pres:0})}FEUX('cendres',S_.cendres,L)};
// things near the lens
export const DEVANT=(n,x,z,s=1,yaw=0,k='herbes')=>PR('dv'+n,S_[k],[x,HI(x,z)-.02,z],euler(yaw),s,1);
// ---------------------------------------------------------------- balls of fire and smoke, all in one list, drawn at the end of the shot
const M4=new THREE.Matrix4(),QQ=new THREE.Quaternion(),VV=new THREE.Vector3(),V2=new THREE.Vector3(),EU=new THREE.Euler();
export const FEUX=(n,mk,L)=>{if(FLAGS.skip)return;const g=Core.prop(n,mk,2),I_=g.a,c=I_.instanceColor,cp=w.cam.position;let i=0;for(const q of L){if(i>=I_.count)break;const d=Math.hypot(q.p[0]-cp.x,q.p[1]-cp.y,q.p[2]-cp.z),k=q.pres===0?1:ss(1.2,3.2,d/Math.max(q.s,.01));if(k<=.02)continue;QQ.setFromEuler(EU.set(q.r||0,(q.r||0)*1.7+(q.b||0),0));M4.compose(VV.set(...q.p),QQ,V2.setScalar(q.s*k));I_.setMatrixAt(i,M4);c.setXYZ(i,q.h||0,q.g??1,q.b||0);i++}M4.makeScale(0,0,0);for(;i<I_.count;i++)I_.setMatrixAt(i,M4);I_.instanceMatrix.needsUpdate=c.needsUpdate=true};
export const FEU=(F,n='')=>FEUX('flammes'+n,S_.flammes,F);
// a burning rock at p that flies along d (unit or not). s = radius in metres; F = the list of fire; o.l = length of the tail in radii
export const MET=(F,n,p,d,s,t,o={})=>{const f=norm(d),x=norm(cross(Math.abs(f[1])>.9?[1,0,0]:[0,1,0],f)),y=cross(f,x),q=t*(o.tour??7)+(o.ph||0);PR('met'+n,S_[o.froid?'rocheF':'rocheC'],p,mm(euler(q*.7,q,.3),euler(.4,o.ph||0)),s,2);if(o.froid)return;const L=o.l||9,m=o.m||26;
  LUM('hm'+n,p,s*3.1,'#ff9a40',(o.lum??.55)*.6);if(o.lampe!==0)LAMPE(add(p,mul(f,-s*.5)),o.lampe||(2.6+s*9));
  for(let i=0;i<m;i++){const u=(i+((t*17+(o.ph||0))%1))/m,k=rn(i,(o.ph||0)+1),a=i*2.4+t*3,r=s*(.95*Math.pow(1-u,.55)*(u<.06?.8:1)),c=add(p,add(mul(f,-s*(.10+L*u)),add(mul(x,Math.cos(a)*r*.62),mul(y,Math.sin(a)*r*.62))));F.push({p:c,s:s*(.62*(1-u)+.10)*(.75+.5*k)*(o.gros||1),h:.98*(1-Math.pow(u,.8))-.02,g:mix(.62,.86,u),b:k,r:i+t*4})}};
// the blow: a ball of fire that opens, turns to smoke and goes up. e = seconds since
export const BOUM=(F,p,e,s=1,j=0,o={})=>{if(e<0||e>(o.f1||2.4))return;const n=o.n||22;LAMPE(add(p,[0,s*.6,0]),s*(5.5+3*Math.sin(e*31+j)*.3)*Math.exp(-Math.max(0,e-.08)*2.6));for(let i=0;i<n;i++){const a=rn(i,j)*2*PI,u=rn(i,j+3),q=Math.sqrt(1-u*u),v=[Math.cos(a)*q,u*1.05+.08,Math.sin(a)*q],R=s*(.75+.85*rn(i,j+5))*(1-Math.exp(-e*7)),x=add(add(p,mul(v,R)),[0,s*(.35*e+.25*e*e),0]),z=s*(.24+.30*rn(i,j+9))*(.25+.75*ss(0,.10,e))*(1+.35*e)*(1-ss(o.f0??.9,o.f1??2.4,e+.6*rn(i,j+11)));if(z>.01)F.push({p:x,s:z,h:Math.max(0,1.08-e*(1.5+1.5*rn(i,j+13)))*(e<.8?1:0),g:mix(.52,.70,ss(.2,1.1,e))*(.86+.22*rn(i,j+15)),b:rn(i,j),r:i+e*.8})}};
// a rock that hits the sea: a white column that opens and falls back
export const PLOUF=(F,p,e,s=1,j=0)=>{if(e<0||e>1.7)return;for(let i=0;i<26;i++){const k=rn(i,j),a=rn(i,j+2)*6.28,q=.18+.34*rn(i,j+4),v=(3.2+5.2*k)*Math.sqrt(s),y=v*e-4.9*e*e;if(y<-.1)continue;const r=s*(.10+q*e*1.7);F.push({p:[p[0]+Math.cos(a)*r,Math.max(0,y),p[2]+Math.sin(a)*r],s:s*(.16+.16*rn(i,j+6))*(1-.35*e),h:0,g:1.12,b:.5,r:i})}};
// a crater opens at the ground: R its radius
export const TROU=(n,p,e,R=1)=>{if(e<0)return;const k=1-Math.pow(1-clamp(e/.10),2);PR('trou'+n,S_.cratere,[p[0],p[1]-.02,p[2]],euler(rn(n+1)*6),[R*(.35+.65*k),R*(k*(1+.25*Math.exp(-e*9)*Math.sin(e*40))),R*(.35+.65*k)],1)};
// clods and stones thrown up by a blow
export const MOTTES=(t,L_,mk='galets')=>{const o=[];L_.forEach(([a,p,n=26,v=4,z=.08,y0=0],j)=>{const e=t-a;if(e<0||e>2.2)return;for(let i=0;i<n;i++){const q=rn(i,j+1)*6.28,h=v*(.35+.75*rn(i,j+2)),u=v*(.25+.70*rn(i,j+3))*.62;let y=p[1]+.05+h*e-4.9*e*e;const T=(h+Math.sqrt(h*h+19.6*.05))/9.8,g=Math.min(e,T);if(y<p[1]+y0)y=p[1]+y0;o.push({p:[p[0]+Math.cos(q)*(.2+u*g),y,p[2]+Math.sin(q)*(.2+u*g)],s:z*(.35+1.1*rn(i,j+4)*rn(i,j+5)),r:[i+g*9,i*2+g*6,0]})}});INS(mk,S_[mk],o,2)};
// one fall from A to B between t0 and t1, a little curved: where, and which way
export const VOL=(t,A,B,t0,t1,h=0)=>{const u=(t-t0)/(t1-t0),q=v=>add(mixv(A,B,v),[0,h*4*v*(1-v),0]);return{u,p:q(u),d:sub(q(u+.01),q(u-.01)),q}};
// ---------------------------------------------------------------- the umbrella: p = where the hand holds, d = where the stick points, k = 0 closed .. 1 open
export const PARA=(p,d,k=1,o={})=>{const y=norm(d),x=norm(cross(Math.abs(y[1])>.98?[0,0,1]:[0,1,0],y)),z=cross(x,y),R=mm([x,y,z],euler(o.t||0)),R0=(o.r||.66);const h=mix(.20,.74,k),q=add(p,mul(y,h+(o.creux||0))),rr=R0*mix(.115,1,k),hh=mix(1.95,1,k)*.66;PR('manche',S_.manche,p,R,1,2);PR('dome',S_.dome,q,R,[rr,hh*(1-(o.plat||0)),rr],2);return{haut:add(p,mul(y,h+hh*.46)),y}};
export const HP=(s,p,d,yaw)=>{const m=s==='L'?1:-1,l=lef(yaw),f=dirY(yaw),y=norm(d);return[s,hand(s,add(p,add(mul(l,m*.040),mul(f,-.035))),norm(add(mul(f,.95),mul(l,-m*.35))),mul(l,-m),[1.15,1.2,1.25,1.3,.75],add(mul(l,m*.8),[0,-.9,0])),1]};
// red wool from point to point, hanging a little
export const FIL=(P,o={})=>{const L_=o.L||[],m=o.m||10,r=o.r||.004;for(let j=1;j<P.length;j++){const a=P[j-1],b=P[j],l=Math.hypot(...sub(b,a)),q=u=>add(mixv(a,b,u),[(o.vx||0)*Math.sin(u*PI*2+(o.ph||0)),-(o.k??.10)*l*4*u*(1-u),0]);for(let i=0;i<m;i++){const x=q(i/m),y=q((i+1)/m),d=sub(y,x);L_.push({p:mixv(x,y,.5),d,s:[r,r,Math.hypot(...d)]})}}if(!o.L)INS('laine',S_.laine,L_,1);return L_};
// the knot at his wrist
export const NOEUD=(a,s='R')=>{const B=a.sk.B['hand'+s];if(!B)return;PR('noeud',S_.noeud,mul(a.sk.at('hand'+s,add(a.sk.o['hand'+s],[0,.012,0])),a.S),B.R,1.0,2)};
// where he stands on the beach, the first picture and the last
export const B0=sol(0,2.2);B0[1]=HI(0,2.2);
export const ILE=(o={})=>{K.set('ile');K.U.uT.value=o.uT??K.U.uT.value;if(o.feu!==0){const h=[M.COL[0]+1.5,M.HC+1.0,M.COL[1]+3];LUM('colline',h,2.6+.3*Math.sin(K.U.uT.value*13),'#ff9a40',.8)}};
export const MOUETTES=()=>{};
// him, with the cup, eyes half shut. dodge = how far he leaves the way of the rock (metres to his left)
export const ZC=(t,p,yaw,o={},fc,x,pins=[])=>{const g=o.g||0,n=o.n||'zi',c=K.CUP(p,yaw,{sip:o.sip||0}),cu=add(c,add(mul(lef(yaw),g*.10),[0,-.02*Math.abs(g),0]));const a=PP(n,CLIP('regarde',(o.t0??2)+t,{p,yaw,ici:1,tete:.25,roll:-.20*g+(o.roll||0),head:[(o.head?.[0]||0),(o.head?.[1]||0)-.10*(o.sip||0),-.34*g],...(o.z||{})}),fc||ZF,o.libre?pins:[K.MAINT(cu,yaw),...pins],x);if(o.tasse!==0)K.TASSE(cu,mm(euler(yaw),euler(0,-.55*(o.sip||0))));if(n==='zi'&&o.noeud!==0)NOEUD(a,'R');a.cup=cu;return a};
// the hill: everything that stands there. ro = angle of the wheel; g = angle of the chair
export const CP=[M.COL[0],0,M.COL[1]],YT=()=>HI(...[M.COL[0],M.COL[1]]);
export const TH=(x,z,y=0)=>[M.COL[0]+x,HI(M.COL[0]+x,M.COL[1]+z)+y,M.COL[1]+z];

export const TT=(x,z,y=0)=>[M.COL[0]+x,HC_+y,M.COL[1]+z],HC_=M.HC;
// ---------------------------------------------------------------- the great wheel. a = its angle; it throws a burning rock each time a spoon passes the top of the back. T0: angle at t = 0, w = speed
const REL=-.72;// angle where the rock leaves
export const ROUE=(t,c,o={})=>{const w_=o.w??2.1,ang=o.ang!==undefined?o.ang:w_*t,F=o.F||[],st=2*PI/M.NC,at=a=>add(c,add(M.AXE,[0,Math.cos(a)*(M.RAY+.30),Math.sin(a)*(M.RAY+.30)]));PR('bati',S_.bati,c,euler(0),1,1);PR('roue',S_.roue,add(c,M.AXE),euler(0,ang),1,1);
  for(let i=0;i<M.NC;i++){let a=(ang+i*st)%(2*PI);if(a<0)a+=2*PI;if(a>PI*.98&&a<2*PI+REL){PR('cuil'+i,S_.rocheC,at(a),euler(a+i,i),.155,1);const p=at(a);if(i%2)LAMPE(p,2.8);LUM('cl'+i,p,.7,'#ff9a40',.4);for(let k=0;k<4;k++){const u=(k/4+t*2.2+rn(i,k))%1;F.push({p:add(p,[(rn(i,k+2)-.5)*.12,.08+u*.34,(rn(i,k+5)-.5)*.12]),s:.085*(1-u)+.015,h:1.0-.7*u,g:.6,b:rn(k),r:k+t*3,pres:0})}}}
  LAMPE(add(c,[0,.75,.1]),4.4+.25*Math.sin(t*23));for(let k=0;k<12;k++){const u=(rn(k)+t*(1.0+rn(k,1)))%1,q=rn(k,2)*6.28,r=.28*Math.sqrt(rn(k,3));F.push({p:add(c,[Math.cos(q)*r,.48+u*.42,-.05+Math.sin(q)*r]),s:.10*(1-u)+.01,h:1.12-.7*u,g:.6,b:rn(k,4),r:k+t*2,pres:0})}
  // the ones in the air
  if(o.jets!==0){const n0=Math.floor((ang-REL)/st);for(let k=0;k<(o.jets||7);k++){const m=n0-k,ta=t-((ang-REL)-m*st)/w_,e=t-ta,D=2.4;if(e<0||e>D)continue;const q=o.but?o.but(m):[-13+26*rn(m,3),-8+20*rn(m,4)],B=[q[0],Math.max(0,HI(q[0],q[1])),q[1]],A=at(REL),u=e/D,f=v=>add(mixv(A,B,v),[0,15*4*v*(1-v)*.5,0]),p=f(u);MET(F,'j'+((m%12)+12)%12,p,sub(f(u+.01),f(u)),.17+.25*u,t,{ph:m,m:12,l:10,gros:1.2,lampe:0,lum:.7})}}
  return F};
// her: she sits, she knits; one foot on the pedal
export const MAMIE=(t,p,yaw,o={},fc,pins)=>{const f=dirY(yaw),l=lef(yaw),k=Math.sin(t*7.4),c=add(p,add(mul(f,.33),[0,.80,0])),q=(s,z)=>add(c,add(mul(l,s*.085),[0,.012*k*s,0].map((v,i)=>v+(i===1?0:0)))),R=add;const bal=.045*Math.sin(t*2.2);
  if(o.chaise!==0)PR('bercante',S_.bercante,p,mm(euler(yaw),euler(0,bal)),1,1);
  const hs=(s)=>{const m=s==='L'?1:-1;return[s,hand(s,add(q(m),add(mul(l,m*.030),mul(f,-.05))),norm(add(mul(f,.9),mul(l,-m*.45))),norm(add(mul(l,-m*.6),[0,-.6,0])),[.75,.95,1.1,1.15,.55],add(mul(l,m*.9),[0,-.7,0])),1]};
  const a=PP(o.n||'mamie',CLIP('banc',2.1-.5*Math.cos(t*.42),{p:add(p,[0,.02,0]),yaw,ici:1,tete:.2,hk:.02,lean:bal*.6,head:[0,.16,0],...(o.z||{})}),fc||{lid:.32,in:.02,up:.0,m:.10,bend:.026},pins||[hs('L'),hs('R')]);
  if(o.tricot!==0){for(const s of[-1,1]){const g=q(s),d=norm(add(add(mul(l,-s*.62),mul(f,.35)),[0,.50+.10*k*s,0])),x=norm(cross(d,f)),z=cross(x,d);PR('aig'+s,S_.aiguille,add(g,mul(d,.07)),[x,d,z],1,2)}PR('tricot',S_.tricot,add(c,[0,.035,0].map((v,i)=>v+f[i]*.05)),euler(yaw,-.15),1.05,2);const pl=add(p,add(mul(l,-.52),add(mul(f,.35),[0,.085,0])));PR('pelote',S_.pelote,pl,euler(t*.8,t*.5),.085,2);FIL([add(c,mul(f,.05)),add(pl,[0,.07,0])],{k:.12,r:.0045,m:14})}return a};
export const DECOR=(o={})=>{if(o.mais!==0)PR('maisonM',S_.maisonM,TT(-5.4,-3.4),euler(.75),1,1);if(o.tab!==0)PR('tableauM',S_.tableauM,o.tab||TT(-2.7,-.6),euler(o.tabY??.30),1,1);if(o.lun!==0)PR('lunetteA',S_.lunetteA,TT(-3.4,3.2),euler(.1),1,1);INS('cailloux',S_.cailloux,M.TASR.map(q=>({...q,p:add(q.p,TT(4.9,-1.0))})),1)};
