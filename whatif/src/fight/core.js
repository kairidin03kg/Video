// The one-minute fight: poses by key, exact contacts, props, shots. Scenes live next to this file.
import * as W from '../world.js'; import * as F from '../film.js'; import * as A from '../anim.js'; import {U,THREE,hex,Batch,pair,toon} from '../engine.js'; import {GD,HD,CS} from '../cast.js';
import {add,sub,mul,norm,cross,dot,len,mix,mixv,clamp,ss,rng,axis,euler,mv,mm} from '../geo.js'; import {mat4} from '../world.js'; import {EA,tr,FIST,OPEN,rays,streaks,star,wall} from '../punch.js';
export {W,F,A,U,THREE,hex,GD,HD,CS,add,sub,mul,norm,cross,dot,len,mix,mixv,clamp,ss,rng,axis,euler,mv,mm,mat4,EA,tr,FIST,OPEN,star,rays,streaks};
export const FPS=24,PI=Math.PI,E=u=>u*u*(3-2*u),K=u=>1-Math.pow(1-u,3),out=x=>1-Math.exp(-x),at=(a,b)=>u=>mix(a,b,u);
export const font=new FontFace('Anton','url(./node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2)');await font.load();document.fonts.add(font);
// ---- poses. Every part of the body may run a little behind the others: attack = foot, hip, shoulder, fist; a hit = head first, feet last
const CH={root:['p','yaw','rx','rz','y','hx','hz'],leg:['hk','lL','lR','hroll','tuck'],chest:['lean','twist','roll'],arm:['aL','aR'],head:['head'],cup:['sip']};
export const ATT={chest:.025,arm:.055},HITL={chest:.035,arm:.07,leg:.08,root:.05};
const key=(L,t)=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<L[i][0])return A.blend(L[i-1][1],L[i][1],EA[L[i][2]||'s']((t-L[i-1][0])/(L[i][0]-L[i-1][0])));return L[L.length-1][1]};
export function act(L,t,lag={}){const o={};for(const c in CH){const P=key(L,t-(lag[c]||0));for(const k of CH[c])if(P[k]!==undefined)o[k]=P[k]}return o}
export const mir=P=>{const o={...P};o.aL=P.aR;o.aR=P.aL;o.lL=P.lR;o.lR=P.lL;for(const k of['twist','roll','hroll','rz','hx'])if(P[k])o[k]=-P[k];if(P.head)o.head=[-P.head[0],P.head[1],-(P.head[2]||0)];return o};
function root(o,kind){const k=A.KIND[kind],hj=k.ah+k.L*(o.hk??.985)+.04*k.s,R0=mm(euler(o.yaw||0),euler(0,o.rx||0,o.rz||0));let p=add(o.p||[0,0,0],[0,o.y||0,0]);if(o.rx||o.rz)p=add(p,sub([0,hj,0],mv(R0,[0,hj,0])));return{...o,R0,yaw:0,p}}
// pins: {b:'armR',tip|p,k,f,a,pole,curl} or {b:'legL',p,k,pitch}: a hand or a foot that must be in an exact place
function pin(sk,pre,pins,ext){for(const q of pins){const k=q.k??1;if(k<=0)continue;const P=pre[q.b];if(q.b[0]==='l'){pre[q.b]={...P,ankle:mixv(P.ankle,q.p,k),R:q.pitch!=null?mm(euler(q.yaw||0),euler(0,q.pitch)):P.R};continue}
    const f=q.f?norm(mixv(P.f,q.f,k)):P.f,a=q.a?mixv(P.a,q.a,k):P.a,t=q.tip?sub(q.tip,mul(norm(q.f||f),q.ext??ext)):q.p;pre[q.b]={...P,f,a,wrist:mixv(P.wrist,t,k),pole:q.pole?mixv(P.pole,q.pole,k):P.pole,curl:q.curl&&k>.5?q.curl:P.curl}}sk.solve(pre)}
export function hero(w,P,pins=[]){const h=w.hero,sk=h.sk,r=A.body(h,'h',root(P,'h'));if(pins.length)pin(sk,r.pre,pins,.105);w.heroG.visible=true;w.cup.visible=!!P.cup;
  if(P.cup){const sip=P.sip||0,mouth=sk.at('head',add(sk.o.head,[0,-.052,.219])),tl=sip*.62,UP=v=>norm(mixv(r.Di(v),v,P.level??0)),cu=UP([0,Math.cos(tl),-Math.sin(tl)]),hold=sk.at('chest',P.hold||[.150,1.005,.262]);let cp=mixv(hold,add(mouth,add(mul(cu,-.041*CS),r.Di([0,0,.040*CS]))),sip);if(P.cupW)cp=mixv(cp,P.cupW,P.cupK??1);
    const f=norm(r.Di(mixv([-.35,0,.94],[-.80,0,.55],sip))),fa=norm(sub(f,mul(cu,dot(f,cu)))),n=cross(fa,cu),Q=sub(add(cp,mul(cu,-.012)),mul(n,.0155+.0385*CS));r.pre.armL={wrist:sub(Q,mul(fa,.050)),f:fa,a:cu,pole:r.Di([.75,-.8,-.5])};sk.solve(r.pre);
    sk.grip('L',p=>{const v=sub(p,cp),y=dot(v,cu);return Math.max(len(sub(v,mul(cu,y)))-.0375*CS,Math.abs(y)-.043*CS)},.0098);const q=r.Di([-.6,0,-.8]),z=norm(sub(q,mul(cu,dot(q,cu))));mat4(w.cup,cp,[cross(cu,z),cu,z]);w.cupP=cp;w.cupU=cu}
  w.hP=sk.B.pelvis.p;w.hH=sk.B.head.p;w.hR=sk.at('handR',sk.f.R.P(.09,0,0));w.hL=sk.at('handL',sk.f.L.P(.09,0,0));w.hFR=sk.at('footR',sk.o.footR);w.hFL=sk.at('footL',sk.o.footL);h.update();return sk}
export function guard(w,P,pins=[]){const g=w.gu,sk=g.sk,r=A.body(g,'g',root({...P,yaw:PI+(P.yaw||0)},'g'));if(pins.length)pin(sk,r.pre,pins,.29);g.g.visible=true;w.gP=sk.B.pelvis.p;w.gC=sk.at('chest',add(sk.o.chest,[0,.45,.42]));w.gH=add(sk.B.head.p,mv(sk.B.head.R,[0,.04,.10]));w.gR=sk.at('handR',sk.f.R.P(.09,0,0));w.gL=sk.at('handL',sk.f.L.P(.09,0,0));w.gJ=sk.at('head',add(sk.o.head,[0,-.20*GD.s,.24*GD.s]));g.update();return sk}
// poses everyone uses -----------------------------------------------------------------
const hang={w:[.18,-.80,.12],f:[.05,-1,.2],a:[-.2,.1,1],curl:[.8,.9,.95,.95,.6]};
export const G={
 stand:{hk:.95,lean:.10,lL:[.12,0,0,.1],lR:[-.12,0,0,.1],aL:hang,aR:hang,head:[0,.10,0]},
 fight:{hk:.86,lean:.36,twist:.22,lL:[.30,0,0,.1],lR:[-.28,0,0,.1],aL:{w:[.02,-.38,.62],f:[-.1,.6,.8],a:[-.5,.6,-.2],curl:FIST,pole:[.8,-.6,-.3]},aR:{w:[.12,-.42,.40],f:[-.1,.6,.8],a:[-.5,.6,-.2],curl:FIST,pole:[.8,-.6,-.3]},head:[0,.12,0]},
 wind:{hk:.84,lean:.10,twist:-1.0,hz:-.25,lL:[.42,0,0,.1],lR:[-.42,0,0,.1],aL:{w:[-.10,-.10,.82],f:[-.1,.3,1],a:[-.4,.8,0],curl:OPEN,pole:[.8,-.5,-.3]},aR:{w:[.55,.10,-.60],f:[.15,.7,.5],a:[-.3,.4,.6],curl:FIST,pole:[.6,.1,-.9]},head:[0,.12,0]},
 punch:{hk:.78,lean:.58,twist:.75,hz:.40,lL:[.46,0,0,.1],lR:[-.52,.03,.35,.1],aR:{w:[-.34,-.12,.93],f:[-.2,-.05,1],a:[0,1,.1],curl:FIST,pole:[.8,-.4,-.3]},aL:{w:[.45,-.35,-.25],f:[.2,.2,.8],a:[-.3,.8,.2],curl:FIST,pole:[.6,-.2,-1]},head:[0,.05,0]},
 up:{hk:.97,lean:-.30,lL:[.16,0,0,.1],lR:[-.20,0,0,.1],aL:{w:[-.10,.92,-.10],f:[-.25,.8,-.35],a:[-.6,.1,.6],curl:FIST,pole:[.9,.2,.3]},aR:{w:[-.10,.92,-.10],f:[-.25,.8,-.35],a:[-.6,.1,.6],curl:FIST,pole:[.9,.2,.3]},head:[0,-.10,0]},
 smash:{hk:.66,lean:1.10,hz:-.10,lL:[.36,0,0,.12],lR:[-.24,0,0,.12],aL:{w:[-.30,-.10,.93],f:[-.2,-.1,1],a:[-.8,.3,0],curl:FIST,pole:[.9,.3,-.2]},aR:{w:[-.30,-.10,.93],f:[-.2,-.1,1],a:[-.8,.3,0],curl:FIST,pole:[.9,.3,-.2]},head:[0,.30,0]},
 fold:{hk:.90,lean:1.15,hz:-.75,lL:[.42,.02,.2,.1],lR:[.30,.02,.2,.1],aL:{w:[.10,-.10,.92],f:[0,-.3,1],a:[-.6,.6,0],curl:[.3,.35,.35,.4,.2]},aR:{w:[.10,-.10,.92],f:[0,-.3,1],a:[-.6,.6,0],curl:[.3,.35,.35,.4,.2]},head:[0,.55,0]},
 fling:{hk:.95,lean:-.42,lL:[.60,.30,-.5,.05],lR:[.36,.20,-.4,.05],aL:{w:[.50,-.12,.66],f:[.25,.15,.95],a:[0,.9,-.1],curl:[.25,.3,.35,.35,.2],pole:[.5,-.4,-.8]},aR:{w:[.55,-.05,.60],f:[.25,.15,.95],a:[0,.9,-.1],curl:[.25,.3,.35,.35,.2],pole:[.5,-.4,-.8]},head:[.2,-.9,0]},
 roar:{hk:.84,lean:-.18,lL:[.16,0,0,.24],lR:[-.10,0,0,.24],aL:{w:[.72,-.40,.12],f:[.3,-.3,.9],a:[-.2,.9,.2],curl:[.7,.7,.75,.8,.5],pole:[.6,-.2,-1]},aR:{w:[.72,-.40,.12],f:[.3,-.3,.9],a:[-.2,.9,.2],curl:[.7,.7,.75,.8,.5],pole:[.6,-.2,-1]},head:[0,-.45,0]}};
export const H={
 stand:{cup:true,hk:.985,lL:[.03,0,0],lR:[-.04,0,0]},
 guard:{cup:true,hk:.92,lean:.12,twist:.30,lL:[-.30,0,0,.06],lR:[.30,0,0],aR:{w:[-.10,-.18,.52],f:[-.1,.75,.65],a:[-.4,.5,-.6],curl:FIST,pole:[.6,-.9,-.3]},head:[.35,-.12,0]},
 wind:{cup:true,hk:.80,lean:.16,twist:-1.05,hz:-.06,lL:[.42,0,0,.05],lR:[-.42,0,0,.05],aR:{w:[.35,-.05,-.72],f:[.1,.5,.5],a:[-.2,.7,.4],curl:FIST,pole:[.5,.2,-1]},head:[.5,-.30,0]},
 punch:{cup:true,hk:.88,lean:.26,twist:.95,hz:.22,lL:[.46,0,0,.03],lR:[-.50,.08,.85],aR:{w:[-.42,.10,.90],f:[-.35,.1,1],a:[0,1,-.2],curl:FIST,pole:[.7,-.6,-.2]},head:[.6,-.20,0]},
 kick:{cup:true,hk:.97,lean:-.55,twist:.3,hroll:.2,lL:[-.02,0,0],lR:[1.02,.92,-1.2,.0],aR:{w:[.55,-.45,-.25],f:[.6,-.4,-.2],a:[0,.3,1],curl:FIST},head:[.5,.10,0]},
 crouch:{cup:true,hk:.50,lean:.55,lL:[.30,0,0,.06],lR:[-.34,.06,.7,.04],aR:{w:[.20,-.80,.35],f:[.1,-.8,.4],a:[-.3,.2,1],curl:FIST},head:[.4,-.35,0]},
 fly:{hk:.86,lean:-.25,lL:[.55,.30,-.5,.04],lR:[.35,.18,-.3,.03],aL:{w:[.55,.10,.70],f:[.3,.2,.9],a:[0,.9,.1],curl:OPEN},aR:{w:[.60,.05,.62],f:[.3,.2,.9],a:[0,.9,.1],curl:OPEN},head:[.4,.25,0]}};
// ---- props --------------------------------------------------------------------------
const M=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z);
function lantern(){const B=new Batch(),stone=hex('#8f97b2'),a=(g,y,o={})=>B.add(g,{col:stone,pat:2,lw:.013,flat:1,...o,m:M(0,y,0)});a(new THREE.CylinderGeometry(.34,.42,.25,6),.12);a(new THREE.CylinderGeometry(.13,.17,.85,8),.65);a(new THREE.CylinderGeometry(.34,.2,.2,6),1.15);a(new THREE.CylinderGeometry(.22,.22,.36,6),1.42,{col:hex('#ffb85a'),pat:5});for(let k=0;k<6;k++){const t=k/6*6.283;B.add(new THREE.BoxGeometry(.06,.38,.06),{col:stone,lw:.01,m:M(Math.sin(t)*.23,1.42,Math.cos(t)*.23)})}a(new THREE.ConeGeometry(.52,.36,6),1.78);a(new THREE.ConeGeometry(.45,.30,6),1.90,{col:[.86,.91,.98],pat:0});a(new THREE.SphereGeometry(.09,8,6),2.10);return pair(B.geo())}
const blob=(col,lw=.10)=>{const B=new Batch();B.add(new THREE.IcosahedronGeometry(1,3),{col:hex(col),pat:11,lw});return pair(B.geo())};
function spot(col,seed,R=1){const r=rng(seed),s=new THREE.Shape(),n=26,q=[...Array(n)].map((_,i)=>.74+.16*Math.sin(i/n*6.283*3+seed)+.18*r());for(let i=0;i<=n;i++){const a=i/n*6.283,d=q[i%n]*R;i?s.lineTo(Math.cos(a)*d,Math.sin(a)*d):s.moveTo(Math.cos(a)*d,Math.sin(a)*d)}const g=new THREE.ShapeGeometry(s).rotateX(-PI/2),B=new Batch();B.add(g,{col:hex(col),pat:5,lw:0});return pair(B.geo(),toon,false)}
export const LAN=[1.55,0,6.7],WALL=-7.6,ICE=[.38,0,.34];
export function setup(w){if(w.ft_)return;w.ft_=1;w.de=A.debris(w);w.fx.add(w.de.plate,w.de.ice,w.de.drop,w.de.blot);wall(w,WALL);w.wall.traverse(o=>0);w.lan=lantern();w.tea=new THREE.Group();w.teas=[...Array(16)].map(()=>{const b=blob('#d9953c',0);w.tea.add(b);return b});w.wet=spot('#7a4526',3);w.ice=spot('#c9ecf6',3);w.ice2=spot('#f2fcff',8,.42);w.S.add(w.lan,w.tea,w.wet,w.ice,w.ice2);w.L0=U.uLamp.value.map(q=>q.clone())}
const MOOD={dusk:{env:[.98,.80,.78],fog:'#c58d8c',tint:[.56,.49,.68],lamp:.7},red:{env:[1.0,.60,.54],fog:'#b0505a',tint:[.50,.38,.56],lamp:.5},night:{env:[.62,.67,.81],fog:'#6c80ae',tint:[.60,.59,.76],lamp:1},calm:{env:[1.04,.88,.80],fog:'#d8a79a',tint:[.60,.52,.68],lamp:.8}};
export function mood(w,n='dusk'){const m=MOOD[n];U.uEnv.value.set(...m.env);U.uFog.value.setRGB(...hex(m.fog));U.uTint.value.set(...m.tint);U.uGnd.value=0;w.bg.yard.visible=true;w.bg.field.visible=w.bg.lake.visible=false;U.uLamp.value.forEach((q,i)=>q.copy(w.L0[i]).setW(w.L0[i].w*m.lamp));U.uCrack.value=0;U.uPlow.value.set(99,0,0,0);U.uPlowX.value.set(9,9);U.uWash.value=0;U.uCr.value.forEach(c=>c.set(0,0,0));
  w.gu.g.visible=w.heroG.visible=w.rodG.visible=w.cup.visible=w.de.blot.visible=w.wet.visible=w.ice.visible=w.ice2.visible=false;w.fx.visible=w.wall.visible=true;w.hero.g.visible=true;w.lan.visible=true;mat4(w.lan,LAN,I);w.blocks.forEach(b=>mat4(b.g,b.c,I));w.teas.forEach(b=>b.visible=false);w.ovl=null}
export const I=[[1,0,0],[0,1,0],[0,0,1]],cr=(i,x,z,r)=>U.uCr.value[i].set(x,z,Math.max(0,r)),fx=(w,t,L)=>A.setFx(w,t,L);
export const teaAt=(w,i,p,r,st=1)=>{const b=w.teas[i];if(r<=0){b.visible=false;return}b.visible=true;mat4(b,p,I,[r/Math.sqrt(st),r*st,r/Math.sqrt(st)])};
export const spotAt=(m,p,r)=>{m.visible=r>.001;mat4(m,p,I,[r,1,r])};
// the middle of the wall flies apart; dir = the way the body was going
export function wallAt(w,t,dir=-1,J=[0,1.35,WALL],pw=1,fix=p=>p){const r=rng(17);for(const b of w.blocks){const a=r(),e=r(),d=r(),k=r(),D=sub(b.c,J),R=Math.hypot(D[0],D[1]),u=t-R*.013;if(u<=0){mat4(b.g,b.c,I);continue}
    const near=Math.exp(-R*.55),v=[D[0]*2.6+(a-.5)*2.4,1.6+D[1]*2.2+2.8*e*near,(1.6+6.2*near*(.5+.8*d))*pw];let T=u,y=b.c[1]+v[1]*u-4.9*u*u;const fl=.20;if(y<fl){T=(v[1]+Math.sqrt(v[1]*v[1]+19.6*(b.c[1]-fl)))/9.8;y=fl}const sl=T+(u>T?out((u-T)*6)/6*.8:0),an=(e-.5)*15*(T+(u>T?out((u-T)*8)/12:0));mat4(b.g,fix([b.c[0]+v[0]*sl,y,b.c[2]+dir*Math.min(v[2]*sl,4.8+D[0]*.3)]),axis([a-.5,k-.5,d-.5],an))}}
// ---- shots -------------------------------------------------------------------------
export const SC={},S=[];let cur=0;
export const shot=(name,n,o)=>{S.push({name,n,i0:cur,t0:cur/FPS,t1:(cur+n)/FPS,size:'',m:()=>0,...o});cur+=n};export const total=()=>cur;
export const cam=(p0,p1,t0,t1,m0,m1=m0,r0=0,r1=0,e=E)=>(w,u)=>{const k=e(u);W.setCam(w,mixv(p0,p1,k),mixv(t0,t1,k),mix(m0,m1,k),mix(r0,r1,k))};
// flying stone right in front of the lens shrinks away
function clearP(w){const I=w.de.plate.a,A=I.instanceMatrix.array,c=w.cam.position;for(let i=0;i<I.count;i++){const o=i*16,s=Math.hypot(A[o],A[o+1],A[o+2]);if(s<.002)continue;const d=Math.hypot(A[o+12]-c.x,A[o+13]-c.y,A[o+14]-c.z),k=ss(8,20,d/s);if(k<1)for(let j=0;j<12;j++)A[o+j]*=k}I.instanceMatrix.needsUpdate=true}
// the yard after the wall is gone; what fell in front of the lens lies on the far side
export const ruin=(w,near=1)=>wallAt(w,2.4,-1,[0,1.35,WALL],.92,p=>near&&p[2]<-8.9?[-1.75-Math.abs(p[0])*.7,p[1],p[2]]:p);
// ---- 2D
export function gring(w,ctx,c,R,wd,al=1,col='#fff6e6'){if(R<=0||al<=0)return;const P=[];for(let i=0;i<=60;i++){const a=i/60*6.283,p=W.project(w,[c[0]+Math.cos(a)*R,c[1],c[2]+Math.sin(a)*R]);P.push(p[2]<1?p:null)}ctx.save();ctx.globalAlpha=al;ctx.strokeStyle=col;ctx.lineWidth=wd*w.H/1080;ctx.beginPath();let on=0;for(const p of P){if(!p){on=0;continue}on?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);on=1}ctx.stroke();ctx.restore()}
export function sring(w,ctx,p,k,s=1){if(k<0||k>1)return;const[x,y]=W.project(w,p),q=w.H/1080*s;ctx.save();ctx.globalAlpha=1-k*k;ctx.strokeStyle='#fff6e0';for(const d of[0,.18]){const j=clamp(k-d);if(!j)continue;ctx.lineWidth=(18*(1-j)+1)*q;ctx.beginPath();ctx.ellipse(x,y,(60+520*Math.sqrt(j))*q*.5,(60+520*Math.sqrt(j))*q,0,0,7);ctx.stroke()}ctx.restore()}
export function caption(w,ctx,L,k,left){const q=w.H/1080,c=ctx;if(k<0)return;const s=k<1?1.32:k<2?1.12:k<3?.96:1,o=clamp(left/3);if(o<=0)return;c.save();c.globalAlpha=o;c.translate(w.W/2,w.H-128*q);c.scale(s*q,s*q);c.rotate(-.018);c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.font='132px Anton';let x=0;const full=L.map(l=>l[0]).join(' '),W0=c.measureText(full).width,sp=c.measureText(' ').width;x=-W0/2;for(const[tx,col]of L){const wd=c.measureText(tx).width;c.lineWidth=30;c.strokeStyle='#0d0a17';c.strokeText(tx,x+wd/2,0);c.fillStyle=col;c.fillText(tx,x+wd/2,0);x+=wd+sp}c.restore()}
const tmp=(w,n)=>w['_'+n]||(w['_'+n]=Object.assign(document.createElement('canvas'),{width:w.W,height:w.H}));
export function streak(w,ctx,dx,dy=0){const n=22,c=tmp(w,'st'),g=c.getContext('2d');g.globalAlpha=1;g.drawImage(ctx.canvas,0,0);for(let i=0;i<n;i++){const k=i/(n-1)-.5,X=dx*k,Y=dy*k;ctx.globalAlpha=1/(i+1);ctx.drawImage(c,X,Y);if(X>0)ctx.drawImage(c,0,0,2,w.H,0,0,X+1,w.H);else if(X<0)ctx.drawImage(c,w.W-2,0,2,w.H,w.W+X-1,0,-X+1,w.H);if(Y>0)ctx.drawImage(c,0,0,w.W,2,0,0,w.W,Y+1);else if(Y<0)ctx.drawImage(c,0,w.H-2,w.W,2,0,w.H+Y-1,w.W,-Y+1)}ctx.globalAlpha=1}
// ---- frame. shot options: sc scene, m(u,k)->scene time, cam(w,u,t,k), face, imp {at,g,prop} drawn contact, shake, shakeC, shakeT, wash, lines, gh [n,dt], smear [dir,len], whip, txt, post(w,ctx,t,u,k), mood, sh [x,y,z]
export const find=i=>S.find(q=>i<q.i0+q.n)||S[S.length-1];
function put(w,o,t,u,k){setup(w);mood(w,typeof o.mood==='function'?o.mood(u):o.mood);w.gWarn=0;SC[o.sc](w,t,o,u,k);W.face(w,typeof o.face==='function'?o.face(u,t):o.face||'calm',o.blink!=null&&Math.abs(k-o.blink)<2?1:0)}
export function pose(w,i){const o=find(i),k=i-o.i0,u=o.n>1?k/(o.n-1):0,t=o.m(u,k);put(w,o,t,u,k);return{o,k,u,t}}
export function frame(w,ctx,i,pass=1){const o=find(i),k=i-o.i0,u=o.n>1?k/(o.n-1):0,t0=o.m(u,k),gh=o.gh&&!(o.imp&&k<2)?o.gh:[1,0],acc=gh[0]>1?tmp(w,'gh'):null,ag=acc&&acc.getContext('2d');let t=t0;
  for(let j=gh[0]-1;j>=0;j--){t=t0-j*gh[1];put(w,o,t,u,k);o.cam(w,u,t,k);let sh=o.shakeC||0;if(o.shake)sh+=o.shake*Math.exp(-k/FPS*7);if(o.shakeT!=null&&t>=o.shakeT)sh+=(o.shakeK||1.4)*Math.exp(-(t-o.shakeT)*(o.shakeD||8));if(o.imp&&k>1)sh+=1.5;
    if(sh>.01){const r=rng(i*77);w.cam.position.x+=(r()-.5)*.045*sh;w.cam.position.y+=(r()-.5)*.045*sh;w.cam.rotateZ((r()-.5)*.022*sh)}if(o.whip&&k<4)w.cam.rotateY(Math.pow(1-k/4,2)*.8*o.whip);w.cam.updateMatrixWorld();
    const c=new THREE.Vector3();w.cam.getWorldDirection(c);A.clearLens(w);clearP(w);A.snowAt(w,i/FPS,[w.cam.position.x+c.x*3,0,w.cam.position.z+c.z*3],o.wind||.3);
    if(o.imp&&k<2){F.drawn(w,ctx,k,{g:o.imp.g?w[o.imp.g]:w.gu.g,at:o.imp.at(w),prop:o.imp.prop?w[o.imp.prop]:null});return o.name}
    if(o.wash)U.uWash.value=o.wash*Math.max(0,1-k/6);const L=5;W.draw(w,ctx,{pass,shC:o.sh||[0,0,w.cam.position.z+c.z*L],smear:o.smear?{dir:o.smear[0],len:o.smear[1],seed:(i%7)*1.3}:null});if(acc){ag.globalAlpha=j===gh[0]-1?1:.52;ag.drawImage(ctx.canvas,0,0)}}
  if(acc){ctx.globalAlpha=1;ctx.drawImage(acc,0,0)}
  if(o.whip&&k<3)streak(w,ctx,Math.pow(1-k/3,2)*620*w.H/1080*o.whip);const nx=S[S.indexOf(o)+1];if(nx?.whip&&k>=o.n-2)streak(w,ctx,(k===o.n-1?420:180)*w.H/1080*nx.whip);
  if(o.imp){const[x,y]=W.project(w,o.imp.at(w));star(w,ctx,x,y,(o.imp.r||120)+22*(k-2),5+k+o.i0);rays(w,ctx,i,x,y,.30,46,.85)}
  if(o.burst&&k<5){const[x,y]=W.project(w,o.burst(w));star(w,ctx,x,y,(o.br||120)-24*k,9+k+o.i0);if(k<3)rays(w,ctx,i,x,y,.36+.05*k,34,.7-.2*k)}
  if(o.post)o.post(w,ctx,t0,u,k);const l=typeof o.lines==='function'?o.lines(u,t0):o.lines;if(l===1)streaks(w,ctx,i);if(l===2)rays(w,ctx,i,w.W/2,w.H/2,.40,40,.6);if(o.txt)caption(w,ctx,o.txt,k-(o.txtAt||0),o.n-k);
  if(o.white!=null&&k>=o.n-o.white){ctx.globalAlpha=(k-o.n+o.white+1)/o.white;ctx.fillStyle='#fff8ec';ctx.fillRect(0,0,w.W,w.H);ctx.globalAlpha=1}return o.name}
