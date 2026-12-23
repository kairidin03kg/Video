// The film: shot list, overlays. Every time comes from the voice lines.
import * as W from './world.js'; import {add,sub,mul,norm,cross,len,mix,mixv,clamp,ss,rng} from './geo.js';
export const FPS=24; export const lines=await(await fetch('./assets/voice/lines.json')).json();
const D=lines.map(l=>l.dur),f=x=>Math.round(x*FPS)/FPS;
// voice starts
const v=[];v[0]=.25;v[1]=v[0]+D[0]+.42;const HIT=f(v[1]+D[1]+2.55);v[2]=HIT+.62;v[3]=v[2]+D[2]+.32;v[4]=v[3]+D[3]+.40;const STAMP=f(v[4]+D[4]+.42);v[5]=STAMP+.34;const END=f(v[5]+D[5]+1.0);
export const voice=v,events={hit:HIT,stamp:STAMP,end:END,swing:HIT-1.5,look:v[3],sip:v[4]-.1};
const lerp=(a,b)=>u=>mix(a,b,u), E=u=>u*u*(3-2*u), cam=(p0,p1,t0,t1,m0,m1=m0,r0=0,r1=0)=>(w,u)=>{const k=E(u);W.setCam(w,mixv(p0,p1,k),mixv(t0,t1,k),mix(m0,m1,k),mix(r0,r1,k))};
const S=[];let cur=0;const shot=(name,end,o)=>{end=f(end);S.push({name,t0:cur,t1:end,...o});cur=end};
shot('wide',v[0]+D[0]+.05,{size:'wide',w:lerp(-3.0,-2.3),face:'calm',cam:cam([7.4,.75,1.2],[6.5,.9,1.5],[0,1.75,1.75],[0,1.7,1.75],28)});
shot('calm',v[1]+D[1]*.62,{size:'medium',w:lerp(-2.3,-1.6),face:'calm',blink:.55,st:u=>({head:[.10-.05*u,-.10*E(u),0]}),cam:cam([1.15,1.22,1.75],[1.0,1.25,1.52],[.02,1.25,0],[.02,1.30,0],36)});
shot('windup',HIT-2.25,{size:'over shoulder',w:lerp(-1.95,-.62),face:'calm',cam:cam([1.02,1.05,-1.55],[.88,.92,-1.35],[.35,1.95,3.4],[.40,2.15,3.4],27)});
shot('eyes',HIT-1.5,{size:'extreme close',eye:1,w:lerp(-1.0,-.55),face:'calm'});
shot('weapon',HIT-.5,{size:'on the weapon',w:u=>-.18+.18*(.34+.36*u),face:'calm',weapon:1});
shot('arrive',HIT,{size:'close',w:u=>-.075*(1-u)*(1-u*.2)-.0005,face:'calm',st:()=>({head:[.06,-.03,0]}),hideG:1,cam:cam([-.34,1.40,1.55],[-.30,1.38,1.38],[.02,1.34,0],[.02,1.35,0],38)});
shot('drawn',HIT+2/FPS,{size:'drawn',drawn:1,w:()=>0,face:'calm',cam:cam([5.2,1.25,1.5],[5.2,1.25,1.5],[0,1.55,1.55],[0,1.55,1.55],30)});
shot('slow',HIT+2.45,{size:'medium',w:(u,s)=>s<4/FPS?0:.012+(s-4/FPS)*.125,face:'bored',blinkAt:.12,shake:1,wash:1,arcs:1,st:()=>({head:[.05,0,0]}),cam:cam([2.05,1.42,1.75],[1.55,1.34,2.05],[.04,1.33,.10],[.04,1.33,.10],36,38)});
shot('plough',v[3]+.55,{size:'low detail',w:u=>.02+.75*u,face:'bored',shakeS:.5,cam:cam([2.5,.32,2.2],[2.3,.38,2.6],[-.1,.55,3.6],[-.1,.60,4.1],27)});
shot('stump',v[3]+D[3]*.98,{size:'close low',w:lerp(1.0,1.95),face:'bored',st:()=>({gHead:-.04}),cam:cam([1.75,1.95,1.75],[1.50,2.05,2.0],[.05,2.55,4.15],[.05,2.62,4.15],34)});
shot('sip',STAMP-.62,{size:'medium close',w:lerp(2.2,3.6),face:u=>u<.30?'bored':u<.80?'sip':'pleased',st:u=>({sip:ss(.05,.32,u)*(1-ss(.74,.95,u)),head:[.12,0,0],dustLife:.5}),cam:cam([.80,1.38,1.55],[.70,1.40,1.35],[.03,1.33,.04],[.03,1.36,.04],38)});
shot('foot',STAMP+.42,{size:'low detail',w:(u,s)=>4+s,face:'pleased',shakeAt:.62,st:(u,s)=>{const k=s/.62,l=k<1?Math.sin(Math.PI*Math.pow(clamp(k),1.6)):0;return{ly:.13*l,lz:.24*Math.min(1,k*1.05),lp:-.35*l,dip:-.012-.02*(k>=1?Math.exp(-(s-.62)*6):0),pz:.10*Math.min(1,k),crackT:4.62,dustLife:.5}},cam:cam([1.45,.20,1.45],[1.55,.27,1.55],[.05,.17,.12],[.05,.16,.12],36)});
shot('end',END,{size:'wide low',w:(u,s)=>5.04+s*.9,face:u=>u<.45?'bored':'calm',st:(u)=>({lz:.24,dip:-.03,pz:.10,crackT:4.62,dustLife:.5,cy:.42*ss(.30,.5,u),head:[1.62*ss(.30,.48,u),.30*ss(.02,.14,u)*(1-ss(.26,.42,u)),0]}),cam:cam([2.7,.55,-.75],[3.2,.70,-1.05],[-.35,1.22,1.05],[-.35,1.32,1.15],25)});
export const shots=S,frames=Math.round(END*FPS);
const face=(w,s,u,t)=>{const n=typeof s.face==='function'?s.face(u):s.face;let b=0;const at=s.blink!=null?s.t0+s.blink:s.blinkAt!=null?s.t0+s.blinkAt:-9;if(Math.abs(t-at)<.065)b=1;W.face(w,n,b)};
const cv=(w,n)=>{w['_'+n]=w['_'+n]||Object.assign(document.createElement('canvas'),{width:w.W,height:w.H});return w['_'+n]};
// torn brush stroke: thin start, swell at two thirds, blunt end, stepped edge
function stroke(c,x,y,a,l,wd,r){const n=16,L=[],R=[];for(let i=0;i<=n;i++){const t=i/n,k=wd*(t<.66?Math.pow(t/.66,1.3):1-.45*(t-.66)/.34)*(.8+.4*r());const px=x+Math.cos(a)*l*t,py=y+Math.sin(a)*l*t;L.push([px-Math.sin(a)*k,py+Math.cos(a)*k]);R.push([px+Math.sin(a)*k*(.7+.5*r()),py-Math.cos(a)*k*(.7+.5*r())])}
  c.beginPath();c.moveTo(x,y);L.forEach(p=>c.lineTo(...p));R.reverse().forEach(p=>c.lineTo(...p));c.closePath();c.fill()}
export function drawn(w,ctx,k,o={}){const G0=o.g||w.gu.g,at=o.at||[W.NR,W.CY,0],rodv=!o.g;const{W:Wd,H}=w,inkc=k?'#d9cab0':'#1d2131',cream=k?'#1d2131':'#f4e6c8',mid=k?'#c3b091':'#2d3450',r=rng(91+k);const[cx,cy]=W.project(w,at);const c=ctx;c.fillStyle=inkc;c.fillRect(0,0,Wd,H);
  const q=H/1080;c.fillStyle=mid;for(let i=0;i<8;i++){const a=r()*6.283,b=.05+r()*.13;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+Math.cos(a)*2400*q,cy+Math.sin(a)*2400*q);c.lineTo(cx+Math.cos(a+b)*2400*q,cy+Math.sin(a+b)*2400*q);c.fill()}
  c.fillStyle=cream;for(let i=0;i<46;i++){const a=r()*6.283+(r()-.5)*.4,d=(150+r()*170)*q,big=r()<.14;stroke(c,cx+Math.cos(a)*d,cy+Math.sin(a)*d,a,H*(.2+.8*r()*r()),(big?14+r()*7:1.2+r()*2)*q,r)}
  c.strokeStyle=cream;for(let i=0;i<36;i++){const a=r()*6.283,d=(120+r()*260)*q,l=(200+r()*900)*q;c.lineWidth=(.8+r())*q;c.beginPath();c.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);c.lineTo(cx+Math.cos(a)*(d+l),cy+Math.sin(a)*(d+l));c.stroke()}
  for(let i=0;i<13;i++){const a=r()*6.283,d=(180+r()*420)*q;c.beginPath();c.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d,(4+r()*13)*q,(3+r()*6)*q,a,0,7);c.fill()}
  const vis=w.S.children.slice(),v0=vis.map(v=>v.visible),only=(x,rgb)=>{vis.forEach(v=>v.visible=v===x);w.R.flat(w.S,w.cam,rgb);vis.forEach((v,i)=>v.visible=v0[i]);const m=cv(w,'m'),g=m.getContext('2d');g.clearRect(0,0,Wd,H);g.drawImage(w.R.r.domElement,0,0);return m},hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  const edge=(x,e,fill,px)=>{const m=only(x,hx(e));for(let i=0;i<12;i++){const a=i/12*6.283;c.drawImage(m,Math.cos(a)*px*q,Math.sin(a)*px*q)}c.drawImage(only(x,hx(fill)),0,0)};
  edge(G0,k?'#fff6de':cream,k?'#1d2131':'#06050c',k?5:3.5);edge(w.heroG,k?'#1d2131':cream,k?'#fffaf0':cream,k?5:1);if(rodv||o.prop)edge(o.prop||w.rodG,k?(o.prop?'#1d2131':'#fff6de'):cream,o.prop?(k?'#fffaf0':cream):k?'#1d2131':'#06050c',4);
  const star=(R,rr,fs,st,lw)=>{const s=rng(5+k);c.beginPath();for(let i=0;i<14;i++){const a=i/14*6.283+.2,d=(i%2?R*.36:R*(.65+.5*s()))*q;c.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}c.closePath();c.fillStyle=fs;c.fill();c.strokeStyle=st;c.lineWidth=lw*q;c.lineJoin='miter';c.stroke()};star(125,0,inkc,cream,5);star(84,0,cream,inkc,4)}
export function eyes(w,ctx,u){const{W:Wd,H}=w,c=ctx,q=H/1080;W.setCam(w,[.05,1.45,.35],[.55,2.0,3.4],19);w.heroG.visible=false;W.draw(w,c);w.heroG.visible=true;const r=cv(w,'e');r.getContext('2d').drawImage(ctx.canvas,0,0);
  const z=1+.10*E(u);c.save();c.fillStyle='#f8f6f2';c.fillRect(0,0,Wd,H);c.translate(Wd/2,H/2);c.scale(z*q,z*q);
  c.fillStyle='#b8b0d0';c.beginPath();c.moveTo(-1100,700);c.lineTo(-1100,130);c.quadraticCurveTo(-820,520,-250,640);c.lineTo(-250,700);c.fill();
  // edge of the head and the night behind it
  c.save();c.beginPath();c.moveTo(780,-700);c.quadraticCurveTo(1010,-60,800,700);c.lineTo(1300,700);c.lineTo(1300,-700);c.closePath();c.clip();c.drawImage(w._bgp||r,-300,-600,2100,1200);c.fillStyle='rgba(40,50,95,.55)';c.fillRect(-2000,-2000,4000,4000);c.restore();c.lineWidth=20;c.strokeStyle='#0d0a17';c.beginPath();c.moveTo(780,-700);c.quadraticCurveTo(1010,-60,800,700);c.stroke();
  for(const s of[-1,1]){const x=s*385-60,rx=s<0?205:190,ry=292,y=70;c.save();c.beginPath();c.rect(x-300,y-ry+92,600,900);c.clip();c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);const g=c.createLinearGradient(0,y-ry,0,y+ry);g.addColorStop(0,'#0d0a17');g.addColorStop(.55,'#221d3d');g.addColorStop(1,'#5a5488');c.fillStyle=g;c.fill();c.save();c.beginPath();c.ellipse(x,y+38,rx*.80,ry*.72,0,0,7);c.clip();const k=.42;c.globalAlpha=.94;c.drawImage(r,x-r.width*k/q/2,y+24-r.height*k/q/2,r.width*k/q,r.height*k/q);c.globalAlpha=.30;c.fillStyle='#1a1638';c.fillRect(x-400,y-400,800,800);c.restore();
    c.fillStyle='#fff';c.beginPath();c.ellipse(x-s*0-72,y-92,46,56,-.2,0,7);c.fill();c.beginPath();c.ellipse(x+82,y+150,19,24,0,0,7);c.fill();c.restore();
    c.lineWidth=30;c.lineCap='round';c.strokeStyle='#0d0a17';c.beginPath();c.moveTo(x-rx-34,y-ry+112);c.quadraticCurveTo(x,y-ry+62,x+rx+34,y-ry+112);c.stroke();c.lineWidth=8;c.beginPath();c.moveTo(x-rx+20,y-ry+36);c.quadraticCurveTo(x,y-ry+4,x+rx-20,y-ry+36);c.stroke();
    c.lineWidth=54;c.beginPath();c.moveTo(x-s*165,-455);c.quadraticCurveTo(x,-500,x+s*185,-440);c.stroke()}
  c.restore()}
export function frame(w,ctx,i,pass=1){const t=i/FPS+1e-6,s=S.find(q=>t<q.t1)||S[S.length-1],loc=t-s.t0,u=clamp(loc/(s.t1-s.t0-1/FPS));return blow(w,ctx,s,t,loc,u,i,pass)}
export function blow(w,ctx,s,t,loc,u,i,pass){const q=w.H/1080;
  const ww=s.w(u,loc),st=s.st?s.st(u,loc):{};face(w,s,u,t);W.state(w,ww,{snowT:s.name==='slow'?HIT+loc*.15:t,...st});W.U0.uWash.value=s.wash?.40*(1-clamp(loc/(8/FPS))):0;w.gu.g.visible=!s.hideG;w.fx.visible=true;
  if(s.eye){eyes(w,ctx,u);return s.name}
  if(s.weapon){const d=w.rd,T=add(w.butt,mul(d,3.35)),side=norm(cross(d,[0,1,0]));const p=add(add(T,mul(d,.42)),add([0,.20,0],mul(side,-.16)));W.setCam(w,p,add(w.butt,[0,.16,0]),25,-.26*(1-E(u)));w.fx.visible=false;
    W.draw(w,ctx,{pass,smear:{dir:.0-.26*(1-E(u))*-1,len:.62,seed:(i%7)*1.3}});air(w,ctx,u,i);w.fx.visible=true;return s.name}
  s.cam(w,u);if(s.post)s.post(w,u,loc);
  if(s.drawn){drawn(w,ctx,i-Math.round(s.t0*FPS));return s.name}
  const sh=s.shake?Math.exp(-loc*7):s.shakeAt!=null&&loc>=s.shakeAt?Math.exp(-(loc-s.shakeAt)*9)*.8:s.shakeS?s.shakeS*Math.exp(-loc*4):0;if(sh>.01){const r=rng(i*77);w.cam.position.x+=(r()-.5)*.035*sh;w.cam.position.y+=(r()-.5)*.035*sh;w.cam.rotateZ((r()-.5)*.02*sh);w.cam.updateMatrixWorld()}
  W.draw(w,ctx,{pass,shC:[0,0,s.name==='stump'||s.name==='plough'?3.4:1.6]});if(s.arcs)arcs(w,ctx,loc);return s.name}
export function ribbon(c,P,wd,col){const n=P.length;c.fillStyle=col;c.beginPath();const A=[],B=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=wd*.5*Math.sin(Math.PI*Math.pow(i/(n-1),.8));A.push([P[i][0]-(b[1]-a[1])/l*k,P[i][1]+(b[0]-a[0])/l*k]);B.push([P[i][0]+(b[1]-a[1])/l*k,P[i][1]-(b[0]-a[0])/l*k])}A.concat(B.reverse()).forEach(p=>c.lineTo(...p));c.closePath();c.fill()}
function arcs(w,ctx,loc){const n=loc*FPS-3;if(n<0||n>12)return;const k=n/12,q=w.H/1080;ctx.globalAlpha=1-k*k;for(const[R,a0,a1]of[[.34,-.9,1.5],[.52,-.5,1.05]]){const P=[];for(let i=0;i<=30;i++){const a=mix(a0,a1,i/30)+2.6,r=R*(1+.9*Math.sqrt(k));P.push(W.project(w,[W.NR+Math.cos(a)*r*.9,W.CY+.03,Math.sin(a)*r]))}ribbon(ctx,P,8*q,'#fff6d6')}
  const[cx,cy]=W.project(w,[W.NR+.05,W.CY,.02]),r=rng(17);for(let i=0;i<13;i++){const a=r()*6.283,d=(40+240*Math.sqrt(k)*(.4+r()))*q,l=(30+90*r())*q*(1-k*.6);ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*(d+l),cy+Math.sin(a)*(d+l));ctx.lineTo(cx+Math.cos(a)*d-Math.sin(a)*6*q,cy+Math.sin(a)*d+Math.cos(a)*6*q);ctx.lineTo(cx+Math.cos(a)*d+Math.sin(a)*6*q,cy+Math.sin(a)*d-Math.cos(a)*6*q);ctx.fill()}ctx.globalAlpha=1}
function air(w,ctx,u,i){const r=rng(23),q=w.H/1080,A=W.project(w,add(w.butt,mul(w.rd,1.0))),B=W.project(w,add(w.butt,mul(w.rd,3.28)));for(let j=0;j<46;j++){const t=Math.pow(r(),.8),x=mix(A[0],B[0],t),y=mix(A[1],B[1],t),sg=1,L=(90+520*r())*q*(.35+.9*u)*(.3+t),curl=(r()-.5)*150*q*(1-u)*t+(r()-.5)*40*q,b=(r()-.5)*70*q*t,ph=r()*6+i*.55,P=[];for(let k=0;k<=14;k++){const s=k/14;P.push([x+sg*L*s,y+b*(1-s)+curl*Math.sin(s*2.6)+Math.sin(ph+s*7)*5*q*(1-u*.5)])}const dk=r()<.1;ctx.globalAlpha=.85;ribbon(ctx,P,(1+3.2*r()*r()+1)*q,dk?'#1b1a33':r()<.5?'#ffffff':'#cfc9ea')}ctx.globalAlpha=1}
