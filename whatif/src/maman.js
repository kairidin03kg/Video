// "Et si ta mère te cachait ta vraie force": shared core. Chapters live in src/maman/cN.js and are rendered one by one.
import * as W from './world.js'; import * as A from './anim.js'; import * as F from './film.js'; import * as M from './geo.js'; import * as S_ from './sets.js'; import * as Hr from './hair.js';
import {U,THREE,hex,Batch,pair,toon,ink,sdfGeo,Renderer} from './engine.js'; import {hero,HD,cup} from './cast.js';
const{add,sub,mul,norm,cross,dot,len,mix,mixv,clamp,ss,rng,axis,euler,mv,mm,I3,mesh,cap,ell,box}=M;
export const FPS=24;const CH=new URLSearchParams(location.search).get('ch')||'1';
export const lines=await(await fetch(`./maman/voice/${CH}/lines.json`)).json();const D=lines.map(l=>l.dur),f=x=>Math.round(x*FPS)/FPS;
const font=new FontFace('Anton','url(./node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2)');await font.load();document.fonts.add(font);
export const voice=[],events={},shots=[],sfx=[];export let frames=0;let cur=0;
export const K=u=>1-Math.pow(1-clamp(u),3),E=u=>{u=clamp(u);return u*u*(3-2*u)},out=x=>1-Math.exp(-Math.max(0,x));
const w={};// the world, filled by build()
// ---------------------------------------------------------------- people
const CAST={hero:{S:1,v:{face:0}},mum:{S:1.10,v:{coat:'#8f93a6',pants:'#4a4458',shoe:'#6e4636',hair:Hr.mum(),face:1,low:1.15}},samir:{S:.98,v:{shirt:'#e0a93f',pants:'#4c6a72',shoe:'#5f8f9c',hair:Hr.curly('#2a2230'),face:2,low:1.25}},hugo:{S:1.14,v:{shirt:'#4d6a55',pants:'#3a3148',shoe:'#8a5638',hair:Hr.spiky('#c9743f'),face:3,long:1,low:1.3}},
 k1:{S:.97,v:{shirt:'#7fa8b8',pants:'#5a5270',shoe:'#f4efe6',hair:Hr.pony('#a5683c'),face:4,low:1.6}},k2:{S:1.0,v:{shirt:'#8f7aa8',pants:'#3f4a66',shoe:'#c7d0dc',hair:Hr.side('#5a4030'),face:4,long:1,low:1.6}},k3:{S:.93,v:{shirt:'#d9c9a0',pants:'#5f7f78',shoe:'#8a5638',hair:Hr.bob('#2e2838'),face:4,low:1.6}},k4:{S:1.03,v:{shirt:'#6f9a86',pants:'#4a4458',shoe:'#e2b04a',hair:Hr.capHat('#4f7fb0','#3a5f8c'),face:4,low:1.6}},
 prof:{S:1.18,v:{shirt:'#3f7f86',pants:'#3f7f86',shoe:'#f4efe6',hair:Hr.side('#7a6a62'),face:5,long:1,low:1.3}},driver:{S:1.12,v:{shirt:'#5a6f96',pants:'#3a3148',shoe:'#3a3148',hair:Hr.capHat('#3f4a72','#2c2738','#b9b2ad'),face:5,long:1,low:1.3}},dad:{S:1.16,v:{shirt:'#5f7f9c',pants:'#6a5a4c',shoe:'#4a3a3a',hair:Hr.side('#4a3a34'),face:6,long:1,low:1.2}}};
export const act={};
function person(n){if(!act[n]){const c=CAST[n];if(c.v.coat)c.v.shirt=c.v.coat;const a=hero(c.v);a.S=c.S;a.n=n;a.g.scale.setScalar(c.S);act[n]=a;w.heroG.add(a.g)}return act[n]}
// put somebody somewhere. o is a pose from anim.js, p in metres; fc is a face name or face numbers
export function put(n,o,fc){const a=person(n),q={...o};if(q.p)q.p=mul(q.p,1/a.S);for(const s of['aL','aR'])if(q[s]?.wrist)q[s]={world:{wrist:mul(q[s].wrist,1/a.S),f:q[s].f,a:q[s].a,pole:q[s].pole},curl:q[s].curl};A.body(a,'h',q);if(q.grip)for(const s in q.grip)a.sk.fingers(s,q.grip[s]);a.update();a.g.visible=true;a.pose=q;if(fc)face(a,fc);return a}
export const at=(a,b,p)=>mul(a.sk.at(b,p),a.S),head=a=>mul(a.sk.B.head.p,a.S);
export const palm=(a,s,x=.055,n=.02)=>mul(a.sk.at('hand'+s,a.sk.f[s].P(x,0,n)),a.S);
// ---------------------------------------------------------------- faces: one cell each in a wide texture
const FN=7,FC=768,fk=[];
const FACE={...W.FACES,smile:{lid:.10,in:.01,up:.02,m:.11,bend:.045},tender:{lid:.30,in:.05,up:.02,m:.09,bend:.035},sad:{lid:.22,in:.10,up:.0,m:.085,bend:-.045},cry:{lid:.30,in:.12,up:.0,m:.09,bend:-.055,tear:1},yawn:{lid:1,in:.05,up:.08,m:.085,r:.135},laugh:{hap:1,in:0,up:.05,m:.15,sm:.15},grin:{lid:.15,in:-.02,up:.02,m:.15,sm:.085},mock:{lid:.35,in:-.06,up:.0,m:.15,sm:.10},strain:{lid:1,in:-.10,up:-.03,m:.12,teeth:.05},shout:{lid:.05,in:-.10,up:.0,m:.12,r:.11},scared:{lid:0,in:.11,up:.09,m:.07,r:.075,small:1},wowbig:{lid:0,in:.02,up:.11,m:.075,r:.10,small:1},puzzled:{lid:.10,in:.02,up:.03,m:.07,bend:-.012,tilt:.07},asleep:{lid:1,in:.03,up:.0,m:.05,bend:.01},cold:{lid:.30,in:-.03,up:-.02,m:.07,bend:-.02},happy:{hap:1,in:.02,up:.05,m:.12,bend:.06}};
const blendF=(a,b,t)=>{const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))o[k]=mix(a[k]||0,b[k]||0,t);if(o.hap)o.hap=t<.5?a.hap:b.hap;if(!a.r!==!b.r&&t>0&&t<1){if((o.r||0)<.02)o.r=0}return o};
export function face(a,e,x={}){if(typeof e==='string')e=FACE[e];if(Array.isArray(e)){const[p,q,t]=e;e=blendF({...FACE[p]},{...FACE[q]},t)}const id=CAST[a.n].v.face;e={...e,...x,...(a.fx||{})};const key=JSON.stringify(e)+a.n;if(fk[id]===key)return;fk[id]=key;const c=w.fg;
  c.setTransform(1,0,0,1,0,0);c.clearRect(id*FC,0,FC,FC);c.save();c.beginPath();c.rect(id*FC,0,FC,FC);c.clip();const h=FC/2;c.setTransform(h,0,0,-h,id*FC+h,h);const INK='#0d0a17';c.fillStyle=c.strokeStyle=INK;c.lineCap=c.lineJoin='round';const mum=a.n==='mum',lx=e.lx||0,ly=e.ly||0,lid=Math.max(e.lid||0,e.blink||0),z=e.small?.80:1;
  if(mum||e.blush){c.fillStyle='rgba(240,140,140,.38)';for(const s of[-1,1]){c.beginPath();c.ellipse(s*.43+lx*.6,-.12+ly*.6,.095,.055,0,0,7);c.fill()}c.fillStyle=INK}
  for(const s of[-1,1]){const x=s*.27+lx,y=.02+ly;
    if(e.hap){c.lineWidth=.042;c.beginPath();c.moveTo(x-.10,y-.03);c.quadraticCurveTo(x,y+.10,x+.10,y-.03);c.stroke()}
    else if(lid>.93){c.lineWidth=.038;c.beginPath();c.moveTo(x-.10,y-.01);c.quadraticCurveTo(x,y-.06,x+.10,y-.01);c.stroke();if(e.teeth){c.beginPath();c.moveTo(x-s*.10,y+.05);c.lineTo(x+s*.02,y-.02);c.stroke()}}
    else{if(e.small){c.lineWidth=.022;c.fillStyle='#fff';c.beginPath();c.ellipse(x,y,.125,.165,0,0,7);c.fill();c.stroke();c.fillStyle=INK}c.save();c.beginPath();c.rect(x-.2,y-.3,.4,.3+.135-.27*lid);c.clip();const px=x+lx*.25,py=y+ly*.25;c.beginPath();c.ellipse(px,py,.098*z*(e.small?.62:1),.135*z*(e.small?.62:1),0,0,7);c.fill();if(!e.small){c.fillStyle='#3a3558';c.beginPath();c.ellipse(px,py-.055,.066,.062,0,0,7);c.fill()}c.fillStyle='#fff';c.beginPath();c.ellipse(px-.026,py+.035-.06*lid,.036*z,.042*z,0,0,7);c.fill();if(e.tear){c.beginPath();c.ellipse(px+.03,py-.06,.026,.022,0,0,7);c.fill()}c.restore();c.fillStyle=INK;
      const ly2=y+.135-.27*lid,hw=.098*Math.sqrt(Math.max(.1,1-((ly2-y)/.135)**2))+.024;if(lid>.05||mum){c.lineWidth=.034;c.beginPath();c.moveTo(x-hw,ly2-.006);c.quadraticCurveTo(x,ly2+.018,x+hw,ly2-.006);c.stroke()}
      if(mum)for(const k of[0,1]){c.lineWidth=.022;c.beginPath();c.moveTo(x+s*hw*(1-.25*k),ly2+.004*k);c.lineTo(x+s*(hw*(1-.2*k)+.045),ly2+.035+.02*k);c.stroke()}
      if(lid>.3&&!mum){c.lineWidth=.011;c.globalAlpha=.5;c.beginPath();c.moveTo(x-.07,y-.185);c.quadraticCurveTo(x,y-.205,x+.07,y-.185);c.stroke();c.globalAlpha=1}}
    if(e.tear){c.fillStyle='#bfe0f5';c.strokeStyle='#5f86a6';c.lineWidth=.012;const q=((e.tear-1)%1+1)%1;c.beginPath();c.ellipse(x+s*.03,y-.19-.34*q,.026,.045,0,0,7);c.fill();c.stroke();c.fillStyle=c.strokeStyle=INK}
    const by=.255+(e.up||0)+ly*.7+(e.tilt||0)*s;c.lineWidth=mum?.034:.056;c.beginPath();c.moveTo(s*.135+lx*.8,by+(e.in||0));c.quadraticCurveTo(s*.27+lx*.8,by+.022,s*.41+lx*.8,by-(e.in||0)*.35-.012);c.stroke()}
  const my=-.23+ly*.8,mx=lx*.9,tk=e.talk||0;c.lineWidth=.040;c.beginPath();
  if(tk>.12){const r=.02+.075*tk;c.ellipse(mx,my-.01,(e.m||.09)*(.95-.25*tk),r,0,0,7);c.fill();if(r>.05){c.save();c.clip();c.fillStyle='#d9606a';c.beginPath();c.ellipse(mx,my-.02-r*.8,.06,r*.7,0,0,7);c.fill();c.restore()}}
  else if(e.sm>.02){c.moveTo(mx-e.m,my+.035);c.quadraticCurveTo(mx,my+.005,mx+e.m,my+.035);c.quadraticCurveTo(mx+e.m*.75,my-e.sm*1.15,mx,my-e.sm*1.15);c.quadraticCurveTo(mx-e.m*.75,my-e.sm*1.15,mx-e.m,my+.035);c.closePath();c.fill();c.save();c.clip();c.fillStyle='#fff';c.fillRect(mx-.3,my-.008,.6,.08);c.fillStyle='#e07078';c.beginPath();c.ellipse(mx,my-e.sm*1.25,e.m*.6,e.sm*.5,0,0,7);c.fill();c.restore();c.lineWidth=.026;c.stroke()}
  else if(e.teeth){c.rect(mx-e.m,my-e.teeth,e.m*2,e.teeth*2);c.fillStyle='#fff';c.fill();c.lineWidth=.028;c.stroke();c.lineWidth=.014;for(const k of[-.5,0,.5]){c.beginPath();c.moveTo(mx+e.m*k,my-e.teeth);c.lineTo(mx+e.m*k,my+e.teeth);c.stroke()}c.beginPath();c.moveTo(mx-e.m,my);c.lineTo(mx+e.m,my);c.stroke()}
  else if(e.r>.02){c.ellipse(mx,my-.03,e.m,e.r+.01,0,0,7);c.fill();if(e.r>.09){c.save();c.clip();c.fillStyle='#d9606a';c.beginPath();c.ellipse(mx,my-.03-e.r*.9,e.m*.8,e.r*.6,0,0,7);c.fill();c.restore()}}
  else{const b=e.bend||0;c.moveTo(mx-e.m,my+b);c.quadraticCurveTo(mx,my-b,mx+e.m,my+b);c.stroke()}
  if(a.n==='driver'){c.fillStyle='#b9b2ad';c.lineWidth=.020;for(const s of[-1,1]){c.beginPath();c.moveTo(mx,my+.105);c.quadraticCurveTo(mx+s*.12,my+.13,mx+s*.23,my+.015);c.quadraticCurveTo(mx+s*.11,my+.055,mx,my+.045);c.closePath();c.fill();c.stroke()}}
  if(a.n==='dad'){c.fillStyle='rgba(74,58,52,.35)';c.beginPath();c.ellipse(mx,my-.17,.17,.06,0,0,7);c.fill()}
  c.restore();w.ft.needsUpdate=true}
export const talk=(i,t)=>{const e=lines[i].env,k=(t-voice[i])*FPS;return k<0||k>=e.length?0:clamp(e[k|0]*1.25)};
export const blink=(loc,...a)=>a.some(x=>Math.abs(loc-x)<.065)?1:0;
// ---------------------------------------------------------------- the bag
const BC=hex('#2f7d84'),BD=hex('#235f68'),LE=hex('#a9683c');
function makeBag(){const m=mesh([box('x',[0,0,0],[.180,.225,.095],.055),box('x',[0,-.075,-.115],[.130,.105,.035],.030),box('x',[0,.150,-.055],[.176,.080,.065],.045)],{k:.006,cell:.0085,color:(x,y,z)=>y<-.19?mul(BD,.85):z<-.10&&y>-.02&&y<.005?BD:y>.075&&y<.092?BD:BC}),G=pair(sdfGeo(m,{lw:.009}));
  const B=new Batch(),T=(x,y,z,a=0,b=0,c=0)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(a,b,c)).setPosition(x,y,z);B.add(new THREE.TorusGeometry(.052,.012,8,20,Math.PI),{col:LE,lw:.006,m:T(0,.220,.045)});for(const x of[-.085,.085]){B.add(new THREE.BoxGeometry(.034,.20,.014),{col:LE,lw:.006,m:T(x,.04,-.128,.10)});B.add(new THREE.BoxGeometry(.046,.036,.018),{col:hex('#e2b04a'),lw:.005,m:T(x,-.03,-.155)})}B.add(new THREE.BoxGeometry(.10,.065,.006),{col:hex('#f4efe6'),lw:.005,m:T(0,-.095,-.152)});const e=pair(B.geo());G.add(e);
  const sp=(P,b)=>{const pr=[];for(const s of[-1,1])for(let i=0;i<P.length-1;i++)pr.push(cap('x',[s*P[i][0],P[i][1],P[i][2]],[s*P[i+1][0],P[i+1][1],P[i+1][2]],.0165));return pair(sdfGeo(mesh(pr,{k:.004,cell:.0065,color:()=>LE}),{lw:.006}))};
  const worn=sp([[.085,1.155,-.115],[.098,1.198,-.045],[.108,1.198,.02],[.112,1.150,.092],[.112,1.06,.122],[.122,.965,.110],[.142,.90,.055],[.150,.865,-.03],[.125,.835,-.12]]),loose=sp([[.085,.16,.09],[.10,.10,.16],[.105,-.02,.175],[.10,-.12,.15],[.085,-.18,.09]]);G.add(loose);return{g:G,worn,loose}}
export function wear(a){const R=a.sk.B.chest.R;W.mat4(w.bag.g,at(a,'chest',[0,.985,-.215]),R,[a.S,a.S,a.S]);W.mat4(w.bag.worn,mul(sub(a.sk.B.chest.p,mv(R,a.sk.o.chest)),a.S),R,[a.S,a.S,a.S]);w.bag.g.visible=w.bag.worn.visible=true;w.bag.loose.visible=false}
export function bagAt(p,R=I3,k=1){W.mat4(w.bag.g,p,R,[k,k,k]);w.bag.g.visible=w.bag.loose.visible=true;w.bag.worn.visible=false}
// hanging from a hand by the handle
export function bagIn(a,s,yaw=0,sw=0){const h=palm(a,s,.05,.022),R=euler(yaw,sw,0);bagAt(sub(h,mv(R,[0,.265,.045])),R);return h}
// ---------------------------------------------------------------- sets and light
export const MOOD={morning:{env:[1.04,1.0,.93],fog:'#cfe0e6',tint:[.66,.62,.80],sun:[.52,.62,.58],sky:1},room:{env:[1.03,.99,.93],fog:'#e9dcc4',tint:[.68,.62,.76],sun:[-.60,.66,-.30],sky:1},noon:{env:[1.05,1.02,.94],fog:'#cfe0e6',tint:[.64,.62,.82],sun:[.50,.72,.48],sky:1},evening:{env:[1.05,.84,.74],fog:'#e6b79a',tint:[.66,.54,.72],sun:[.70,.42,.55],sky:0},
 night:{env:[.62,.70,.92],fog:'#4a5a8a',tint:[.56,.56,.78],sun:[-.30,.72,.62],sky:0,lamp:[[1.05,.90,-2.0,.20]]},hall:{env:[1.0,.96,.90],fog:'#e9dcc4',tint:[.68,.62,.76],sun:[.35,.75,.56],sky:1},grey:{env:[.86,.90,1.0],fog:'#b9c6d6',tint:[.64,.66,.82],sun:[.45,.70,.55],sky:0},past:{env:[1.10,.92,.72],fog:'#f0d2a0',tint:[.74,.58,.62],sun:[-.5,.7,.5],sky:1},cold:{env:[.72,.78,.95],fog:'#6a7aa0',tint:[.58,.58,.78],sun:[-.55,.62,.55],sky:0}};
export function mood(n){const m=typeof n==='string'?MOOD[n]:n;U.uEnv.value.set(...m.env);U.uFog.value.setRGB(...hex(m.fog));U.uTint.value.set(...m.tint);U.uSky.value=m.sky||0;U.uSun.value.set(...m.sun).normalize();U.uFogK.value=m.fogK||.012;U.uLamp.value.forEach((q,i)=>{const l=m.lamp?.[i];l?q.set(...l):q.set(0,-99,0,0)});U.uGnd.value=0;U.uCrack.value=0;U.uPlow.value.set(99,0,0,0);U.uPlowX.value.set(9,9);U.uWash.value=0;U.uCr.value.forEach(c=>c.set(0,0,0))}
export const crack=(i,x,z,r)=>U.uCr.value[i].set(x,z,r);
export const set=n=>{if(!w.sets[n]){const g=w.sets[n]=S_[n]();w.bg.add(g)}w.sets[n].visible=true;return w.sets[n]};
export const prop=(n,make,moving=1)=>{if(!w.props[n]){const g=w.props[n]=make();(moving?w.heroG:w.bg).add(g)}w.props[n].visible=true;return w.props[n]};
export function busAt(x,z,roll,o={}){const b=prop('bus',()=>S_.bus());b.userData.x=x;W.mat4(b,[x,0,z],euler(o.yaw||0,o.pitch||0,0));W.mat4(b.body,[0,-.14+.03,0],mm(axis([1,0,0],roll),I3));b.wheels.forEach((g,i)=>{const p=g.userData.at,q=p[2]<0?clamp(-roll*2.2,0,.45):0;W.mat4(g,[p[0],-.14+.44*(1-q*.55),p[2]],mm(axis([0,0,1],o.spin||0),I3),[1+q*.35*0,1-q*.55*(o.spin?0:1),1+q*.5])});return b}
// a point given in the bus body's own space, in metres of the world
export const inBus=(b,p)=>{const v=new THREE.Vector3(...p).applyMatrix4(b.body.matrix).applyMatrix4(b.matrix);return[v.x,v.y,v.z]};
export function build(Wd,H){const S=new THREE.Scene();Object.assign(w,{S,R:new Renderer(Wd,H),W:Wd,H,sets:{},props:{}});w.bg=new THREE.Group();w.heroG=new THREE.Group();w.fx=new THREE.Group();w.rodG=new THREE.Group();w.gu={g:new THREE.Group()};w.cup=cup();w.sky=S_.skyDome();w.bg.add(w.sky);w.heroG.add(w.cup);
  const inst=(g,o,n,mat=toon,iw=true)=>{const B=new Batch();B.add(g,o);const q=B.geo(),a=new THREE.InstancedMesh(q,mat,n),b=iw?new THREE.InstancedMesh(q,ink,n):null;a.frustumCulled=false;const G=new THREE.Group();G.add(a);if(b){b.frustumCulled=false;b.instanceMatrix=a.instanceMatrix;b.userData.ink=1;G.add(b)}G.a=a;return G};
  w.puff=inst(new THREE.IcosahedronGeometry(1,4),{col:[.88,.92,.98],pat:13,lw:0},420,toon,false);w.shard=inst(new THREE.ConeGeometry(.35,2,4),{col:hex('#c98f5e'),flat:1,pat:11,lw:.004},110);w.flake=inst(new THREE.IcosahedronGeometry(.010,1),{col:[.97,.98,1],pat:5,lw:0},900,toon,false);w.flake.a.userData.noshadow=1;w.chunk=inst(new THREE.BoxGeometry(1,1,1),{col:[.45,.50,.62],lw:.008},14);
  w.de=A.debris(w);w.fx.add(w.puff,w.shard,w.flake,w.chunk,w.de.plate,w.de.ice,w.de.drop,w.de.blot);w.bag=makeBag();w.heroG.add(w.bag.g,w.bag.worn);S.add(w.bg,w.heroG,w.gu.g,w.rodG,w.fx);
  const c=document.createElement('canvas');c.width=FC*FN;c.height=FC;w.fg=c.getContext('2d');w.ft=new THREE.CanvasTexture(c);w.ft.colorSpace='';w.ft.anisotropy=8;w.ft.premultiplyAlpha=true;U.uFace.value=w.ft;U.uFaceN.value=FN;S_.signs(U);w.cam=new THREE.PerspectiveCamera(40,Wd/H,.03,900);person('hero');w.hero=act.hero;return w}
export const fx=(t,L)=>{w.fx.visible=true;w._fx=1;A.setFx(w,t,L)};
export const snow=(t,c,wind)=>{w._snow=1;w.fx.visible=true;A.snowAt(w,t,c,wind)};
export const cam=(p,tg,mm_=35,roll=0)=>{w.tg=tg;W.setCam(w,p,tg,mm_,roll)};
// ---------------------------------------------------------------- clock and shot list
export const say=(i,t)=>{voice[i]=t;return t+D[i]};export const end=i=>voice[i]+D[i];export const mid=(i,k)=>voice[i]+D[i]*k;
export const shot=(name,to,o)=>{to=f(to);if(to<=cur+.02)throw Error(`shot ${name} ends at ${to}, before ${cur}`);shots.push({name,t0:cur,t1:to,...o});cur=to};
export const cue=(t,n,db=0,o={})=>sfx.push({t,n,db,...o});
export const now=()=>cur;
const tmp=(n)=>w['_'+n]=w['_'+n]||Object.assign(document.createElement('canvas'),{width:w.W,height:w.H});
function streak(ctx,dx){const n=26,c=tmp('st'),g=c.getContext('2d');g.drawImage(ctx.canvas,0,0);for(let i=0;i<n;i++){const X=dx*(i/(n-1)-.5);ctx.globalAlpha=1/(i+1);ctx.drawImage(c,X,0);if(X>0)ctx.drawImage(c,0,0,2,w.H,0,0,X+1,w.H);else if(X<0)ctx.drawImage(c,w.W-2,0,2,w.H,w.W+X-1,0,-X+1,w.H)}ctx.globalAlpha=1}
function speed(c,mode,i){const r=rng(i*13+5),q=w.H/1080,Wd=w.W,H=w.H;c.save();if(mode===1)for(let j=0;j<22;j++){const y=r()*H,L=(260+r()*900)*q,x=r()*(Wd+L)-L,h=(1.5+r()*r()*7)*q;c.globalAlpha=.55+.4*r();if(Math.abs(y-H*.5)<H*.24&&x+L>Wd*.3&&x<Wd*.7)continue;F.ribbon(c,[0,.25,.5,.75,1].map(k=>[x+L*k,y+Math.sin(k*3+j)*2*q]),h,r()<.8?'#fff6e6':'#1b1a33')}
  else for(let j=0;j<46;j++){const a=r()*6.283,d=(.42+.25*r())*Wd,l=(.2+.4*r())*Wd,h=(3+r()*9)*q;c.globalAlpha=.5+.4*r();F.ribbon(c,[0,.33,.66,1].map(k=>[Wd/2+Math.cos(a)*(d+l*k),H/2+Math.sin(a)*(d+l*k)*.62]),h,'#fffaf0')}c.restore()}
// words on the picture: {x,y (0..1), size, col, a (angle)}; slams in over three frames
export function words(c,txt,loc,o={}){const q=w.H/1080,n=loc*FPS;if(n<0)return;const left=(o.len??99)-loc,al=clamp(left*FPS/3);if(al<=0)return;const k=n<1?1.4:n<2?1.16:n<3?.95:1;c.save();c.globalAlpha=al;c.translate((o.x??.5)*w.W,(o.y??.5)*w.H);c.scale(k*q,k*q);c.rotate(o.a??-.035);c.lineJoin='round';c.textAlign=o.al||'center';c.textBaseline='middle';const z=o.size||150;c.font=`${z}px Anton`;c.lineWidth=z*.18;c.strokeStyle='#0d0a17';c.strokeText(txt,0,0);c.fillStyle=o.col||'#fffaf0';c.fillText(txt,0,0);c.restore()}
const label=(c,[a,b],loc,L)=>{words(c,a,loc,{x:.05,y:.14,al:'left',size:150,len:L});if(b)words(c,b,loc-.125,{x:.052,y:.262,al:'left',size:92,col:'#ffc93f',len:L-.125})};
export function pose(i){const t=i/FPS+1e-6,s=shots.find(q=>t<q.t1)||shots[shots.length-1],loc=t-s.t0,u=clamp(loc/(s.t1-s.t0-1/FPS));
  for(const k in w.sets)w.sets[k].visible=false;for(const k in w.props)w.props[k].visible=false;for(const k in act){act[k].g.visible=false;act[k].fx=null}w.cup.visible=w.bag.g.visible=w.bag.worn.visible=false;w.heroG.visible=true;w._fx=w._snow=0;w.fx.visible=false;w.puff.visible=true;
  mood(s.mood);if(s.set)set(s.set);w.tg=[0,1,0];s.go?.(t,loc,u);if(s.cam){const q=s.cam(u,loc,t);cam(...q)}return{t,s,loc,u}}
export function frame(_,ctx,i,pass=1){const{t,s,loc,u}=pose(i),q=w.H/1080;if(!w._fx)A.setFx(w,0,[]);if(!w._snow)w.flake.visible=false;else w.flake.visible=true;
  const whip=s.whip&&loc*FPS<4?1-loc*FPS/4:0,nx=shots[shots.indexOf(s)+1],left=Math.round((s.t1-t)*FPS),wo=nx?.whip&&left<=2?(3-left)/3:0;let sh=s.shakeC||0;for(const[a,k]of s.shake||[]){const e=t-a;if(e>=0)sh+=k*Math.exp(-e*7)}
  if(sh>.01){const r=rng(i*77);w.cam.position.x+=(r()-.5)*.045*sh;w.cam.position.y+=(r()-.5)*.045*sh;w.cam.rotateZ((r()-.5)*.022*sh)}const k=whip*whip*.9-wo*.35;if(k)w.cam.rotateY(k);w.cam.updateMatrixWorld();A.clearLens(w);
  if(s.black!=null&&loc>=s.black){ctx.fillStyle='#07060c';ctx.fillRect(0,0,w.W,w.H)}
  else{const c=w.cam.position,d=[w.tg[0]-c.x,0,w.tg[2]-c.z],L=Math.hypot(d[0],d[2])||1,m=Math.min(1,(s.shD||7)/L);W.draw(w,ctx,{pass,shC:s.shC||[c.x+d[0]*m,0,c.z+d[2]*m],smear:s.smear?{dir:s.smear[0],len:s.smear[1],seed:(i%7)*1.3}:null})}
  if(whip||wo)streak(ctx,(whip?whip*whip*520:wo*wo*420)*q);if(s.lines)speed(ctx,s.lines,i);if(s.label)label(ctx,s.label,loc,Math.min(2.0,s.t1-s.t0));s.over?.(ctx,t,loc,u);
  if(s.flash&&loc<3/FPS){ctx.globalAlpha=1-loc*FPS/3;ctx.fillStyle='#fffaf0';ctx.fillRect(0,0,w.W,w.H);ctx.globalAlpha=1}
  if(s.fade){const a=clamp((s.fade-(s.t1-t))/s.fade);if(a>0){ctx.globalAlpha=a;ctx.fillStyle='#07060c';ctx.fillRect(0,0,w.W,w.H);ctx.globalAlpha=1}}if(s.fadeIn&&loc<s.fadeIn){ctx.globalAlpha=1-loc/s.fadeIn;ctx.fillStyle='#07060c';ctx.fillRect(0,0,w.W,w.H);ctx.globalAlpha=1}return s.name}
export{w,W,A,F,M,U,THREE,hex,Batch,pair,S_,D,f,FACE};
export async function chapter(){await import(`./maman/c${CH}.js`);frames=Math.round(cur*FPS)}
