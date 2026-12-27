// Whole pieces of real movement (camion/mouv/mk.py): somebody really pushes, lifts, sits down, cries, walks with an old back.
import {CLIPS} from './clips.js'; import {blend} from '../anim.js'; import {mix,clamp,ss,add,mul} from '../geo.js'; import {JAMBE} from '../gateau/kit.js';
const HZ=20,NB=50,L0=.82,FX=.10/.82,DEC={};
const data=n=>{if(DEC[n])return DEC[n];const c=CLIPS[n];if(!c)throw Error('no clip '+n);const s=atob(c.b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return DEC[n]={n:c.n,d:new Int16Array(u.buffer)}};
export const DUR=n=>(CLIPS[n].n-1)/HZ;
const row=(n,t)=>{const{n:N,d}=data(n);let x=clamp(t*HZ,0,N-1.001);const i=Math.floor(x),u=x-i,g=j=>clamp(i+j,0,N-1)*NB,a=g(-1),b=g(0),c=g(1),e=g(2),o=new Array(NB);for(let k=0;k<NB;k++){const A=d[a+k],B=d[b+k],C=d[c+k],E=d[e+k];o[k]=(B+.5*u*(C-A+u*(2*A-5*B+4*C-E+u*(3*(B-C)+E-A))))/1000}return o};
const HX=[1,15],HZ_=[2,12,19];// what moves with the path: hips, left foot, right foot (outward is + for each foot)
const dec=(r,x,z)=>{r[1]+=x;r[15]+=x;r[22]-=x;r[2]+=z;r[12]+=z;r[19]+=z;return r};
// t seconds from the start of the piece [a,b]. boucle: seconds of overlap, the piece goes round for ever; tapis: walks on the spot
const lire=(n,t,o)=>{const a=o.a||0,b=o.b??DUR(n);if(!o.boucle){const T=clamp(a+t,a,b),r=row(n,T);if(o.ici!==0){const r0=row(n,a);dec(r,-r0[1],-r0[2])}if(o.tapis){const r0=row(n,a),r1=row(n,b),k=(T-a)/(b-a);dec(r,-(r1[1]-r0[1])*k,-(r1[2]-r0[2])*k)}return r}
  const w=o.boucle,P=b-a-w,k=Math.floor(t/P),u=t-k*P,r=row(n,a+u),r0=row(n,a),r1=row(n,a+P),dx=r1[1]-r0[1],dz=r1[2]-r0[2];dec(r,-r0[1],-r0[2]);if(u<w){const q=row(n,a+P+u);dec(q,-r1[1],-r1[2]);const s=ss(0,w,u);for(let i=0;i<NB;i++)r[i]=mix(q[i],r[i],s)}if(o.tapis)dec(r,-dx*u/P,-dz*u/P);else dec(r,dx*k,dz*k);return r};
const MIR=r=>{const o=r.slice();for(const i of[1,3,5,6,8,9,11])o[i]=-r[i];for(const[a,b,n]of[[12,19,7],[26,38,12]])for(let i=0;i<n;i++){o[a+i]=r[b+i];o[b+i]=r[a+i]}return o};
const MOU=[.42,.46,.52,.58,.35];
// a pose for PP(). v speed, lean/twist/roll added, head [yaw,pitch,roll] added (tete: how much of his own), curl of the fingers, everything else replaces
export const CLIP=(n,t,o={})=>{const{a,b,v=1,boucle,tapis,ici,miroir,lean=0,twist=0,roll=0,head=[0,0,0],tete=1,curl=MOU,curlL,curlR,hk=0,hx=0,hz=0,ouvre=0,...R}=o;let r=lire(n,Math.max(0,t)*v,{a,b,boucle,tapis,ici});if(miroir)r=MIR(r);
  const w3=i=>[r[i],r[i+1],r[i+2]],arm=(i,c)=>({w:[r[i]+ouvre,r[i+1],r[i+2]],pole:w3(i+3),f:w3(i+6),a:w3(i+9),curl:c||curl}),tw=r[6]+twist,ln=r[7]+lean;
  return{hk:r[0]+hk,hx:r[1]*L0+hx,hz:r[2]*L0+hz,lean:ln,twist:tw,roll:r[8]+roll,py:r[3]+.5*tw,tuck:r[4]-.45*ln,hroll:r[5],head:[r[9]*tete+head[0],r[10]*tete+head[1],r[11]*tete+head[2]],
    lL:[r[12]+hz/L0,Math.max(0,r[13]),r[14],r[15]-FX+hx/L0],kL:w3(16),lR:[r[19]+hz/L0,Math.max(0,r[20]),r[21],r[22]-FX-hx/L0],kR:w3(23),aL:arm(26,curlL),aR:arm(38,curlR),mc:1,...R}};
// where the hips are after t seconds, in metres from the start (x to his left, z ahead), for somebody of the cast
export const TRAJ=(who,n,t,o={})=>{const r=lire(n,Math.max(0,t)*(o.v||1),o),L=JAMBE(who);return[r[1]*L,r[2]*L]};
export const MEL=(a,b,k)=>blend(a,b,clamp(k));
