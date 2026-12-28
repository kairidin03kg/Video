// Mila's face, drawn with a pen every frame. Units are metres on the head, centre 0,0.
import * as THREE from 'three';
const S=1536,K=S/.4,INK='#0e0b1c';
export const F0={look:[0,0],lid:1,low:0,bi:0,bo:0,by:0,m:{w:.030,o:0,s:.25,r:0,t:0},tear:0,pup:1,blush:1,warm:0,cry:0};
const mx=(a,b,t)=>a+(b-a)*t;
export const mixF=(a,b,t)=>({look:[mx(a.look[0],b.look[0],t),mx(a.look[1],b.look[1],t)],lid:mx(a.lid,b.lid,t),low:mx(a.low,b.low,t),bi:mx(a.bi,b.bi,t),bo:mx(a.bo,b.bo,t),by:mx(a.by,b.by,t),m:{w:mx(a.m.w,b.m.w,t),o:mx(a.m.o,b.m.o,t),s:mx(a.m.s,b.m.s,t),r:mx(a.m.r,b.m.r,t),t:mx(a.m.t,b.m.t,t)},tear:mx(a.tear,b.tear,t),pup:mx(a.pup,b.pup,t),blush:mx(a.blush,b.blush,t),warm:mx(a.warm,b.warm,t),cry:mx(a.cry,b.cry,t)});
const f=(o)=>({...F0,...o,m:{...F0.m,...(o.m||{})}});
export const FACES={calm:f({}),
 happy:f({lid:.86,low:.75,bi:.35,bo:.15,by:.35,m:{w:.050,o:.62,s:1.0,t:1},blush:1.5}),
 smile:f({lid:.92,low:.55,bi:.45,bo:.0,by:.2,m:{w:.040,o:0,s:.95},blush:1.4}),
 love:f({lid:0,low:1,bi:.45,bo:0,by:.25,m:{w:.042,o:0,s:1},blush:1.6}),
 listen:f({look:[.75,.05],lid:1.08,bi:.45,bo:.1,by:.25,m:{w:.022,o:.10,s:-.05,r:.5}}),
 scared:f({lid:1.32,bi:1,bo:-.35,by:.75,pup:.52,m:{w:.036,o:.62,s:-.75,r:.15,t:.35},blush:.4}),
 cry:f({look:[0,-.35],lid:.72,low:.55,bi:1,bo:-.6,by:.15,pup:1.1,tear:1,cry:1,m:{w:.034,o:.12,s:-1,r:0},blush:1.5}),
 shut:f({lid:0,low:.2,bi:1,bo:-.3,by:-.25,m:{w:.034,o:.05,s:-.8,t:1},blush:1.1}),
 think:f({look:[-.55,.6],lid:.82,low:.2,bi:-.25,bo:.5,by:.1,m:{w:.022,o:0,s:-.15}}),
 brave:f({look:[0,.05],lid:.74,low:.4,bi:-1,bo:.25,by:-.25,m:{w:.032,o:0,s:-.10}}),
 shout:f({lid:1.05,low:.2,bi:.7,bo:-.2,by:.5,pup:.7,m:{w:.044,o:1.25,s:-.35,t:.8}}),
 wonder:f({look:[0,.25],lid:1.24,low:.1,bi:.55,bo:.35,by:.8,pup:1.25,m:{w:.024,o:.50,s:.25,r:.8},warm:1,blush:1.3}),
 pant:f({lid:1.12,bi:.85,bo:-.2,by:.4,pup:.75,m:{w:.036,o:.50,s:-.3,t:.8},blush:1.6})};
export class Face{
 constructor(){const c=this.c=document.createElement('canvas');c.width=c.height=S;this.x=c.getContext('2d');this.tex=new THREE.CanvasTexture(c);this.tex.colorSpace=THREE.NoColorSpace;this.tex.generateMipmaps=true;this.tex.minFilter=THREE.LinearMipmapLinearFilter;this.tex.anisotropy=4;this.key=''}
 draw(f){const key=JSON.stringify(f,(k,v)=>typeof v==='number'?Math.round(v*300)/300:v);if(key===this.key)return;this.key=key;const x=this.x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,S,S);x.setTransform(K,0,0,-K,S/2,S/2);x.lineCap=x.lineJoin='round';
  // cheeks, freckles, nose
  for(const s of[-1,1]){x.fillStyle=`rgba(236,92,84,${.30*f.blush})`;x.beginPath();x.ellipse(s*.108,-.072-.0+.010*f.low,.030,.018,s*.25,0,7);x.fill();x.strokeStyle=`rgba(190,50,60,${.55*Math.min(1,f.blush)})`;x.lineWidth=.0022;for(let i=0;i<3;i++){x.beginPath();x.moveTo(s*(.094+i*.012)-.004,-.082+.010*f.low);x.lineTo(s*(.094+i*.012)+.004,-.064+.010*f.low);x.stroke()}
   x.fillStyle='#b9583c';for(const[a,b,r]of[[.050,-.066,.0026],[.062,-.076,.0021],[.074,-.064,.0024],[.058,-.088,.0018],[.082,-.080,.0022],[.040,-.076,.0018],[.092,-.055,.0017]]){x.beginPath();x.arc(s*a*(s>0?1:.97),b+(s>0?.003:0),r,0,7);x.fill()}}
  x.strokeStyle=INK;x.lineWidth=.0036;x.beginPath();x.moveTo(-.011,-.058);x.quadraticCurveTo(-.002,-.070,.010,-.060);x.stroke();x.strokeStyle='rgba(255,246,236,.9)';x.lineWidth=.005;x.beginPath();x.moveTo(-.003,-.041);x.lineTo(.001,-.047);x.stroke();
  for(const s of[-1,1])this.eye(x,s,f);
  for(const s of[-1,1])this.brow(x,s,f);
  this.mouth(x,f.m,f);
  if(f.tear>.02)for(const s of[-1,1]){const k=f.tear;x.fillStyle='#bfe6ff';x.strokeStyle='#24427e';x.lineWidth=.0022;const px=s*.090,py=-.060-.050*((k*1.0)%1.001);x.globalAlpha=Math.min(1,k*3);x.beginPath();x.moveTo(px,py+.018);x.bezierCurveTo(px+.010,py+.002,px+.008,py-.010,px,py-.010);x.bezierCurveTo(px-.008,py-.010,px-.010,py+.002,px,py+.018);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(px-.002,py-.002,.0022,0,7);x.fill();x.globalAlpha=1}
  this.tex.needsUpdate=true}
 eye(x,s,f){const cx=s*.076,cy=-.010,w=.047,h=.053;x.save();x.translate(cx,cy);x.scale(s,1);// inner corner at -w
  const up=h*f.lid,lo=-h*.86*(1-.62*f.low);
  if(f.lid<.14){const d=f.low>.6?1:-1;x.strokeStyle=INK;x.lineWidth=.0082;x.beginPath();x.moveTo(-w*.95,-.010);x.quadraticCurveTo(.002,-.010+d*.040,w*1.02,-.010);x.stroke();x.lineWidth=.0048;for(const[a,b]of[[.92,.016],[.62,.018]]){const X=w*a,Y=-.010+d*.040*(1-a*a)*.5;x.beginPath();x.moveTo(X,Y);x.lineTo(X+.012,Y+(d>0?.007:-.012));x.stroke()}x.restore();return}
  const P=()=>{x.beginPath();x.moveTo(-w,-.008);x.bezierCurveTo(-w*.82,up*1.18-.002,w*.60,up*1.30,w*1.02,.002);x.bezierCurveTo(w*.92,lo*1.12,-w*.55,lo*1.26,-w,-.008);x.closePath()};
  P();x.save();x.clip();x.fillStyle='#f7f6fb';x.fillRect(-.1,-.1,.2,.2);
  const lx=s*f.look[0]*.021,ly=f.look[1]*.018-.002+(up+lo)*.10,R=.0345;x.save();x.translate(lx,ly);
  // iris: base, rays, ring
  const g=x.createRadialGradient(0,-R*.35,R*.1,0,0,R);g.addColorStop(0,'#8fe6dc');g.addColorStop(.5,'#3aa9b8');g.addColorStop(1,'#1b5a86');x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,7);x.fill();
  for(let i=0;i<46;i++){const a=i/46*6.2832+.35*Math.sin(i*7.7),r1=R*(.50+.12*Math.sin(i*3.1)),r2=R*(.88+.08*Math.sin(i*5.3));x.strokeStyle=i%3?'rgba(16,58,96,.62)':'rgba(190,255,240,.75)';x.lineWidth=i%3?.0011:.0014;x.beginPath();x.moveTo(Math.cos(a)*r1,Math.sin(a)*r1);x.lineTo(Math.cos(a)*r2,Math.sin(a)*r2);x.stroke()}
  x.strokeStyle='#0f2c52';x.lineWidth=.0052;x.beginPath();x.arc(0,0,R-.0022,0,7);x.stroke();
  x.fillStyle='#0b0a18';x.beginPath();x.arc(0,0,.0165*f.pup,0,7);x.fill();
  if(f.warm>0){x.fillStyle=`rgba(255,178,74,${.75*f.warm})`;x.beginPath();x.ellipse(0,-R*.52,R*.58,R*.24,0,0,7);x.fill()}
  x.restore();
  x.fillStyle='rgba(60,52,130,.36)';x.beginPath();x.moveTo(-w*1.1,.09);x.lineTo(w*1.2,.09);x.lineTo(w*1.05,-.004);x.bezierCurveTo(w*.60,up*1.30-.013,-w*.82,up*1.18-.013,-w*1.1,-.012);x.fill();
  x.fillStyle='#fff';x.beginPath();x.ellipse(lx-s*.011,ly+.0135,.0098,.0116,.3,0,7);x.fill();x.beginPath();x.arc(lx+s*.0125,ly-.0125,.0046,0,7);x.fill();if(f.cry>0){x.globalAlpha=f.cry;x.beginPath();x.ellipse(lx,lo*.80,.020,.0055,0,0,7);x.fill();x.globalAlpha=1}
  x.restore();
  x.strokeStyle=INK;x.lineWidth=.0034;x.beginPath();x.moveTo(-w,-.008);x.bezierCurveTo(-w*.55,lo*1.26,w*.92,lo*1.12,w*1.02,.002);x.stroke();
  // upper lid, thick and drawn, with lashes
  x.fillStyle=INK;x.beginPath();x.moveTo(-w*1.03,-.010);x.bezierCurveTo(-w*.84,up*1.18+.006,w*.60,up*1.30+.010,w*1.20,.006);x.lineTo(w*1.02,-.002);x.bezierCurveTo(w*.60,up*1.30-.004,-w*.80,up*1.18-.004,-w*1.03,-.010);x.fill();
  for(const[a,l,q]of[[.90,.016,.30],[.66,.017,.62],[.38,.014,.95]]){const t=.5+a*.5,u=1-t;const X=u*u*u*-w+3*u*u*t*-w*.82+3*u*t*t*w*.6+t*t*t*w*1.02,Y=u*u*u*-.008+3*u*u*t*up*1.18+3*u*t*t*up*1.3+t*t*t*.002+.003;x.beginPath();x.moveTo(X-.004,Y);x.lineTo(X+Math.cos(q)*l,Y+Math.sin(q)*l);x.lineTo(X+.005,Y-.002);x.fill()}
  x.strokeStyle='rgba(150,60,60,.75)';x.lineWidth=.0026;x.beginPath();x.moveTo(-w*.6,up*.98+.012);x.quadraticCurveTo(w*.05,up*1.05+.017,w*.75,up*.74+.014);x.stroke();
  x.restore()}
 brow(x,s,f){const cx=s*.076,y=.060+.017*f.by+(f.lid-1)*.018;const a=[-.040,y+.015*f.bi-.002],b=[.0,y+.012+.004*f.bi+.004*f.bo],c=[.046,y-.004+.014*f.bo];x.save();x.translate(cx,0);x.scale(s,1);x.fillStyle='#7a2c16';x.strokeStyle=INK;x.lineWidth=.0026;x.beginPath();x.moveTo(a[0],a[1]-.007);x.quadraticCurveTo(b[0],b[1]-.006,c[0],c[1]);x.quadraticCurveTo(b[0],b[1]+.010,a[0]-.002,a[1]+.007);x.closePath();x.fill();x.stroke();x.restore()}
 mouth(x,m,f){const y=-.112,w=m.w,c=m.s*.016,o=m.o*.040;x.strokeStyle=INK;x.fillStyle='#4b0f22';
  if(o<.0025){x.lineWidth=.0050;x.beginPath();x.moveTo(-w,y+c);x.quadraticCurveTo(0,y-c*1.35,w,y+c);x.stroke();x.lineWidth=.0040;for(const s of[-1,1]){x.beginPath();x.moveTo(s*(w-.001),y+c+.005);x.lineTo(s*(w+.004),y+c-.004);x.stroke()}return}
  const wr=w*(1-.30*m.r),T=y+o*.42*(1+m.r*.6)-Math.max(0,m.s)*.004,B=y-o*(1.05)-Math.max(0,m.s)*.010;
  const P=()=>{x.beginPath();x.moveTo(-wr,y+c*.8);x.bezierCurveTo(-wr*.7,T+.004,wr*.7,T+.004,wr,y+c*.8);x.bezierCurveTo(wr*(1.02+.1*m.r),B-.002,-wr*(1.02+.1*m.r),B-.002,-wr,y+c*.8);x.closePath()};
  P();x.fill();x.save();x.clip();x.fillStyle='#e0566a';x.beginPath();x.ellipse(0,B+.002,wr*.72,o*.48,0,0,7);x.fill();if(m.t>.1){x.fillStyle='#fbf8f2';x.beginPath();x.moveTo(-wr*1.1,T+.03);x.lineTo(wr*1.1,T+.03);x.lineTo(wr*.9,T-.0075*m.t);x.quadraticCurveTo(0,T-.0125*m.t,-wr*.9,T-.0075*m.t);x.fill();x.strokeStyle='rgba(20,12,40,.5)';x.lineWidth=.0012;x.beginPath();x.moveTo(0,T+.02);x.lineTo(0,T-.0095*m.t);x.stroke()}x.restore();x.strokeStyle=INK;x.lineWidth=.0050;P();x.stroke();x.lineWidth=.0026;x.beginPath();x.moveTo(-.010,B-.011);x.quadraticCurveTo(0,B-.014,.010,B-.011);x.stroke()}
}
