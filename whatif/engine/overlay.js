// 2D labels pinned to 3D points (same camera math as the shader).
const FONT='"Segoe UI Black","Segoe UI",Arial';
function proj(S,P,W,H){const c=S.cam,f=norm(sub(c.at,c.pos)),r=norm(cross(f,[0,1,0])),u=cross(r,f),v=sub(P,c.pos),z=dot(v,f),k=Math.tan(c.fov*Math.PI/360);
  return {x:(dot(v,r)/z/k*H+W)/2,y:H-(dot(v,u)/z/k*H+H)/2,z};}
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);};
function txt(g,s,x,y,px,fill,stroke,al,align='center'){g.save();g.globalAlpha=al;g.font=`900 ${px}px ${FONT}`;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';
  if(stroke){g.lineWidth=px*.16;g.strokeStyle=stroke;g.strokeText(s,x,y);}g.fillStyle=fill;g.fillText(s,x,y);g.restore();}
export function overlay(g,t,S,W=1920,H=1080){g.clearRect(0,0,W,H);
  for(const L of S.labels){if(L.a<=.01)continue;
    if(L.k==='title'){const y=150-18*(1-L.a);txt(g,'WHAT IF YOU WOKE UP',W/2,y,78,'#fff','#151320',L.a);txt(g,'ON THE MOON?',W/2,y+92,96,'#ffb23f','#151320',L.a);}
    if(L.k==='scale'){const p=proj(S,L.at,W,H);const px=Math.max(18,Math.min(150,62/p.z*6));g.save();g.globalAlpha=L.a;g.font=`700 ${px}px Consolas,monospace`;g.textAlign='center';g.textBaseline='middle';
      g.shadowColor='#5cffc8';g.shadowBlur=px*.35;g.fillStyle='#8dffd6';g.fillText(`${L.v} kg`,p.x,p.y);g.restore();}
    if(L.k==='card'){const w=g.measureText?0:0;g.save();g.globalAlpha=L.a;g.font=`900 40px ${FONT}`;const tw=g.measureText(L.txt).width,x=70,y=H-150;
      g.fillStyle='rgba(18,16,30,.82)';g.beginPath();g.roundRect(x,y,tw+70,78,16);g.fill();g.fillStyle='#ffb23f';g.fillRect(x,y+14,8,50);g.fillStyle='#fff';g.textBaseline='middle';g.fillText(L.txt,x+38,y+40);g.restore();}
    if(L.k==='timer'){const p=proj(S,L.at,W,H);txt(g,L.txt,p.x,p.y,L.big?86:74,L.big?'#ffb23f':'#fff','#151320',L.a);}
    if(L.k==='pole'){for(let m=1;m<=3;m++){const p=proj(S,[L.at[0]+.08,m,L.at[2]],W,H);const on=L.h-.05>=m;txt(g,`${m} m`,p.x+14,p.y,on?(m===3?64:46):40,on?(m===3?'#ffb23f':'#fff'):'rgba(255,255,255,.55)','#151320',L.a,'left');}}
  }}
