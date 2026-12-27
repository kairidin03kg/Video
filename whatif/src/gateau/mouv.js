// How the people of this film move: runs and walks taken from living people, and a soft body for everything else.
import * as A0 from '../anim.js'; import {FLAGS} from '../engine.js'; import {mix,clamp,ss} from '../geo.js'; import * as D from './mouvdata.js';
const L0=.82,FX=.10/.82,NB=50;
// ---- a cycle: smooth through the pictures, whatever the phase
const cat=(d,x)=>{const n=d.length;x=((x%1)+1)%1*n;const i=Math.floor(x),t=x-i,g=j=>d[((i+j)%n+n)%n],a=g(-1),b=g(0),c=g(1),e=g(2),o=new Array(NB);for(let k=0;k<NB;k++)o[k]=b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-e[k]+t*(3*(b[k]-c[k])+e[k]-a[k])));return o};
const NEG=[1,3,5,6,8,9,11],SW=[[12,19,7],[26,38,12]];// what changes its sign, and what changes its side, in a mirror
const mir=r=>{const o=r.slice();for(const i of NEG)o[i]=-r[i];for(const[a,b,n]of SW)for(let i=0;i<n;i++){o[a+i]=r[b+i];o[b+i]=r[a+i]}return o};
// left and right steps are made alike (as far as s), what is left is the person
const cycle=(G,s)=>{const N=48,t=[];for(let i=0;i<N;i++){const a=cat(G.d,i/N),b=mir(cat(G.d,i/N+.5));t.push(a.map((v,k)=>mix(v,b[k],s*.5)))}const m=new Array(NB).fill(0);t.forEach(r=>r.forEach((v,k)=>m[k]+=v/N));return{t,m,stride:G.stride,v:G.v}};
export const PASS={sprint:cycle(D.SPRINT,.8),charge:cycle(D.CHARGE,.8),run:cycle(D.RUN,.8),jog:cycle(D.JOG,.8),walk:cycle(D.WALK,.8),pas:cycle(D.PAS,.8)};
const POINGS=[.95,1.0,1.05,1.1,.65],MOU=[.42,.46,.52,.58,.35];
// o.lean, o.twist, o.roll, o.hk, o.head = round what the movement swings; everything else replaces
export const allure=(g,ph,o={})=>{const G=PASS[g],r=cat(G.t,ph),m=G.m,e=i=>r[i]-m[i],{lean,twist,roll,hk,head,hz,hx,sw=1,ex=g==='sprint'||g==='charge'?1.22:1,...R}=o,h=head||[0,.02,0],curl=g==='walk'||g==='pas'?MOU:POINGS,v=i=>[r[i],r[i+1],r[i+2]],arm=i=>({w:v(i),pole:v(i+3),f:v(i+6),a:v(i+9),curl});
  const tw=e(6)*sw*ex;return{hk:(hk??m[0])+e(0)*ex,hx:r[1]*L0+(hx||0),hz:r[2]*L0+(hz||0),lean:(lean??m[7])+e(7),twist:(twist??0)+tw,roll:(roll??0)+e(8),py:e(3)+.5*tw,tuck:r[4]-.45*r[7],hroll:e(5),head:[h[0]+.5*e(9),h[1]+.5*e(10),h[2]+.5*e(11)],
    lL:[r[12],Math.max(0,r[13])*ex,r[14],r[15]-FX],kL:v(16),lR:[r[19],Math.max(0,r[20])*ex,r[21],r[22]-FX],kR:v(23),aL:arm(26),aR:arm(38),mc:1,...R}};
export const run=(ph,o={})=>{const{g='run',...R}=o;return allure(g,ph,R)},walk=(ph,o={})=>{const{g='pas',...R}=o;return allure(g,ph,R)};
// metres of one whole cycle (two steps) for somebody with legs of length leg
export const foulee=(g,leg)=>PASS[g].stride*leg;
// ---- standing: nobody is a statue. Weight on one leg, and the small sway of a man who waits
const ID=D.DEBOUT.d,IM=ID[0].map((_,k)=>ID.reduce((s,r)=>s+r[k],0)/ID.length),IN=ID.length,idle=t=>{let x=((t/18)%1+1)%1;x=(x<.5?x*2:2-x*2)*(IN-4)+1;const i=Math.floor(x),u=x-i,g=j=>ID[clamp(i+j,0,IN-1)],a=g(-1),b=g(0),c=g(1),e=g(2);return b.map((_,k)=>b[k]+.5*u*(c[k]-a[k]+u*(2*a[k]-5*b[k]+4*c[k]-e[k]+u*(3*(b[k]-c[k])+e[k]-a[k])))-IM[k])};
export const debout=(t,s=1)=>{const b=Math.sin(t*2.1);return{hk:.968-.003*b,hx:s*.020,hroll:s*.050,roll:-s*.045,lean:.012+.006*b,twist:s*.05,[s>0?'lL':'lR']:[-.03,0,0,-.03],[s>0?'lR':'lL']:[.07,0,0,.03],
  aL:{w:[.13,-.95,.10],f:[.08,-1,.22],a:[-.25,.18,1],curl:MOU,pole:[.40,-.1,-1]},aR:{w:[.13,-.95,.12],f:[.08,-1,.24],a:[-.25,.18,1],curl:MOU,pole:[.40,-.1,-1]}}};
// ---- the soft body: every part answers like a weight on a spring (hips first, then the chest, the head, the arms, the hands last)
const FPS=30,DB=[.35,-.1,-1],RA={w:[.15,-.95,.09],f:[.12,-1,.14],a:[-.15,.12,1],curl:[.42,.46,.52,.58,.35]};
const NUM=['hk','hx','hz','hroll','tuck','py','lean','twist','roll'],GR=[0,0,0,0,0,0,1,1,1,2,2,2],HZ=[[5.6,.80,.036],[4.2,.64,.042],[3.7,.66,.036],[3.6,.60,.040],[3.2,.56,.026],[3.4,.60,.030]];// Hz, damping, how much earlier it begins
for(const s of[0,1])GR.push(3,3,3,4,4,4,4,4,4,3,3,3,4,4,4,4,4);for(const s of[0,1])GR.push(5,5,5,5);
const flat=q=>{const o=[];for(const k of NUM)o.push(q[k]??(k==='hk'?.985:0));o.push(...(q.head||[0,0,0]));for(const s of['aL','aR']){const a=q[s]&&!q[s].world?q[s]:RA;o.push(...a.w,...a.f,...a.a,...(a.pole||DB),...(a.curl||RA.curl))}for(const[s,d]of[['lL',.03],['lR',-.04]]){const l=q[s]||[d,0,0];o.push(l[0],l[1],l[2]||0,l[3]||0)}return o};
const B0=-13,B1=2,KER=HZ.map(([f,z,tau])=>{const w=6.2832*f,wd=w*Math.sqrt(1-z*z),h=[];let S=0;for(let j=B0;j<=B1;j++){const u=tau-j/FPS,v=u<=0?0:Math.exp(-z*w*u)*Math.sin(wd*u);h.push(v);S+=v}return h.map(v=>v/S)});
const REC=new Map();let cur=null,shot0=null,rec=null,off={};
const record=(s,f)=>{const key=s.name+'|'+f;if(REC.has(key))return;rec={};const t=f/FPS+1e-6;try{s.go(t,t-s.t0,clamp((t-s.t0)/(s.t1-s.t0-1/FPS)))}catch(e){}for(const n in rec)if(!rec[n].every(Number.isFinite))delete rec[n];REC.set(key,rec);rec=null;if(REC.size>400)REC.delete(REC.keys().next().value)};
export const SOFT={k:1,idle:1};
FLAGS.pre=(i,s)=>{if(!s.go)return;const k=FLAGS.skip;FLAGS.skip=1;for(let j=B0;j<=B1;j++)record(s,i+j);FLAGS.skip=k;cur=i;shot0=s};
FLAGS.soft=(n,q)=>{if(rec){rec[n]=flat(q);return q}if(cur==null)return q;const x=flat(q),mc=clamp(q.mc||0),N=x.length,y=new Array(N).fill(0),S=[];
  let last=x;for(let j=0;j<=B1;j++){last=j?REC.get(shot0.name+'|'+(cur+j))?.[n]||last:x;S[j-B0]=last}last=x;for(let j=-1;j>=B0;j--){last=REC.get(shot0.name+'|'+(cur+j))?.[n]||last;S[j-B0]=last}
  for(let k=0;k<N;k++){const h=KER[GR[k]];let v=0;for(let j=0;j<h.length;j++)v+=h[j]*S[j][k];y[k]=v}
  // feet on the floor stay where the shot has put them; feet in the air may swing
  const L=N-8,air=ss(.03,.14,Math.min(x[L+1],x[L+5]))*(q.mc?0:1),kk=(1-mc)*SOFT.k,o={...q},g=(k)=>mix(x[k],y[k],kk);
  // the sway
  const wv=(q.R0||q.tt||q.raide)?0:(1-mc)*SOFT.idle,T=cur/FPS+(off[n]??=(n.charCodeAt(0)*7+n.charCodeAt(n.length-1)*13)%17),I=wv>0?idle(T):null,st=wv*ss(.60,.85,x[0]);const ad=(k,a)=>I?I[k]*a:0;
  NUM.forEach((k,i)=>{if(k==='hk'&&q.tt)return;o[k]=g(i)});o.hk=Math.min(o.hk,Math.max(.985,q.hk??.985));
  if(I){o.hx+=ad(1,L0*st*.8);o.hz+=ad(2,L0*st*.8);o.hroll+=ad(5,st);o.py+=ad(3,st*.8);o.lean+=ad(7,wv);o.twist+=ad(6,wv);o.roll+=ad(8,wv)}
  if(q.R0&&!q.tt)o.lean+=.014*Math.sin(T*1.9);
  o.head=[g(9)+ad(9,wv*.16),g(10)+ad(10,wv*.12),g(11)+ad(11,wv*.4)];
  ['aL','aR'].forEach((s,i)=>{if(q[s]?.world)return;const b=12+17*i,v=(k,n)=>Array.from({length:n},(_,j)=>g(b+k+j)),w=v(0,3);if(I)for(let j=0;j<3;j++)w[j]+=ad((i?38:26)+j,wv*.5);o[s]={...(q[s]||{}),w,f:v(3,3),a:v(6,3),pole:v(9,3),curl:v(12,5)}});
  if(air>0)['lL','lR'].forEach((s,i)=>{const b=L+4*i,l=q[s]||[i?-.04:.03,0,0];o[s]=l.slice();for(let j=0;j<4;j++)o[s][j]=mix(x[b+j],y[b+j],air*SOFT.k)});
  return o};
