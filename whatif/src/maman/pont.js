// the bus hanging from the bridge: shared by chapters 7 and 8
import {w,W,A,M,D,put,at,head,palm,face,wear,prop,busAt,inBus,S_,fx,snow,crack} from '../maman.js';import * as L from './lib.js';
const{add,sub,mul,norm,mix,mixv,clamp,ss,euler,hand,G,B,br,SIT,SCARE,FISTDN,DOWN}=L;const PI=Math.PI,H2=PI/2;
export const GEL={env:[.90,.97,1.10],fog:'#cfdcee',tint:[.62,.68,.90],sun:[.46,.60,.62],sky:1,fogK:.0045};
// c = z of the bus centre, tilt = nose down; the pivot is the edge of the road at z=-4
export function busE(c,tilt=0){const b=busAt(0,0,0),R=euler(-H2,0,tilt),s=-4-c,q=M.mv(R,[s,.30,0]);const p=tilt?[-q[0],.30-q[1],-4-q[2]]:[0,0,c];W.mat4(b,p,R);b.tilt=tilt;return b}
export const tiltOf=c=>.115+.075*(-4.2-c)+.02;
export const RB=b=>inBus(b,[4.36,.80,0]);// middle of the rear bumper
export const platre=()=>{const a=w.samirHurt,B0=a.sk.B,h=mul(B0.handL.p,a.S),e=mul(B0.farmL.p,a.S),d=norm(sub(h,e)),q=new S_.THREE_.Quaternion().setFromUnitVectors(new S_.THREE_.Vector3(0,1,0),new S_.THREE_.Vector3(...d)),m=new S_.THREE_.Matrix4().makeRotationFromQuaternion(q).elements;const g=prop('platre',S_.platre);g.matrixAutoUpdate=false;g.matrix.fromArray(m);g.matrix.setPosition(...mixv(e,h,.62));g.matrixWorldNeedsUpdate=true};
export const SAM=(o,fc)=>{const a=put('samir',{aL:{w:[-.22,-.40,.40],f:[-.8,.25,.35],a:[-.2,.9,.2],pole:[.6,-1,-.2],curl:[.6,.6,.6,.6,.5]},...o},fc);w.samirHurt=a;platre();return a};
export const R0=b=>M.axis([1,0,0],-(b.tilt||0));
export function gens(t,b,fc='scared',{sam='sad',all=1,o={}}={}){const f=(x,y,z)=>inBus(b,[x,y,z]);SAM({p:f(3.72,.66,.0),R0:R0(b),yaw:0,...br(t),aR:SCARE,...o},sam);
  if(all){put('driver',{...SIT,p:f(-2.62,.42,.55),R0:R0(b),yaw:PI,aL:SCARE,aR:SCARE},'wowbig');[['k1',2.4,.6],['k2',1.1,-.6],['k3',-.1,.6],['k4',2.4,-.62]].forEach(([n,x,z],i)=>put(n,{p:f(x,.66,z),R0:R0(b),yaw:(i%2?1:-1)*(1.0+.3*i),hk:.92,aL:L.UP,aR:SCARE,head:[0,-.1,.12*Math.sin(t*16+i*2)]},fc))}}
// pulling on the bumper: feet forward, weight back
export function tire(t,b,{k=1,fc='strain',dz=0,gr=1,o={},x}={}){const p=RB(b),z=p[2]+.60,s=.009*Math.sin(t*46)*k;const a=put('hero',{p:[s,0,z],yaw:PI,hk:mix(.93,.84,k),lean:mix(.05,-.34,k),lL:[.50*k+.05,.03,0],lR:[.14*k-.05,.05,0],aL:hand('L',[-.24,p[1]+.06,p[2]+.05],[0,-.15,-1],[0,-1,0],G),aR:hand('R',[.24,p[1]+.06,p[2]+.05],[0,-.15,-1],[0,-1,0],G),head:[0,-.02+.03*Math.sin(t*31)*k,.03*Math.sin(t*24)*k],...o},fc);if(x)face(a,fc,x);return a}
export const givre=(t,z,t0,n=6)=>Array.from({length:n},(_,i)=>({k:'ice',t:t0+i*.13,p:[(i%2?.12:-.12),.02,z(t0+i*.13)],n:9,v:.9,up:1.1,s:.018,r0:.05,life:.7,seed:i}));
