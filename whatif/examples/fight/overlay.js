// 2D anime effects on top of the 3D frame: title, ki aura, ball glow + trail, impact burst, shock rings, speed lines, crash dust.
import {state,T} from './tl.js';
const FONT='"Segoe UI Black","Segoe UI",Arial';
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);};
const hs=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);},cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function proj(S,P,W,H){P=P.slice(0,3);const c=S.cam,f=norm(sub(c.at,c.pos)),r=norm(cross(f,[0,1,0])),u=cross(r,f),v=sub(P,c.pos),z=dot(v,f),k=Math.tan(c.fov*Math.PI/360);
  return {x:(dot(v,r)/z/k*H+W)/2,y:H-(dot(v,u)/z/k*H+H)/2,z,s:H/(2*z*k)};}            // s = pixels per metre at that depth
function txt(g,s,x,y,px,fill,stroke,al){g.save();g.globalAlpha=al;g.font=`900 ${px}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.lineWidth=px*.16;g.strokeStyle=stroke;g.strokeText(s,x,y);g.fillStyle=fill;g.fillText(s,x,y);g.restore();}
function glow(g,x,y,r,c,a){if(!(r>0&&isFinite(r+x+y)))return;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(.35,`rgba(${c},${a*.45})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}
function aura(g,S,fr,t,amt,hot,core){if(amt<=.01)return;const P=fr.J.map(j=>proj(S,j,1920,1080));if(P[0].z<.2)return;const sc=P[3].s;
  g.save();g.globalCompositeOperation='lighter';
  for(const i of[0,1,3,6,9,11,14])glow(g,P[i].x,P[i].y,sc*.6,hot,.20*amt);
  for(let i=0;i<46;i++){const j=P[[0,1,1,3,4,7,5,8,10,13,11,14,12,15][i%14]],ph=(t*1.9+hs(i))%1,ox=(hs(i+9)-.5)*sc*.55,len=sc*(.35+.45*hs(i+3));
    const x=j.x+ox+Math.sin(t*9+i)*sc*.03,y=j.y-ph*len*1.3,a=amt*Math.sin(Math.PI*ph)*.85;
    g.strokeStyle=`rgba(${i%3?hot:core},${a})`;g.lineWidth=sc*(.05+.04*hs(i+5))*(1-ph*.6);g.lineCap='round';g.beginPath();g.moveTo(x,y+len*.25);g.quadraticCurveTo(x+Math.sin(t*7+i)*sc*.06,y,x+Math.sin(t*5+i*2)*sc*.04,y-len*.35);g.stroke();}
  g.restore();}
function ring(g,S,c,ax,R,w,col,a){const pts=[];for(let i=0;i<=48;i++){const q=i/48*6.283,o=ax==='y'?[Math.cos(q)*R,0,Math.sin(q)*R]:[0,Math.cos(q)*R,Math.sin(q)*R];const p=proj(S,[c[0]+o[0],c[1]+o[1],c[2]+o[2]],1920,1080);if(p.z<.1)return;pts.push(p);}
  g.save();g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(${col},${a})`;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();g.restore();}
export function overlay(g,t,S,W=1920,H=1080){g.clearRect(0,0,W,H);
  // ball glow + trail
  if(S.eb[3]>.01){const p=proj(S,S.eb,W,H);if(p.z>.1){g.save();g.globalCompositeOperation='lighter';
    if(t<T.boom)for(let k=1;k<=6;k++){const q=state(t-k*.025);if(q.eb[3]<.01)break;const pq=proj(S,q.eb,W,H);glow(g,pq.x,pq.y,q.eb[3]*pq.s*(1.6-k*.18),'190,110,255',.30-k*.04);}
    const boom=t>=T.boom;glow(g,p.x,p.y,S.eb[3]*p.s*(boom?2.0:2.6),boom?'255,190,255':'200,120,255',boom?.45:.30);g.restore();}}
  // horizontal speed lines during the dash
  if(S.fx.speed>.01){g.save();for(let i=0;i<46;i++){const y=H*hs(i+2),l=W*(.15+.35*hs(i+4)),x=W-((t*5200+hs(i)*W*2)%(W*2));g.strokeStyle=`rgba(255,255,255,${S.fx.speed*(.25+.35*hs(i+6))})`;g.lineWidth=2+5*hs(i+8);g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y);g.stroke();}g.restore();}
  // impact: starburst, rings, short soft flash
  const d=S.fx.hit;if(d>=0&&d<.7){const c=[2.62,1.33,0],p=proj(S,c,W,H);if(p.z>.1){const k=d/.7;g.save();g.globalCompositeOperation='lighter';
      if(d<.25){const n=14,R0=p.s*(.25+1.4*Math.min(1,d/.12)),a=1-d/.25;g.fillStyle=`rgba(255,235,190,${.85*a})`;g.beginPath();for(let i=0;i<=2*n;i++){const q=i/(2*n)*6.283+.2,r=i%2?R0*.35:R0*(.7+.6*hs(i));g.lineTo(p.x+Math.cos(q)*r,p.y+Math.sin(q)*r);}g.fill();}
      glow(g,p.x,p.y,p.s*(.6+1.6*k),'255,210,140',.6*(1-k));g.restore();
      ring(g,S,c,'x',.2+2.6*Math.pow(k,.6),p.s*.06*(1-k)+1,'255,240,210',.9*(1-k));ring(g,S,[2.62,.04,0],'y',.3+3.2*Math.pow(k,.5),p.s*.05*(1-k)+1,'255,220,170',.7*(1-k));}
    if(d<.08){g.fillStyle=`rgba(255,250,235,${.45*(1-d/.08)})`;g.fillRect(0,0,W,H);}}
  // explosion behind the hero (seen in shot 3)
  const b=S.fx.boom;if(b>=0&&b<.5){const p=proj(S,[-8.05,2.4,-8.05],W,H);if(p.z>.1){ring(g,S,[-8.05,2.4,-8.05],'y',.5+4.*Math.pow(b/.5,.5),p.s*.12*(1-b/.5)+1,'230,170,255',.8*(1-b/.5));if(b<.06){g.fillStyle=`rgba(240,220,255,${.25*(1-b/.06)})`;g.fillRect(0,0,W,H);}}}
  // crash dust at the pillar
  const c2=S.fx.crash;if(c2>=0&&c2<1.4){const p=proj(S,[10.85,1.2,0],W,H);if(p.z>.1){g.save();for(let i=0;i<14;i++){const a=hs(i+40)*6.283,r=p.s*(.3+1.6*Math.pow(c2/1.4,.5))*(.5+.6*hs(i+41)),al=.55*(1-c2/1.4);
      g.fillStyle=`rgba(${200+20*hs(i)|0},${180+15*hs(i+1)|0},${165},${al})`;g.beginPath();g.arc(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.6+p.s*.3*c2,p.s*(.25+.35*hs(i+42))*(1+c2),0,6.283);g.fill();}
      if(c2<.2){g.globalCompositeOperation='lighter';glow(g,p.x,p.y,p.s*1.5,'255,220,170',.5*(1-c2/.2));}g.restore();}}
  for(const L of S.labels){if(L.a<=.01)continue;
    if(L.k==='title'){const y=150-18*(1-L.a);txt(g,'WHAT IF YOU TRAINED IN',W/2,y,74,'#fff','#151320',L.a);txt(g,'100x GRAVITY?',W/2,y+94,104,'#ffb23f','#151320',L.a);}}
}
