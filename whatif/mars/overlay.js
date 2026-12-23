// 2D-надписи поверх 3D (та же математика камеры, что в шейдере). Шрифт Montserrat Black (OFL).
const FONT='M,"Liberation Sans",Arial';
function proj(S,P,W,H){const c=S.cam,f=norm(sub(c.at,c.pos)),r=norm(cross(f,[0,1,0])),u=cross(r,f),v=sub(P,c.pos),z=dot(v,f),k=Math.tan(c.fov*Math.PI/360);
  return {x:(dot(v,r)/z/k*H+W)/2,y:H-(dot(v,u)/z/k*H+H)/2,z};}
const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);};
const pop=a=>a<=0?0:a>=1?1:1+2.7*Math.pow(a-1,3)+1.7*Math.pow(a-1,2);
function txt(g,s,x,y,px,fill,stroke,al,align='center',sc=1){if(al<=.01)return;g.save();g.globalAlpha=Math.min(1,al);g.translate(x,y);g.scale(sc,sc);g.font=`900 ${px}px ${FONT}`;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
  if(stroke){g.lineWidth=px*.2;g.strokeStyle=stroke;g.strokeText(s,0,0);}g.fillStyle=fill;g.fillText(s,0,0);g.restore();}
function card(g,s,a,W,H){if(a<=.01)return;g.save();g.globalAlpha=a;g.font=`900 42px ${FONT}`;const tw=g.measureText(s).width,x=70,y=H-160+(1-a)*20;
  g.fillStyle='rgba(30,14,10,.82)';g.beginPath();g.roundRect(x,y,tw+76,84,18);g.fill();g.fillStyle='#ff5a3c';g.fillRect(x,y+16,9,52);g.fillStyle='#fff';g.textBaseline='middle';g.fillText(s,x+40,y+44);g.restore();}
export function overlay(g,t,S,W=1920,H=1080){g.clearRect(0,0,W,H);
  for(const L of S.labels){const a=L.a;if(a<=.01)continue;
    if(L.k==='title'){const sc=pop(a);txt(g,'ET SI TU TE RÉVEILLAIS',W/2,150,76,'#fff','#1c0f0c',a,'center',sc);txt(g,'SUR MARS ?',W/2,252,124,'#ff6a3c','#1c0f0c',a,'center',sc);}
    if(L.k==='sky'){const p=proj(S,add(S.cam.pos,mul(L.dir,60)),W,H);txt(g,L.txt,p.x,p.y+70,58,'#fff','#1c0f0c',a,'center',pop(a));g.save();g.globalAlpha=a;g.strokeStyle='#fff';g.lineWidth=5;g.beginPath();g.arc(p.x,p.y,48,0,7);g.stroke();g.restore();}
    if(L.k==='scale'){const p=proj(S,L.at,W,H);const px=Math.max(18,Math.min(160,62/p.z*6));g.save();g.globalAlpha=a;g.font=`700 ${px}px "DejaVu Sans Mono",monospace`;g.textAlign='center';g.textBaseline='middle';
      g.shadowColor='#5cffc8';g.shadowBlur=px*.35;g.fillStyle='#8dffd6';g.fillText(`${L.v} kg`,p.x,p.y);g.restore();}
    if(L.k==='card')card(g,L.txt,a,W,H);
    if(L.k==='pole'){for(const [m,s] of [[.5,'50 cm'],[1,'1 m'],[1.3,'1,30 m']]){const p=proj(S,[L.at[0]+.08,m,L.at[2]],W,H);const on=L.y>=m-.03;const top=m===1.3;
      txt(g,s+(m===.5?'  (SUR TERRE)':''),p.x+16,p.y,on?(top?66:48):40,on?(top?'#ffd23a':'#fff'):'rgba(255,255,255,.6)','#1c0f0c',a,'left',top&&on?pop(Math.min(1,(L.y-1.27)*8)):1);}}
    if(L.k==='temp'){const p=proj(S,L.at,W,H);const col=L.big?'#7ad8ff':'#bfeaff';txt(g,L.txt,p.x,p.y,L.big?132:104,col,'#0c1a2c',a,'left',pop(a));
      g.save();g.globalAlpha=a;g.translate(p.x-60,p.y);g.fillStyle='#fff';g.strokeStyle='#0c1a2c';g.lineWidth=8;g.beginPath();g.roundRect(-14,-80,28,120,14);g.fill();g.stroke();g.beginPath();g.arc(0,52,26,0,7);g.fillStyle='#4ab8ff';g.fill();g.stroke();g.fillStyle='#4ab8ff';g.fillRect(-7,L.big?10:-20,14,L.big?40:70);g.restore();}
    if(L.k==='co2'){const sc=pop(a);txt(g,'95 %',W*.72,H*.36,210,'#ffd23a','#1c0f0c',a,'center',sc);txt(g,'DE CO₂',W*.72,H*.52,96,'#fff','#1c0f0c',a,'center',sc);txt(g,'O₂ : 0,1 %',W*.72,H*.64,56,'#ff8a7a','#1c0f0c',a,'center',sc);}
    if(L.k==='clock'){const s=(L.h?L.h+' H':'')+(L.m?' '+L.m+' MIN':'');if(!s)continue;const x=W*.5,y=150;g.save();g.globalAlpha=a;g.fillStyle='rgba(30,14,10,.78)';g.font=`900 96px ${FONT}`;const tw=g.measureText(s).width;g.beginPath();g.roundRect(x-tw/2-130,y-78,tw+180,156,40);g.fill();
      g.translate(x-tw/2-60,y);g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.arc(0,0,44,0,7);g.stroke();const an=t*2.2;g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(an)*30,-Math.cos(an)*30);g.moveTo(0,0);g.lineTo(0,-22);g.stroke();g.restore();txt(g,s,x+30,y+4,96,'#ffd23a',null,a);}
    if(L.k==='peak'){const p=proj(S,L.at,W,H);g.save();g.globalAlpha=a;g.strokeStyle='#fff';g.lineWidth=7;g.setLineDash([18,12]);g.beginPath();g.moveTo(p.x,p.y+10);g.lineTo(p.x,p.y+260);g.stroke();g.setLineDash([]);
      g.fillStyle='#fff';g.beginPath();g.moveTo(p.x,p.y-8);g.lineTo(p.x-22,p.y+28);g.lineTo(p.x+22,p.y+28);g.fill();g.restore();txt(g,'22 KM',p.x,p.y-70,120,'#ffd23a','#1c0f0c',a,'center',pop(a));txt(g,'OLYMPUS MONS',p.x,p.y-160,52,'#fff','#1c0f0c',a,'center',pop(a));}
    if(L.k==='end'){const sc=pop(a);txt(g,'BIENVENUE',W/2,H*.2,110,'#fff','#0c0c24',a,'center',sc);txt(g,'SUR MARS',W/2,H*.2+120,140,'#7ad8ff','#0c0c24',a,'center',sc);}
    if(L.k==='fade'){g.save();g.globalAlpha=a;g.fillStyle='#000';g.fillRect(0,0,W,H);g.restore();}
  }}
