// Движок: рисование «бумажных» персонажей с объёмной покраской
const W=1920,H=1080,INK='#1b1020';
const cv=document.getElementById('c'),g0=cv.getContext('2d');let c=g0;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
const io=t=>{t=cl(t);return t*t*(3-2*t)},out=t=>1-Math.pow(1-cl(t),3),inn=t=>Math.pow(cl(t),3);
const back=t=>{t=cl(t);const k=1.9;return 1+(k+1)*Math.pow(t-1,3)+k*Math.pow(t-1,2)};
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const P=d=>new Path2D(d);
const circ=(x,y,r,ry=r)=>{const p=new Path2D();p.ellipse(x,y,r,ry,0,0,7);return p};
const box=(x,y,w,h,r=0)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p};
const poly=a=>{const p=new Path2D();a.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p};
function lg(x0,y0,x1,y1,...s){const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g}
function rg(x,y,r0,r1,...s){const g=c.createRadialGradient(x,y,r0,x,y,r1);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g}
// фигура: заливка + тень-полумесяц + блик + контур
function sh(p,col,o={}){const {d=16,lw=7,sa=.3,la=.4,ink=INK}=o;
  c.fillStyle=col;c.fill(p);c.save();c.clip(p);
  const inv=(dx,dy)=>{const q=new Path2D();q.rect(-4000,-4000,8000,8000);q.addPath(p,new DOMMatrix().translate(dx,dy));return q};
  if(d){c.fillStyle=`rgba(50,10,80,${sa})`;c.fill(inv(-d,-d),'evenodd');c.fillStyle=`rgba(50,10,80,${sa*.45})`;c.fill(inv(-d*2,-d*1.7),'evenodd');
  c.fillStyle=`rgba(255,255,240,${la})`;c.fill(inv(d*.42,d*.42),'evenodd');}
  c.restore();if(lw){c.strokeStyle=ink;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke(p)}}
function ln(p,w,col=INK){c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(p)}
function at(x,y,s,r,f){c.save();c.translate(x,y);c.rotate(r);Array.isArray(s)?c.scale(...s):c.scale(s,s);f();c.restore()}
function cam(x,y,z,f,p=1,r=0){c.save();c.translate(W/2,H/2);c.rotate(r);const q=1+(z-1)*p;c.scale(q,q);c.translate(-(960+(x-960)*p),-(540+(y-540)*p));f();c.restore()}
function txt(s,x,y,size,o={}){const {col='#fff',st=INK,lw=size*.24,al='center',f='Rubik',r=0}=o;c.save();c.translate(x,y);c.rotate(r);
  c.font=`${f=='Rubik'?900:700} ${size}px ${f}`;c.textAlign=al;c.textBaseline='middle';c.lineJoin='round';if(lw){c.strokeStyle=st;c.lineWidth=lw;c.strokeText(s,0,size*.05)}c.fillStyle=col;c.fillText(s,0,0);c.restore()}
function limb(x0,y0,x1,y1,b,w,col){const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1,p=new Path2D();p.moveTo(x0,y0);
  p.quadraticCurveTo((x0+x1)/2-dy/l*b,(y0+y1)/2+dx/l*b,x1,y1);ln(p,w+13);ln(p,w,col);c.save();c.translate(-w*.2,-w*.2);ln(p,w*.22,'rgba(255,255,255,.35)');c.restore()}
function hand(x,y,skin,r=22){sh(circ(x,y,r),skin,{d:6,lw:6})}
function shoe(x,y,f,col){at(x,y,[f,1],0,()=>{sh(P('M-22 0 L-22 -26 Q-4 -40 12 -24 Q44 -20 46 0 Z'),col,{d:7,lw:6});c.fillStyle='#fff';c.fill(box(-22,-7,68,8,3));ln(box(-22,-7,68,8,3),4)})}

const K={
 hero:{skin:'#ffdcae',top:'#ff8420',leg:'#23648f',shoe:'#e8304a'},
 mom:{skin:'#ffd2ab',top:'#1fa67a',leg:'#ffd2ab',shoe:'#c22b63',dress:1},
 gran:{skin:'#f6cda6',top:'#8a4fc4',leg:'#d9c2b0',shoe:'#6b4a3a',dress:1},
 prof:{skin:'#e9b98c',top:'#7d5a3c',leg:'#4a3a4e',shoe:'#2d2330'}};
// k — кто; o: x,y,s,r, arms[лx,лy,пx,пy], legs, look[x,y], mouth, talk, brow, eye, sq
function chr(k,o){const q=K[k],{x=0,y=0,s=1,r=0,f=1,arms=[-95,-130,95,-130],legs=[-36,0,36,0],look=[0,0],mouth='smile',talk=0,brow=0,eye=1,sq=0,bend=[26,-26],shadow=1,hr=0,tint}=o;
 if(shadow&&!r){c.fillStyle='rgba(30,8,50,.3)';c.fill(circ(x,y+4,105*s,17*s))}
 at(x,y,[s*f*(1+sq),s*(1-sq)],0,()=>{c.translate(0,-230);c.rotate(r);c.translate(0,230);
  limb(-30,-115,legs[0],legs[1]-22,-legs[2]*.0+8,k=='hero'||k=='prof'?34:22,q.leg);limb(30,-115,legs[2],legs[3]-22,-8,k=='hero'||k=='prof'?34:22,q.leg);
  shoe(legs[0],legs[1],-1,q.shoe);shoe(legs[2],legs[3],1,q.shoe);
  if(q.dress){sh(P('M-46 -285 Q0 -305 46 -285 Q66 -190 98 -82 Q0 -52 -98 -82 Q-66 -190 -46 -285Z'),q.top);
    if(k=='mom'){sh(P('M-34 -240 L34 -240 Q46 -160 58 -92 Q0 -74 -58 -92 Q-46 -160 -34 -240Z'),'#fff6e6',{d:9,lw:5});sh(P('M0 -128 C-26 -150 -18 -172 0 -158 C18 -172 26 -150 0 -128Z'),'#ff5d7a',{d:4,lw:4})}
    else{for(let i=0;i<9;i++){c.fillStyle='#ffd34d';c.fill(circ(-55+i%3*52+(i>5?-0:8),-240+Math.floor(i/3)*55,7))}}}
  else{sh(P('M-62 -278 Q0 -302 62 -278 Q82 -190 74 -104 Q0 -84 -74 -104 Q-82 -190 -62 -278Z'),q.top);
    if(k=='hero'){sh(P('M-40 -165 L40 -165 L50 -118 Q0 -106 -50 -118Z'),'#ff9a45',{d:6,lw:5});ln(P('M-16 -268 L-18 -222'),6,'#fff');ln(P('M16 -268 L20 -228'),6,'#fff')}
    else{sh(P('M-26 -290 L26 -290 L0 -190Z'),'#fff',{d:4,lw:5});sh(P('M-9 -272 L9 -272 L13 -205 L0 -188 L-13 -205Z'),'#d13636',{d:4,lw:4})}}
  // голова
  c.save();c.translate(0,-372);c.rotate(hr);
  if(k=='mom'){sh(circ(6,-118,46),'#c4442a');sh(P('M-112 40 Q-130 -118 0 -122 Q130 -118 112 40 Q60 70 0 60 Q-60 70 -112 40Z'),'#c4442a')}
  if(k=='gran')sh(circ(0,-108,44),'#d9d6e6');
  if(k=='hero')sh(P('M-46 -84 Q-62 -140 -18 -128 Q-14 -164 22 -136 Q60 -150 54 -84Z'),'#6b3a1e',{d:9});
  sh(circ(0,0,104,100),tint||q.skin,{d:20,la:.55});
  if(k=='hero')sh(P('M-86 -58 Q-50 -112 4 -104 Q66 -104 88 -54 Q56 -72 34 -60 Q12 -78 -14 -58 Q-44 -78 -86 -58Z'),'#6b3a1e',{d:8});
  if(k=='mom')sh(P('M-98 -36 Q-84 -104 0 -102 Q90 -100 98 -30 Q50 -44 16 -78 Q-30 -40 -98 -36Z'),'#d9532f',{d:8});
  if(k=='gran')sh(P('M-102 -20 Q-100 -104 0 -102 Q100 -104 102 -20 Q60 -66 0 -68 Q-60 -66 -102 -20Z'),'#e9e6f2',{d:9});
  if(k=='prof'){sh(P('M-104 14 Q-128 -20 -100 -52 Q-88 -20 -92 18Z'),'#4a3328',{d:5});sh(P('M104 14 Q128 -20 100 -52 Q88 -20 92 18Z'),'#4a3328',{d:5})}
  c.fillStyle='rgba(255,80,70,.33)';c.fill(circ(-66,34,20,13));c.fill(circ(66,34,20,13));
  for(const e of[-1,1]){const ex=e*37,ey=-8,rh=34*cl(eye,.06,1.3),rw=27*(eye>1?1.08:1);
    if(eye<=.12){ln(P(`M${ex-24} ${ey} Q${ex} ${ey-(eye<0?22:-10)} ${ex+24} ${ey}`),7);}
    else{sh(circ(ex,ey,rw,rh),'#fff',{d:5,lw:6,sa:.16});c.save();c.clip(circ(ex,ey,rw-2,rh-2));const pr=eye>1.1?9:14;c.fillStyle=INK;c.fill(circ(ex+look[0]*13,ey+look[1]*17,pr,pr*1.2));c.fillStyle='#fff';c.fill(circ(ex+look[0]*13-4,ey+look[1]*17-6,pr*.35));
      if(o.lid){c.fillStyle=q.skin;c.fillRect(ex-40,ey-60,80,60-rh*(1-o.lid)*.6-6);ln(P(`M${ex-30} ${ey-rh*(1-o.lid)*.6-6} h60`),6)}c.restore()}
    ln(P(`M${ex-26} ${ey-52-(e<0?-1:1)*brow*13*-1} Q${ex} ${ey-62} ${ex+26} ${ey-52+(e<0?1:-1)*brow*13*-1}`),k=='gran'?8:9,k=='gran'?'#a9a4bb':k=='mom'?'#8a2f1c':'#45240f')}
  if(k=='gran'||k=='prof'){for(const e of[-1,1]){c.fillStyle='rgba(180,230,255,.22)';c.fill(circ(e*38,-6,38));ln(circ(e*38,-6,38),6,k=='gran'?'#c28b1b':INK)}ln(P('M-4 -8 Q0 -14 4 -8'),6)}
  ln(P('M-6 20 Q4 30 10 18'),5);
  let m=cl(talk*7);
  if(m>.12){const mh=8+m*30;const p=circ(0,54,20+m*10,mh*.8);c.fillStyle='#6a1022';c.fill(p);c.save();c.clip(p);c.fillStyle='#ff6f7d';c.fill(circ(0,54+mh*.7,22,mh*.5));if(m>.3){c.fillStyle=o.teeth||'#fff';c.fillRect(-30,54-mh,60,mh*.45)}c.restore();ln(p,6)}
  else if(mouth=='smile')ln(P('M-30 46 Q0 74 30 46'),7);
  else if(mouth=='flat')ln(P('M-24 56 L24 56'),7);
  else if(mouth=='sad')ln(P('M-26 64 Q0 42 26 64'),7);
  else if(mouth=='wavy')ln(P('M-32 56 q8 -12 16 0 t16 0 t16 0 t16 0'),7);
  else if(mouth=='grin'){const p=P('M-42 40 Q0 50 42 40 Q34 82 0 82 Q-34 82 -42 40Z');sh(p,o.teeth||'#fff',{d:4,lw:6});ln(P('M-36 60 Q0 68 36 60 M-14 45 V79 M14 45 V79'),3)}
  else if(mouth=='scream'){const p=circ(0,60,28,32);c.fillStyle='#6a1022';c.fill(p);c.save();c.clip(p);c.fillStyle='#ff6f7d';c.fill(circ(0,84,22,18));c.restore();ln(p,7)}
  if(k=='prof')sh(P('M-46 42 Q-24 18 0 32 Q24 18 46 42 Q20 48 0 42 Q-20 48 -46 42Z'),'#4a3328',{d:4,lw:5});
  if(o.sweat){for(const e of[-1,1])sh(P(`M${e*92} ${-70+o.sweat*50} q-13 20 0 26 q13 -6 0 -26Z`),'#8fe0ff',{d:3,lw:4})}
  if(o.frost){for(let i=0;i<5;i++)sh(poly([[-50+i*24,86-Math.abs(i-2)*8],[-34+i*24,86-Math.abs(i-2)*8],[-42+i*24,118-Math.abs(i-2)*9]]),'#dff6ff',{d:3,lw:4})}
  if(o.bump){sh(circ(16,-150,26*o.bump),'#ff7a6b',{d:7,lw:6})}
  c.restore();
  const sl=k=='mom'?q.skin:q.top,sw=k=='mom'?20:32;
  limb(-56,-252,arms[0],arms[1],bend[0],sw,sl);hand(arms[0],arms[1],q.skin);limb(56,-252,arms[2],arms[3],bend[1],sw,sl);hand(arms[2],arms[3],q.skin);
  if(o.prop)o.prop(arms);
 })}
// облачко речи
function bub(s,x,y,t,t0,t1,o={}){if(t<t0||t>t1)return;const k=back((t-t0)/.22)*(t>t1-.12?cl((t1-t)/.12):1),{size=58,tx=-60,ty=120,col='#fff',tc=INK}=o;const L=s.split('\n');
 at(x,y,k,Math.sin(t*5)*.012,()=>{c.font=`700 ${size}px Balsamiq`;const w=Math.max(...L.map(l=>c.measureText(l).width))/2+52,h=L.length*size*.6+36;
  const p=new Path2D();p.ellipse(0,0,w*1.08,h*1.12,0,0,7);const tail=poly([[tx*.25-26,h*.8*Math.sign(ty)],[tx*.25+30,h*.8*Math.sign(ty)],[tx,ty+h*.35*Math.sign(ty)]]);
  ln(tail,16);ln(p,16);c.fillStyle=col;c.fill(tail);c.fill(p);L.forEach((l,i)=>txt(l,0,(i-(L.length-1)/2)*size*1.1,size,{col:tc,lw:0,f:'Balsamiq'}))})}
function star(x,y,r,col,n=5,rot=0,k=.45){const a=[];for(let i=0;i<n*2;i++){const q=i%2?r*k:r,an=rot-Math.PI/2+i*Math.PI/n;a.push([x+Math.cos(an)*q,y+Math.sin(an)*q])}sh(poly(a),col,{d:Math.min(8,r*.15),lw:Math.min(7,r*.16)})}
function boom(s,x,y,t,t0,dur=.7,col='#ffd92e',size=110){if(t<t0||t>t0+dur)return;const k=back((t-t0)/.16)*(1+.1*(t-t0));at(x,y,k,-.08,()=>{star(0,0,size*2.3,'#ff3d2e',13,.1,.68);star(0,0,size*1.85,col,13,.3,.7);txt(s,0,0,size)})}
function cloud(x,y,s,a=1,col='#fff'){at(x,y,s,0,()=>{c.globalAlpha*=a;const p=P('M-150 40 Q-200 -10 -140 -40 Q-130 -100 -60 -85 Q-10 -140 50 -90 Q120 -110 135 -45 Q200 -20 155 40 Q0 62 -150 40Z');c.fillStyle=col;c.fill(p);c.save();c.clip(p);c.fillStyle='rgba(110,150,225,.4)';c.fill(circ(20,75,230,62));c.fillStyle='rgba(255,255,255,.9)';c.fill(circ(-50,-50,60,30));c.restore();ln(p,6,'#35507f')})}
function rays(x,y,col,t,n=22,r=1700){c.fillStyle=col;for(let i=0;i<n;i++){const a=i*2*Math.PI/n+t*.15;c.fill(poly([[x,y],[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a+Math.PI/n)*r,y+Math.sin(a+Math.PI/n)*r]]))}}
function lines(t,dir,col='rgba(255,255,255,.55)',n=46,sp=3200){for(let i=0;i<n;i++){const x=rnd(i)*W,l=120+rnd(i+9)*330,y=((rnd(i+50)*1800+dir*t*sp*(.7+rnd(i+3)*.6))%1800+1800)%1800-360;c.fillStyle=col;c.fill(box(x,y,3+rnd(i+7)*7,l,4))}}
