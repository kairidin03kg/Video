// One punch, after the seven rules of the anime-fight skill. Everything is a function of s = scene seconds from the contact.
import * as W from './world.js'; import * as F from './film.js'; import * as A from './anim.js'; import {U,THREE,hex,Batch,pair} from './engine.js'; import {GD,HD} from './cast.js';
import {add,sub,mul,norm,cross,dot,len,mix,mixv,clamp,ss,rng,axis,euler,mv,mm} from './geo.js'; import {mat4} from './world.js';
export const FPS=24;const f=1/FPS;export const FIST=[1.35,1.4,1.4,1.4,1.0],OPEN=[.15,.12,.12,.18,.1];
const E=u=>u*u*(3-2*u),K=u=>1-Math.pow(1-u,3),out=x=>1-Math.exp(-x);
// a track: [[time, value, ease]...]; the ease belongs to the way INTO that key
export const EA={s:E,in:u=>u*u*u,out:K,lin:u=>u,back:u=>{const c=1.9;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)}};
export const tr=(s,k)=>{if(s<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(s<k[i][0]){const u=EA[k[i][2]||'s']((s-k[i-1][0])/(k[i][0]-k[i-1][0]));return Array.isArray(k[i][1])?mixv(k[i-1][1],k[i][1],u):mix(k[i-1][1],k[i][1],u)}return k[k.length-1][1]};
const GZ=1.98,WZ=7.6,HOP=.10,CR=.445,CW=.395;// where the guardian stands, the wall, when his feet leave, when he slows down, when his head meets the wall
// ---- hero: foot, hip, shoulder, fist - each starts later than the one before (rule 3)
const LF=[[-1.12,[.095,.06,-.02]],[-.98,[.13,.17,-.22]],[-.87,[.14,.06,-.36],'in'],[-.15,[.14,.06,-.36]],[-.03,[.12,.135,-.30]],[.25,[.12,.15,-.27]],[1.45,[.12,.15,-.27]],[1.75,[.12,.06,-.10]]];
const LP=[[-1.12,0],[-1.0,.5],[-.87,0,'in'],[-.15,0],[-.03,.85],[1.45,.85],[1.75,0]];const LYW=[[-.87,.15],[-.70,.75],[-.15,.75],[-.03,.05],[1.6,.05]];
const RF=[[-.55,[-.10,.06,.06]],[-.17,[-.10,.10,.10]],[-.06,[-.11,.10,.30],'in'],[-.03,[-.11,.06,.33]]];
const PEL=[[-1.1,[0,.786,0]],[-.80,[.01,.755,-.10]],[-.34,[.02,.655,-.21]],[-.17,[.02,.645,-.22]],[0,[0,.745,.12],'in'],[.12,[0,.775,.17],'out'],[1.45,[0,.760,.16]],[1.75,[0,.780,.12]]];
const PY=[[-.85,0],[-.34,.72],[-.17,.76],[-.055,-.50],[0,-.62],[.12,-.72,'out'],[1.45,-.70],[1.75,-.15]];
const CY=[[-.85,0],[-.32,1.18],[-.125,1.24],[-.0417,-.30,'lin'],[0,-.98,'lin'],[.12,-1.22,'out'],[1.45,-1.2],[1.75,-.1]];
const CP=[[-1.6,-.02],[-.85,.0],[-.32,.10],[-.10,.12],[0,.10,'in'],[.12,-.04,'out'],[1.45,-.02],[1.75,.10]];
const CRl=[[-.85,0],[-.32,-.10],[-.095,-.12],[0,.22,'in'],[.12,.26],[1.45,.24],[1.75,0]];
const FL=[[-.90,[.27,.67,.03]],[-.60,[.30,.86,-.40]],[-.32,[.33,1.10,-.74]],[-.0833,[.33,1.10,-.78]],[0,null,'in']];
const FR=[[-1.0,[-.27,.67,.03]],[-.60,[-.20,1.02,.26]],[-.32,[-.05,1.20,.30]],[-.12,[-.05,1.20,.30]],[0,[-.30,.98,-.02],'in'],[.14,[-.34,.95,-.10]],[1.45,[-.34,.95,-.06]],[1.75,[-.25,.70,.10]]];
export const HIT=[.05,1.575,.70];// the jaw at the moment of contact
function hero(w,s){const h=w.hero,sk=h.sk,I=HD;w.cup.visible=false;const br=s<-.9?Math.sin(s*2.2)*.004:0,shk=s>1.70?Math.sin((s-1.70)*39)*Math.exp(-(s-1.70)*.7):0;
  const up=norm([.0,.62,.78]),fistEnd=sub(HIT,mul(up,.105));let wl;const last=FL[FL.length-2];
  if(s<=last[0])wl=tr(s,FL.slice(0,-1));else if(s<0){const u=(s-last[0])/-last[0];wl=add(mixv(last[1],fistEnd,u<.5?u*1.16:mix(.58,1,(u-.5)*2)),[.20*Math.sin(u*3.14),-.20*Math.sin(u*3.14),0])}else{const e=add(fistEnd,mul(norm([-.10,.75,.45]),.17*out(s*16)));wl=s<1.45?e:tr(s,[[1.45,e],[1.68,[.17,1.03,.44]]])}
  if(s>1.60)wl=add(wl,[.02*shk,.045*shk,0]);
  const go=s<-.45?0:ss(-.45,-.3,s),look=tr(s,[[-2.1,.0],[-1.6,-.42],[-.6,-.38],[-.2,-.30],[0,-.42],[.3,-.35],[.9,-.12],[1.55,-.05],[1.72,.30]]);
  const pre={pelvis:add(tr(s,PEL),[0,br,0]),pelvisR:euler(tr(s,PY),.02),chestR:euler(tr(s,CY),tr(s,CP),tr(s,CRl)),headR:euler(tr(s,[[-1.6,.62],[-1.36,.95],[-1.1,.95],[-.7,.62],[-.15,.55],[0,.62],[.5,.62],[1.45,.35],[1.70,.40]]),look,0)};
  const lf=tr(s,LF),rf=tr(s,RF),rp=s>-.17&&s<-.05?-.25:0;pre.legL={ankle:lf,R:euler(tr(s,LYW),tr(s,LP)),pole:[.25+.5*tr(s,LYW),0,1]};pre.legR={ankle:rf,R:euler(-.12,rp),pole:[-.14,0,1]};
  const cur=(a,b,u)=>a.map((x,i)=>mix(x,b[i],u)),cl=s<1.5?cur([.42,.46,.52,.58,.35],FIST,ss(-.95,-.62,s)):cur(FIST,OPEN,ss(1.5,1.64,s)),poleL=mixv([.5,-.1,-1],[.75,.35,-.55],ss(-.9,-.4,s)),pL=s>-.02?[.6,-.8,-.1]:poleL;
  const fw=s<-.9?[.12,-1,.14]:s>1.5?[-.30,.35+.75*shk,.6]:up;pre.armL={wrist:wl,f:norm(fw),a:s<-.9?[-.15,.12,1]:s>1.5?[-.7,.6,-.3]:[0,1,-.4],pole:pL,curl:cl};
  pre.armR={wrist:add(tr(s,FR),[0,br,0]),f:norm(s<-.95?[-.12,-1,.14]:mixv([-.12,-1,.14],[.15,.75,.6],tr(s,[[-.95,0],[-.5,1],[-.1,1],[0,.55],[1.5,.55],[1.75,0]]))),a:[.15,.5,.8],pole:s>-.05&&s<1.5?[-.7,-.1,-1]:[-.55,-.5,-.6],curl:cur([.42,.46,.52,.58,.35],FIST,tr(s,[[-.9,0],[-.6,1],[1.5,1],[1.8,.2]]))};
  sk.solve(pre);// a punch keeps the wrist straight: the hand follows the forearm
  if(s>-.75&&s<1.5){const d=mv(sk.B.farmL.R,sk.f.L.f);pre.armL.f=norm(mixv(pre.armL.f,d,s>-.02?1:.92));sk.solve(pre);if(s>=-.0001){const k=sk.at('handL',sk.f.L.P(.105,0,0));w.knuckle=k}}
  w.hWarn=sk.warn;w.fist=sk.at('handL',sk.f.L.P(.05,0,0));h.update();return h}
// ---- guardian: the head goes first, then the chest and arms, the feet last (rule 5)
const kL=GD.th+GD.sh,kA=GD.ua+GD.fa,fx=.43,ah=.134;
function flight(q){const y0=1.30,z0=GZ+.16;if(q<HOP)return[0,y0,z0];const v=[.0,2.9,12.6],T=CR-HOP,u=q-HOP;if(q<=CR)return[v[0]*u,y0+v[1]*u-4.9*u*u,z0+v[2]*u];
  const a=[0,y0+v[1]*T-4.9*T*T,z0+v[2]*T],r=q-CR,vy=1.5,fl=.62,TL=(vy+Math.sqrt(vy*vy+19.6*(a[1]-fl)))/9.8,g=Math.min(r,TL),sl=r>TL?1.25*out((r-TL)*4.2):0;return[2.7*g+.35*sl,Math.max(fl,a[1]+vy*g-4.9*g*g),a[2]+5.2*g+sl]}
function guard(w,s){const g=w.gu,sk=g.sk;g.g.visible=true;const b=EA.back(clamp((s+2.12)/.52))*(s>-2.12?1:0),q=Math.max(0,s),hd=ss(0,.055,q),ch=ss(.03,.17,q),ar=ss(.05,.20,q),leg=ss(.17,.32,q),rot=-1.42*ss(HOP-.02,CR-.04,q),fl=.5+.5*Math.sin(q*17);
  const br=Math.sin(s*2.6)*.012*(q?0:1),lean=mix(mix(.06,1.0,b)+br,-.42,ch),hk=mix(mix(.965,.80,b),.95,ss(.06,.2,q)),l0=[mix(.12,.34,b),0,0,.10],r0=[mix(-.10,-.22,b),0,0,.10];
  const down=(o,x,y,z)=>[x,-y*Math.cos(o)-z*Math.sin(o)*-1,y*Math.sin(o)*1+z*Math.cos(o)*1];
  const hang=m=>{const d=down(lean,.16,.80,-.10+.05*m);return{w:d,f:norm(down(lean,.05,1,.15)),a:[-.2,.3,1],curl:[.8,.9,.95,.95,.6]}},fling=m=>({w:[.50,-.08-.20*fl*(m>0?1:.6),.66+.1*fl],f:[.25,.15,.95],a:[0,.9,-.1],curl:[.25,.3,.35,.35,.2],pole:[.5,-.4,-.8]});
  const mA=(a,b,u)=>({w:mixv(a.w,b.w,u),f:norm(mixv(a.f,b.f,u)),a:mixv(a.a,b.a,u),curl:a.curl.map((x,i)=>mix(x,b.curl[i],u)),pole:mixv(a.pole||[.35,-.1,-1],b.pole||[.35,-.1,-1],u)});
  const R0=mm(euler(Math.PI),euler(0,rot)),hj=ah+kL*hk+.04*GD.s,fly=q>HOP;const c0=[0,hj,GZ+.16*mix(b,1,ss(0,.1,q))],c=fly?add(flight(q),[0,(c0[1]-1.30)*(1-ss(HOP,HOP+.12,q)),0]):c0;
  const o={R0,p:sub(c,mv(R0,[0,hj,0])),hk,lean,head:[mix(-(.55+.25*ss(-1.6,-1.36,s)*(1-ss(-1.13,-.9,s)))*b,.42,hd),mix(mix(.10,.10,b)+br*2,-1.02,hd)*(1-.55*ss(.2,.45,q)),mix(0,.24,hd)],twist:-.30*ch*(1-ss(.2,.5,q)),lL:mix3(l0,[.60-.22*fl,.30,-.5,.05],leg),lR:mix3(r0,[.36+.22*fl,.20,-.4,.05],leg),aL:mA(hang(1),fling(1),ar),aR:mA(hang(-1),fling(-1),ar)};
  const r=A.body(g,'g',o);// feet stay where they stood until the legs are pulled straight
  for(const[S,m,l]of[['L',1,l0],['R',-1,r0]]){const G0=[-m*(fx+.10*kL),ah+(fly?.10*ss(HOP,.2,q):0),GZ-l[0]*kL],u=ss(.17,.30,q);if(u<1)r.pre['leg'+S]={ankle:mixv(G0,r.pre['leg'+S].ankle,u),R:mm(euler(Math.PI),euler(m*.16,-.55*ss(HOP,.24,q))),pole:mv(euler(Math.PI),[m*.3,0,1])}}
  sk.solve(r.pre);sk.warn&&(w.gWarn=sk.warn);g.update();w.jaw=sk.at('head',add(sk.o.head,[0,-.20*GD.s,.20*GD.s]));w.gHead=sk.B.head.p;w.gPel=c;return g}
const mix3=(a,b,u)=>a.map((x,i)=>mix(x,b[i]??0,u));
// ---- the wall: the middle is made of loose blocks (rule 6)
const BW=.92,BH=.42,ROW=6;
export function wall(w,Z=WZ){const r=rng(3),st=new Batch(),G=new THREE.Group(),L=[],col=['#8189a4','#767e9a','#8c94ae','#6f7692'].map(hex);const T=(x,y,z,a=0)=>new THREE.Matrix4().makeRotationY(a).setPosition(x,y,z);
  for(let j=0;j<ROW;j++)for(let i=-8;i<=8;i++){const x=(i+(j%2?.5:0))*BW;if(Math.abs(x)>7)continue;const c=[x,(j+.5)*BH,Z],dyn=Math.abs(x)<1.75-(j===0?.6:0)+(j%2?.2:0),sz=[BW-.03,BH-.025,.52+r()*.06],cl=col[r()*4|0];
      if(!dyn)st.add(new THREE.BoxGeometry(...sz),{col:cl,pat:2,lw:.012,m:T(...c)});else{const B=new Batch();B.add(new THREE.BoxGeometry(...sz),{col:cl,pat:2,lw:.012});const g=pair(B.geo());G.add(g);L.push({g,c,h:sz[1]/2})}}
  for(let i=-7;i<=7;i++){const x=i*1.0,c=[x,ROW*BH+.10,Z],dyn=Math.abs(x)<1.6,B=dyn?new Batch():st,m=dyn?new THREE.Matrix4():T(...c),up=new THREE.Matrix4().makeTranslation(0,.13,0);B.add(new THREE.BoxGeometry(.97,.18,.82),{col:hex('#53628c'),lw:.012,pat:2,m});B.add(new THREE.BoxGeometry(.93,.09,.76),{col:[.86,.91,.98],lw:.010,m:m.clone().multiply(up)});if(dyn){const g=pair(B.geo());G.add(g);L.push({g,c,h:.13})}}
  G.add(pair(st.geo()));w.wall=G;w.blocks=L;w.S.add(G)}
function wallAt(w,s){const r=rng(17),I=[0,1.45,WZ];for(const b of w.blocks){const a=r(),e=r(),d=r(),k=r(),D=sub(b.c,I),R=Math.hypot(D[0],D[1]),t=s-CW-R*.013;if(t<=0){mat4(b.g,b.c,[[1,0,0],[0,1,0],[0,0,1]]);continue}
    const near=Math.exp(-R*.55),v=[D[0]*2.6+(a-.5)*2.4,1.6+D[1]*2.2+2.8*e*near,1.6+6.6*near*(.5+.8*d)];let T=t,y=b.c[1]+v[1]*t-4.9*t*t;const fl=.20;if(y<fl){T=(v[1]+Math.sqrt(v[1]*v[1]+19.6*(b.c[1]-fl)))/9.8;y=fl}const sl=T+(t>T?out((t-T)*6)/6*.8:0),an=(e-.5)*15*(T+(t>T?out((t-T)*8)/12:0));mat4(b.g,[b.c[0]+v[0]*sl,y,Math.min(b.c[2]+v[2]*sl,12.4+D[0]*.3)],axis([a-.5,k-.5,d-.5],an))}}
// ---- dust, stones, cracks
function dust(w,s){const cr=(i,x,z,r)=>U.uCr.value[i].set(x,z,r);cr(0,.14,-.33,s>-.87?.55*out((s+.87)*20)+.30*ss(-.75,-.35,s):0);cr(1,-.10,.35,s>-.04?1.25*out((s+.04)*26):0);cr(2,.42,GZ+.1,s>HOP?.9*out((s-HOP)*20):0);cr(3,-.42,GZ+.1,s>HOP?.9*out((s-HOP)*20):0);const L=flight(CR+.55);cr(4,L[0],L[2],s>CR+.40?2.2*out((s-CR-.40)*12):0);
  A.setFx(w,s,[{k:'puff',t:-.87,p:[.14,.0,-.36],n:16,r:.34,s:.014,life:.7,seed:2},{k:'plate',t:-.87,p:[.14,.02,-.40],n:9,v:.8,up:1.3,d:[.3,0,-.5],s:.018,r0:.2,life:1,seed:4},{k:'puff',t:-.70,p:[.14,.0,-.40],n:14,r:.26,s:.013,life:.6,d:[0,.1,-.3],seed:12},
    {k:'puff',t:-.03,p:[0,0,.35],n:80,r:1.5,r0:.35,s:.12,h:.22,life:.9,seed:5},{k:'plate',t:-.03,p:[-.05,.02,.32],n:20,v:1.7,up:2.6,s:.06,r0:.35,life:2,seed:6},{k:'puff',t:0,p:HIT,n:34,r:.55,r0:.05,s:.075,h:.5,life:.5,d:[0,.4,.4],seed:7},{k:'shard',t:.0,p:HIT,n:60,v:2.4,up:3.6,s:.022,d:[0,1.2,2.6],r0:.12,life:1.4,seed:8},
    {k:'puff',t:HOP,p:[0,0,GZ],n:60,r:1.0,r0:.4,s:.16,d:[0,.2,1.8],life:.8,seed:9},{k:'plate',t:HOP,p:[0,.02,GZ],n:26,v:1.8,up:3.2,d:[0,.4,2.4],s:.085,r0:.5,life:2,seed:10},
    {k:'puff',t:CW,p:[0,1.2,WZ+.2],n:46,r:2.0,r0:.4,s:.19,h:.7,d:[0,.3,1.6],life:.62,seed:21},{k:'puff',t:CW+.02,p:[0,.05,WZ+.3],n:60,r:3.2,r0:1.2,s:.17,h:.25,life:1.3,seed:24},{k:'plate',t:CW,p:[0,1.35,WZ+.2],n:80,v:3.0,up:3.6,d:[0,.4,5.5],s:.12,r0:1.0,life:2.4,seed:22},{k:'puff',t:CR+.42,p:[L[0],0,L[2]],n:60,r:1.9,r0:.5,s:.26,life:1.2,seed:23}])}
// ---- shots: n frames, m(i,u) scene time, cam
const S=[];let cur=0;const shot=(name,n,o)=>{S.push({name,n,i0:cur,t0:cur*f,t1:(cur+n)*f,size:o.size||'',...o});cur+=n};const at=(a,b)=>u=>mix(a,b,u);
const cam=(p0,p1,t0,t1,m0,m1=m0,r0=0,r1=0,e=E)=>(w,u)=>{const k=e(u);W.setCam(w,mixv(p0,p1,k),mixv(t0,t1,k),mix(m0,m1,k),mix(r0,r1,k))};
shot('loom',18,{size:'wide side',m:at(-2.2,-1.36),face:'bored',cam:cam([4.5,.55,-.55],[3.7,.70,-.35],[0,1.45,1.15],[0,1.20,.85],25,29,.04,.0)});
shot('stare',9,{size:'close',m:at(-1.36,-1.13),face:u=>u<.45?'bored':'angry',cam:cam([2.25,1.28,.12],[1.95,1.33,.10],[.0,1.66,.45],[.0,1.63,.41],31,34,.05,.02)});
shot('shoe',9,{size:'extreme close',m:at(-1.02,-.62),face:'angry',cam:cam([.86,.13,-.86],[.76,.10,-.74],[.10,.09,-.26],[.12,.07,-.30],30,34,.06,.02),shakeAt:-.87,sh:1.1});
shot('wind',14,{size:'medium low',m:at(-.66,-.105),face:'angry',cam:cam([2.25,.62,.95],[1.85,.74,.80],[.02,1.06,-.42],[.02,1.10,-.40],27,30,.02,-.06),lines:u=>u>.62?2:0});
shot('strike',2,{size:'side',m:(u,i)=>[-.0833,-.0417][i],face:'angry',side:1,smear:1});
shot('stop',4,{size:'side',m:()=>.0001,face:'angry',side:1,stop:1});
shot('sell',14,{size:'side slow',m:u=>.0001+.245*Math.pow(u,1.25),face:'angry',side:1,shake:1.7,burst:1});
shot('fly',7,{size:'wide side',m:at(.25,CW-.008),face:'angry',cam:(w,u)=>{const z=w.gPel[2];W.setCam(w,[5.4,.85,z-1.0+.4*u],[0,1.75,z+.10],23,.08)},lines:()=>1,shakeC:.6});
shot('wall',23,{size:'wide low',m:(u,i)=>CW-.006+i*f*(i<5?.5:1)-(i<5?0:5*f*.5),face:'angry',cam:cam([-1.75,1.05,17.6],[-1.15,1.45,15.6],[.35,1.50,WZ],[.25,1.15,WZ],32,33,-.05,.02),shake:2.4,flash:2});
shot('ouch',24,{size:'medium',m:at(1.40,2.36),face:u=>u<.30?'angry':u<.44?'wow':'worried',cam:cam([1.75,1.10,1.95],[1.45,1.18,1.75],[.02,1.20,.18],[.02,1.24,.16],30,33,.03,0)});
export const shots=S,frames=cur;const fr=n=>S.find(q=>q.name===n).i0*f;
export const voice=[],events={shoe:fr('shoe')+(-.87+1.02)/.40*9*f,wind:fr('wind'),strike:fr('strike'),hit:fr('stop'),sell:fr('sell'),fly:fr('fly'),wall:fr('wall')+.02,land:fr('wall')+.60,ouch:fr('ouch')+.30/.96,end:cur*f};
// ---- picture
function setup(w){if(w.pn)return;w.pn=1;w.de=A.debris(w);w.fx.add(w.de.plate,w.de.ice,w.de.drop,w.de.blot);wall(w);w.L0=U.uLamp.value.map(q=>q.clone())}
function mood(w){U.uEnv.value.set(.98,.80,.78);U.uFog.value.setRGB(...hex('#c58d8c'));U.uTint.value.set(.56,.49,.68);U.uGnd.value=0;w.bg.yard.visible=true;w.bg.field.visible=w.bg.lake.visible=false;U.uLamp.value.forEach((q,i)=>q.copy(w.L0[i]).setW(w.L0[i].w*.7));U.uCrack.value=0;U.uPlow.value.set(99,0,0,0);U.uPlowX.value.set(9,9);U.uWash.value=0;U.uCr.value.forEach(c=>c.set(0,0,0));
  w.gu.g.visible=w.heroG.visible=w.fx.visible=true;w.rodG.visible=w.cup.visible=w.de.blot.visible=false}
export function rays(w,ctx,i,x,y,r0,n=54,al=.8){const r=rng(i*13+5),q=w.H/1080,c=ctx;c.save();c.globalAlpha=al;for(let j=0;j<n;j++){const a=r()*6.283,d=(r0+.18*r())*w.W,L=(.25+.6*r())*w.W,wd=(3+r()*r()*20)*q,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.72;c.fillStyle=r()<.72?'#fff6e6':'#1b1a33';c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*L-Math.sin(a)*wd,Y+Math.sin(a)*L+Math.cos(a)*wd);c.lineTo(X+Math.cos(a)*L+Math.sin(a)*wd,Y+Math.sin(a)*L-Math.cos(a)*wd);c.fill()}c.restore()}
export function streaks(w,ctx,i){const r=rng(i*13+5),q=w.H/1080;ctx.save();for(let j=0;j<24;j++){const y=r()*w.H,L=(300+r()*1000)*q,x=r()*(w.W+L)-L,h=(1.5+r()*r()*8)*q;ctx.globalAlpha=.55+.4*r();if(Math.abs(y-w.H*.5)<w.H*.26&&x+L>w.W*.25&&x<w.W*.75)continue;F.ribbon(ctx,[0,.25,.5,.75,1].map(k=>[x+L*k,y]),h,r()<.8?'#fff6e6':'#1b1a33')}ctx.restore()}
// the way of the fist, drawn as one torn stroke: the eye fills in the rest (rule 2)
function trail(w,ctx,s){const q=w.H/1080,n=20;hero(w,-.0833);const a=w.fist;hero(w,s);const b=w.fist,P=[];for(let i=0;i<=n;i++){const u=i/n*.93;P.push(W.project(w,add(mixv(a,b,u),[.10*Math.sin(u*3.14),-.17*Math.sin(u*3.14),0])))}const c=ctx;
  for(const[wd,o,col]of[[62,0,'#0d0a17'],[54,0,'#fff6d6'],[24,.22,'#ffc65e']]){const A=[],B=[];for(let i=0;i<=n;i++){const p=P[Math.max(0,i-1)],r=P[Math.min(n,i+1)],l=Math.hypot(r[0]-p[0],r[1]-p[1])||1,k=wd*q*.5*Math.pow(clamp((i/n-o)/(1-o)),.75);A.push([P[i][0]-(r[1]-p[1])/l*k,P[i][1]+(r[0]-p[0])/l*k]);B.push([P[i][0]+(r[1]-p[1])/l*k,P[i][1]-(r[0]-p[0])/l*k])}c.fillStyle=col;c.beginPath();A.concat(B.reverse()).forEach(x=>c.lineTo(...x));c.closePath();c.fill()}}
export function star(w,ctx,x,y,R,seed){const s=rng(seed),q=w.H/1080,c=ctx;for(const[k,fs,st,lw]of[[1,'#fffaf0','#0d0a17',9],[.58,'#ffcf5a','#0d0a17',0]]){c.beginPath();const z=rng(seed);for(let i=0;i<18;i++){const a=i/18*6.283+.2,d=(i%2?R*.42:R*(.72+.55*z()))*q*k;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.closePath();c.fillStyle=fs;if(lw){c.lineWidth=lw*q;c.lineJoin='miter';c.strokeStyle=st;c.stroke()}c.fill()}}
const SIDE=(w,u)=>W.setCam(w,[4.1+.5*u,.95,.35+.35*u],[0,1.36+.42*u,.92+.55*u],26-2.5*u,.03-.05*u);
export function state(w,s){setup(w);mood(w);w.gWarn=0;guard(w,s);wallAt(w,s);dust(w,s);hero(w,s)}
export function pose(w,i){const S1=S.find(q=>i<q.i0+q.n)||S[S.length-1],k=i-S1.i0,u=S1.n>1?k/(S1.n-1):0,s=S1.m(u,k);state(w,s);return{s,k,u,shot:S1}}
export function frame(w,ctx,i,pass=1){const{s,k,u,shot:o}=pose(w,i);const q=w.H/1080;W.face(w,typeof o.face==='function'?o.face(u):o.face,0);
  if(o.side)SIDE(w,o.name==='sell'?E(u):0);else o.cam(w,u);let sh=o.shakeC||0;if(o.shake)sh+=o.shake*Math.exp(-k*f*7);if(o.shakeAt!=null&&s>o.shakeAt)sh+=(o.sh||1)*Math.exp(-(s-o.shakeAt)*9);if(o.stop&&k>1)sh+=1.5;
  if(sh>.01){const r=rng(i*77);w.cam.position.x+=(r()-.5)*.045*sh;w.cam.position.y+=(r()-.5)*.045*sh;w.cam.rotateZ((r()-.5)*.022*sh);w.cam.updateMatrixWorld()}
  A.clearLens(w);const c=new THREE.Vector3();w.cam.getWorldDirection(c);A.snowAt(w,i*f+(s>0?s:0),[w.cam.position.x+c.x*3,0,w.cam.position.z+c.z*3],.3);
  if(o.stop&&k<2){F.drawn(w,ctx,k,{g:w.gu.g,at:HIT});return o.name}
  if(o.flash&&k<o.flash)U.uWash.value=.45*(1-k/o.flash);if(o.name==='sell')U.uWash.value=.35*Math.max(0,1-k/5);
  const tz=o.name==='wall'?WZ+1.2:o.name==='fly'?w.gPel[2]:.9;W.draw(w,ctx,{pass,shC:[0,0,tz]});
  if(o.smear&&k===1)trail(w,ctx,s);const[x,y]=W.project(w,w.knuckle||HIT);
  if(o.stop){star(w,ctx,x,y,120+22*(k-2),5+k);rays(w,ctx,i,x,y,.30,46,.85)}
  if(o.burst&&k<5){star(w,ctx,x,y,(125-28*k),9+k);if(k<3)rays(w,ctx,i,x,y,.36+.05*k,34,.7-.2*k)}
  if(o.name==='ouch'&&s>1.68&&(k>>1)%2){const[a,b]=W.project(w,w.fist),c=ctx;c.save();c.strokeStyle='#0d0a17';c.lineCap='round';for(const[an,l]of[[-2.5,58],[-1.95,66],[-1.4,58]])for(const[lw,cl]of[[17,'#0d0a17'],[8,'#ffcf5a']]){c.lineWidth=lw*q;c.strokeStyle=cl;c.beginPath();c.moveTo(a+Math.cos(an)*105*q,b+Math.sin(an)*105*q);c.lineTo(a+Math.cos(an)*(105+l)*q,b+Math.sin(an)*(105+l)*q);c.stroke()}c.restore()}
  const L=o.lines?o.lines(u):0;if(L===1)streaks(w,ctx,i);if(L===2)rays(w,ctx,i,w.W/2,w.H/2,.40,40,.55);return o.name}
export const build=(a,b)=>W.build(a,b);
