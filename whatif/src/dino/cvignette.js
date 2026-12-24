// The still pictures for the cover of the film. One second per picture, nothing moves; miniature.js turns them into covers.
import {act,w,W,A,M,head,palm,prop,set,shot,wear,S_,MOOD,CAST} from '../maman.js';
import {L,P,PR,PI,H2,MA,BO,CR,MI,hd,NOSE,JAW,EYE,reach,HANG,SITF,nest} from './kit.js';
const{add,sub,mul,norm,mix,mixv,clamp,ss,euler,hand,G,B,br,DOWN,HIP,UP,SCARE,SIT,TABLE,FACEP,PALMUP}=L;
CAST.bebeV={S:.78,v:{...CAST.bebe.v}};
// ---- bigger faces than in the film: a cover is seen at the size of a stamp
const INK='#0d0a17';
export function paint(k,o={}){const c=w.fg,h=384;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,768,768);c.save();c.beginPath();c.rect(0,0,768,768);c.clip();const zz=h*(o.z||1.22);c.setTransform(zz,0,0,-zz,h,h);c.lineCap=c.lineJoin='round';const lx=o.lx||0,ly=o.ly||0,oy=o.oy||0,ox=o.ox||0;
  const el=(x,y,a,b,r=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,7)};c.translate(ox,oy);
  const blush=()=>{c.fillStyle='rgba(255,110,120,.45)';for(const s of[-1,1]){el(s*.50,-.17,.11,.06);c.fill()}c.strokeStyle='rgba(225,70,90,.75)';c.lineWidth=.014;for(const s of[-1,1])for(const d of[-.04,.0,.04]){c.beginPath();c.moveTo(s*.50+d-.012,-.20);c.lineTo(s*.50+d+.012,-.14);c.stroke()}};
  const brow=(s,x0,y0,x1,y1,b=.03,lw=.066)=>{c.strokeStyle=INK;c.lineWidth=lw;c.beginPath();c.moveTo(s*x0,y0);c.quadraticCurveTo(s*(x0+x1)/2,(y0+y1)/2+b,s*x1,y1);c.stroke()};
  if(k==='smug'){for(const s of[-1,1]){const x=s*.255,y=.03,q=s===1?.0:.02;c.save();c.beginPath();c.rect(x-.3,y-.4,.6,.40+.035+q);c.clip();c.fillStyle='#fff';el(x,y,.185,.21);c.fill();c.strokeStyle=INK;c.lineWidth=.034;c.stroke();c.fillStyle=INK;el(x+lx*.09,y-.05+ly*.08,.075,.088);c.fill();c.fillStyle='#fff';el(x+lx*.09-.025,y-.02+ly*.08,.022,.026);c.fill();c.restore();c.strokeStyle=INK;c.lineWidth=.052;c.beginPath();c.moveTo(x-.205,y+.03+q);c.lineTo(x+.205,y+.03+q);c.stroke();brow(s,.10,s===1?.27:.19,.46,s===1?.36:.24,s===1?.06:.03,.070)}
    c.strokeStyle=INK;c.lineWidth=.046;c.beginPath();c.moveTo(-.16,-.36);c.quadraticCurveTo(.06,-.43,.21,-.29);c.stroke();c.lineWidth=.034;c.beginPath();c.moveTo(.18,-.245);c.quadraticCurveTo(.235,-.27,.25,-.33);c.stroke()}
  else if(k==='bored'){for(const s of[-1,1]){const x=s*.255,y=.03;c.save();c.beginPath();c.rect(x-.3,y-.4,.6,.41);c.clip();c.fillStyle='#fff';el(x,y,.185,.21);c.fill();c.strokeStyle=INK;c.lineWidth=.034;c.stroke();c.fillStyle=INK;el(x+lx*.09,y-.05+ly*.08,.075,.088);c.fill();c.fillStyle='#fff';el(x+lx*.09-.025,y-.02+ly*.08,.022,.026);c.fill();c.restore();c.strokeStyle=INK;c.lineWidth=.054;c.beginPath();c.moveTo(x-.205,y+.01);c.lineTo(x+.205,y+.01);c.stroke();brow(s,.11,.20,.46,.23,.02,.070)}c.strokeStyle=INK;c.lineWidth=.046;c.beginPath();c.moveTo(-.15,-.36);c.quadraticCurveTo(0,-.32,.15,-.37);c.stroke()}
  else if(k==='baby'){blush();for(const s of[-1,1]){const x=s*.27,y=.02;c.fillStyle=INK;el(x,y,.165,.215);c.fill();c.fillStyle='#4a3f7a';el(x,y-.09,.11,.09);c.fill();c.fillStyle='#fff';el(x-.05,y+.08,.062,.074);c.fill();el(x+.06,y-.07,.030,.034);c.fill();brow(s,.18,.37,.36,.36,.05,.045)}const m=new Path2D('M-.19 -.27Q0 -.33 .19 -.27Q.17 -.56 0 -.57Q-.17 -.56 -.19 -.27Z');c.fillStyle='#5a1420';c.fill(m);c.save();c.clip(m);c.fillStyle='#f0707c';el(0,-.56,.13,.11);c.fill();c.restore();c.strokeStyle=INK;c.lineWidth=.036;c.stroke(m)}
  else if(k==='gene'){blush();for(const s of[-1,1]){const x=s*.255,y=.09;c.fillStyle='#fff';el(x,y,.195,.245);c.fill();c.strokeStyle=INK;c.lineWidth=.034;c.stroke();c.fillStyle=INK;el(x+lx*.10,y+ly*.12,.066,.082);c.fill();c.fillStyle='#fff';el(x+lx*.10-.02,y+ly*.12+.03,.021,.025);c.fill();brow(s,.12,.50,.43,.38,.05)}
    const m=new Path2D('M-.27 -.24Q-.13 -.31 0 -.27Q.13 -.31 .27 -.23Q.33 -.36 .25 -.47Q.12 -.42 0 -.46Q-.12 -.42 -.25 -.48Q-.33 -.36 -.27 -.24Z');c.fillStyle='#fff';c.fill(m);c.save();c.clip(m);c.strokeStyle=INK;c.lineWidth=.018;for(const x of[-.2,-.1,0,.1,.2]){c.beginPath();c.moveTo(x,-.2);c.lineTo(x,-.5);c.stroke()}c.beginPath();c.moveTo(-.33,-.36);c.quadraticCurveTo(-.15,-.39,0,-.365);c.quadraticCurveTo(.15,-.39,.33,-.355);c.stroke();c.restore();c.strokeStyle=INK;c.lineWidth=.036;c.stroke(m)}
  c.restore();w.ft.needsUpdate=true}
// the drawn proportions of a cover: a big ball head, big hands, strong arms. Changes the pose that was put last
const S3_=(R,k)=>R.map(c=>mul(c,k)),big=(n,{head:h=1.32,hands=1.35,arms=1.25,up=.55}={})=>{const a=act[n],B_=a.sk.B,o=a.sk.o;
  for(const s of['L','R']){const H=B_['hand'+s].p,f=a.sk.f[s].f;for(const b in B_)if(b==='hand'+s||(/^(f\d\d|t\d)/.test(b)&&b.endsWith(s)))B_[b]={R:S3_(B_[b].R,hands),p:add(H,mul(sub(B_[b].p,H),hands))};
    for(const b of['uarm'+s,'farm'+s])if(arms!==1){const K=[0,1,2].map(i=>[0,1,2].map(j=>(i===j?arms:0)+(1-arms)*f[i]*f[j]));B_[b]={R:M.mm(B_[b].R,K),p:B_[b].p}}}
  const u=M.mv(B_.head.R,[0,1,0]);B_.head={R:S3_(B_.head.R,h),p:add(B_.head.p,mul(u,.225*(h-1)*up))};a.update();return a};
const bright=(m,o={})=>L.setMood({...MOOD[m],env:[1.16,1.12,1.04],...o});
let nr=0;const COVER=[],C=(name,o)=>{shot(name,++nr,{vig:0,sh:0,dof:.30,...o});COVER.push(o)};
const hold=(p,s=1)=>hand('L',p,[-.1,1,.05],[0,.1,1],[.25,.25,.25,.3,.2]);
// ---- 1. the same mother, fourteen years apart: two halves
const mother=(side,p,o={})=>reach(MA,{yaw:side*(H2-.98),pitch:.22,neck:.70,head:.36,jaw:.16,lid:.34,brow:-.9,look:[.0,-.7],arms:.2,ymin:-2.8,...o},p,NOSE);
C('age0',{set:'vallee',mood:'valjour',cam:()=>[[.0,2.05,3.9],[.0,1.06,0],29,0],hero:()=>[act.bebeV.g],beast:()=>[MA.a().g],go(){bright('valjour',{sun:[.45,.62,.70]});nest(0);
  P('bebeV',{...SITF,p:[.46,.24,.75],yaw:-.14,head:[.02,-.16,.10],aL:{...UP,w:[.62,.38,.22]},aR:{...UP,w:[.62,.30,.22]}});paint('baby');big('bebeV',{head:1.75,hands:1.3,arms:1.2,up:.8});mother(1,[-.02,1.26,-.95])}});
C('age14',{set:'yard',mood:'noon',cam:()=>[[.0,1.62,2.3],[.0,1.42,-1.5],29,0],hero:()=>[act.hero.g,w.bag.g,w.bag.worn],beast:()=>[MA.a().g],go(){bright('noon',{sun:[.45,.62,.70]});
  P('hero',{...br(.4),p:[-.52,.0,-.75],yaw:.10,head:[.02,-.04,-.05],aL:L.STRAP,aR:L.STRAP});wear(act.hero);paint('bored',{lx:.5});big('hero',{head:1.42});mother(-1,[.20,1.50,-2.75])}});
// ---- 2. ten tons, one hand
const HF=f=>hd(f,'head',0,4.66,4.50);
C('gueuleV',{set:'vallee',mood:'valjour',cam:()=>[[-.10,1.30,3.9],[.36,1.62,0],35,0],hero:()=>[act.sauvage.g,w.props.pilV],beast:()=>[BO.a().g],go(){bright('valjour',{sun:[-.45,.60,.66]});
  const h=[.06,1.86,.16];P('sauvage',{...br(.3),p:[-.70,.10,.30],yaw:.08,lean:-.02,lL:[.14,0,0],lR:[-.14,0,0],aL:hand('L',h,[.55,.35,-.55],[-.1,1,.25],[.15,.15,.15,.2,.1]),aR:hand('R',[-1.12,1.05,.62],[.1,.95,.2],[.9,-.1,.3],G),head:[.10,-.02,-.05]});paint('smug',{lx:.55});big('sauvage',{head:1.38,arms:1.6});
  reach(BO,{yaw:-H2+.42,pitch:.16,neck:.75,head:-.26,jaw:1.0,lid:.0,brow:.9,arms:.6,look:[.3,-.5],ymin:-2.6},add(h,[.10,.04,-.14]),HF);PR('pilV',S_.pilonN,add(palm(act.sauvage,'R',.06,.05),[-.02,.15,.02]),euler(0,-.2,.30),1.75)}});
// ---- 3. mum brings the snack
C('goutV',{set:'classeF',mood:'classe',cam:()=>[[.75,1.56,-.20],[-4.2,1.86,-.22],27.5,0],hero:()=>[act.hero.g],beast:()=>[MA.a().g,w.props.vache,w.props.vacheT,w.props.ov0,w.props.ov2],go(){L.setMood({...MOOD.classe,env:[1.10,1.08,1.06],sun:norm([.70,.60,.30])});
  P('hero',{...br(.3),p:[-1.62,.02,-1.02],yaw:H2+.10,aL:SCARE,aR:{...SCARE,w:[.12,-.05,.46]},lean:-.05,head:[.10,.02,.06]});paint('gene',{lx:-.95,ly:.1});big('hero',{head:1.45,hands:1.4});
  const c=[-2.85,1.42,.66],Rc=euler(H2-1.25,0,-.10),Rh=euler(H2-.55,.05,.14);PR('vache',S_.vache,c,Rc,.72);const n=add(c,M.mv(Rc,[0,.18,.50]));PR('vacheT',S_.vacheT,n,Rh,.88);for(const s of[-1,1])PR('ov'+(s+1),S_.oeilV,add(n,M.mv(Rh,[s*.088,.100,.300])),M.mm(Rh,euler(s*.22,-.06)),1.15);
  reach(MA,{yaw:H2-.12,pitch:.06,neck:.95,head:.06,jaw:.50,lid:.30,brow:-.9,look:[.0,-.3],arms:0,ymin:-2.6},add(c,[.30,-.30,-.02]),JAW)}});
// ================================================================== drawing over the picture (1920 x 1080)
for(const[n,f]of[['Luckiest','luckiest-guy/files/luckiest-guy'],['Lilita','lilita-one/files/lilita-one'],['Bangers','bangers/files/bangers']]){const q=new FontFace(n,`url(./node_modules/@fontsource/${f}-latin-400-normal.woff2)`);await q.load();document.fonts.add(q)}
const cv=()=>Object.assign(document.createElement('canvas'),{width:w.W,height:w.H}),copy=s=>{const c=cv();c.getContext('2d').drawImage(s,0,0,w.W,w.H);return c};
function mask(gs){const v=w.heroG.children.map(x=>x.visible),z=[w.bg,w.fx,w.gu.g,w.rodG],zv=z.map(x=>x.visible),R=w.R,draw=k=>{U.uFlat.value.set(k,k,k,1);R.r.render(w.S,w.cam)};
  R.r.setRenderTarget(R.rt);R.r.setClearColor(0,1);R.r.clear();const sk=w.sky.visible;w.sky.visible=false;w.heroG.children.forEach((x,i)=>x.visible=v[i]&&!gs.includes(x));draw(0);w.heroG.children.forEach((x,i)=>x.visible=v[i]&&gs.includes(x));z.forEach(x=>x.visible=false);draw(1);
  U.uFlat.value.w=0;R.r.setRenderTarget(null);R.r.clear();R.quad(R.copy,R.rt.texture,null);const c=copy(R.r.domElement),g=c.getContext('2d'),d=g.getImageData(0,0,w.W,w.H),q=d.data;for(let i=0;i<q.length;i+=4){q[i+3]=q[i];q[i]=q[i+1]=q[i+2]=255}g.putImageData(d,0,0);
  w.heroG.children.forEach((x,i)=>x.visible=v[i]);z.forEach((x,i)=>x.visible=zv[i]);w.sky.visible=sk;return c}
// airbrush: a warm light along the upper left edge, a violet shade along the lower right one
function volume(img,m,k=1){const c=copy(img),g=c.getContext('2d'),inv=cv(),q=inv.getContext('2d');q.fillRect(0,0,w.W,w.H);q.globalCompositeOperation='destination-out';q.drawImage(m,0,0);const lay=(col,bl,dx,dy,op,a)=>{const t=cv(),h=t.getContext('2d');h.filter=`blur(${bl}px)`;h.drawImage(tint(inv,col),dx,dy);h.filter='none';h.globalCompositeOperation='destination-in';h.drawImage(m,0,0);g.globalCompositeOperation=op;g.globalAlpha=a*k;g.drawImage(t,0,0)};
  lay('#4a2aa8',38,-34,-40,'multiply',.55);lay('#fff0a8',10,9,13,'screen',.75);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);return c}
const cut=(img,m)=>{const c=copy(img),g=c.getContext('2d');g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);return c};
const tint=(m,col)=>{const c=copy(m),g=c.getContext('2d');g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,w.W,w.H);return c};
// a hard edge of r pixels round a mask, then a soft light
const edge=(g,m,col,r,soft=0,a=1)=>{const t=tint(m,col);if(soft){g.save();g.globalAlpha=a;g.filter=`blur(${soft}px)`;for(let i=0;i<3;i++)g.drawImage(t,0,0);g.restore()}for(let i=0;i<36;i++){const q=i/36*6.2832;g.drawImage(t,Math.cos(q)*r,Math.sin(q)*r)}};
const text=(g,s,x,y,z,o={})=>{g.save();g.translate(x,y);g.rotate(o.a||0);g.transform(1,0,-(o.skew??.16),1,0,0);g.font=`${z}px ${o.font||'Luckiest'}`;g.textAlign=o.al||'center';g.textBaseline='alphabetic';g.lineJoin='round';g.strokeStyle='#08060f';g.lineWidth=z*(o.lw||.25);g.strokeText(s,z*.02,z*.05);g.strokeText(s,0,0);const q=g.createLinearGradient(0,-z*.75,0,z*.05);(o.col||['#ffffff','#e9ecff']).forEach((c,i,a)=>q.addColorStop(i/(a.length-1||1),c));g.fillStyle=q;g.fillText(s,0,0);g.restore()};
const YEL=['#fff23a','#ffc400'],RED=['#ff5a3c','#e01818'],WHT=['#ffffff','#e4e8ff'];
const poly=(g,P,col,lw=10)=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.lineJoin='round';g.lineWidth=lw;g.strokeStyle='#08060f';g.stroke();g.fillStyle=col;g.fill()};
const dashes=(g,x,y,r,a0,a1,n,L_=70,col='#ffe21f')=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/(n-1),c=Math.cos(a),s=Math.sin(a),l=L_*(i%2?.72:1),h=11;poly(g,[[x+c*r-s*h*.5,y+s*r+c*h*.5],[x+c*(r+l)-s*h,y+s*(r+l)+c*h],[x+c*(r+l)+s*h,y+s*(r+l)-c*h],[x+c*r+s*h*.5,y+s*r-c*h*.5]],col,9)}};
const sweat=(g,x,y,z,a=0)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-z*1.5);g.bezierCurveTo(z*.25,-z*.7,z*.8,-z*.3,z*.75,z*.25);g.arc(0,z*.25,z*.75,0,Math.PI);g.bezierCurveTo(-z*.8,-z*.3,-z*.25,-z*.7,0,-z*1.5);g.closePath();g.lineWidth=8;g.strokeStyle='#08060f';g.stroke();g.fillStyle='#62d0ff';g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(-z*.25,z*.2,z*.15,z*.3,.3,0,7);g.fill();g.restore()};
const arrow=(g,a,c,b,wd=26,col='#ffd91a')=>{const q=t=>[0,1].map(i=>(1-t)**2*a[i]+2*t*(1-t)*c[i]+t*t*b[i]),d=norm([b[0]-c[0],b[1]-c[1],0]),n=[-d[1],d[0]],e=[b[0]-d[0]*wd*2.6,b[1]-d[1]*wd*2.6],Lp=[],Rp=[];for(let i=0;i<=20;i++){const t=i/20*.86,p=q(t),p2=q(t+.01),v=norm([p2[0]-p[0],p2[1]-p[1],0]),k=wd*(.35+.65*i/20);Lp.push([p[0]-v[1]*k,p[1]+v[0]*k]);Rp.unshift([p[0]+v[1]*k,p[1]-v[0]*k])}poly(g,[...Lp,[e[0]+n[0]*wd*2.2,e[1]+n[1]*wd*2.2],[b[0]+d[0]*wd*.6,b[1]+d[1]*wd*.6],[e[0]-n[0]*wd*2.2,e[1]-n[1]*wd*2.2],...Rp],col,16)};
const pt=p=>W.project(w,p).slice(0,2);
// the picture of shot i with people and beasts lifted off the background
function lifted(i,o={}){const c=cv(),g=c.getContext('2d');film_.frame(null,g,i*24+12);const S=COVER[i],mh=mask(S.hero().filter(Boolean)),mb=mask(S.beast().filter(Boolean)),r=cv(),q=r.getContext('2d');
  q.filter=`saturate(${o.bs||1.35}) brightness(${o.bb||1.06}) blur(${o.blur??3}px)`;q.drawImage(c,-16,-9,w.W+32,w.H+18);q.filter='none';if(o.rays)o.rays(q);
  edge(q,mb,o.be||'#fff4b8',4,26,.55);q.filter=`saturate(${o.ms||1.35}) contrast(1.10)`;q.drawImage(volume(cut(c,mb),mb),0,0);q.filter='none';
  edge(q,mh,o.he||'#ffffff',9,30,.8);q.filter='saturate(1.40) contrast(1.08)';q.drawImage(volume(cut(c,mh),mh,.8),0,0);q.filter='none';return r}
// a speech balloon round the middle x,y with its tail at t
const balloon=(g,x,y,a,b,t)=>{const path=()=>{g.beginPath();for(let i=0;i<=80;i++){const q=i/80*6.2832,c=Math.cos(q),s=Math.sin(q),k=(Math.abs(c)**2.6+Math.abs(s)**2.6)**(-1/2.6);g.lineTo(x+a*c*k,y+b*s*k)}g.closePath()},tail=()=>{const d=norm([t[0]-x,t[1]-y,0]),n=[-d[1],d[0]],o=[x+d[0]*b*.55,y+d[1]*b*.55];g.beginPath();g.moveTo(o[0]+n[0]*52,o[1]+n[1]*52);g.quadraticCurveTo(o[0]+d[0]*60,o[1]+d[1]*60,...t);g.lineTo(o[0]-n[0]*52,o[1]-n[1]*52);g.closePath()};g.lineJoin='round';g.lineWidth=26;g.strokeStyle='#08060f';path();g.stroke();tail();g.stroke();g.fillStyle='#fff';path();g.fill();tail();g.fill()};
const plain=(g,s,x,y,z,col,a=0)=>{g.save();g.translate(x,y);g.rotate(a);g.transform(1,0,-.12,1,0,0);g.font=`${z}px Luckiest`;g.textAlign='center';g.textBaseline='alphabetic';g.lineJoin='round';g.lineWidth=z*.10;g.strokeStyle='#08060f';if(col!=='#15101f')g.strokeText(s,0,0);g.fillStyle=col;g.fillText(s,0,0);g.restore()};
let film_;const covers={
  A(g){const a=lifted(0),h0=pt(head(act.bebeV)),b=lifted(1),h1=pt(head(act.hero));const k=60;// slanted cut
    const half=(im,left,dx)=>{g.save();g.beginPath();if(left){g.moveTo(0,0);g.lineTo(960+k,0);g.lineTo(960-k,1080);g.lineTo(0,1080)}else{g.moveTo(1920,0);g.lineTo(960+k,0);g.lineTo(960-k,1080);g.lineTo(1920,1080)}g.clip();g.drawImage(im,dx,0);g.restore()};half(a,1,-480);half(b,0,480);
    g.lineCap='butt';for(const[lw,c]of[[34,'#08060f'],[16,'#ffffff']]){g.lineWidth=lw;g.strokeStyle=c;g.beginPath();g.moveTo(960+k*1.1,-54);g.lineTo(960-k*1.1,1134);g.stroke()}
    text(g,'ÂGE 0',640,190,180,{a:-.03});text(g,'ÂGE 14',1470,190,180,{a:-.03,col:YEL});arrow(g,[h0[0]-480+40,h0[1]-245],[860,h1[1]-270],[h1[0]+480-185,h1[1]-105],25);return[h0,h1]},
  B(g){g.drawImage(lifted(2),0,0);const h=pt(head(act.sauvage)),q=pt(palm(act.sauvage,'L'));text(g,'10 TONNES',470,185,170,{a:-.05,col:YEL});dashes(g,q[0],q[1]+20,95,1.0,2.0,3,56);return[h,q]},
  C(g){g.drawImage(lifted(3,{bs:1.9,bb:.98}),0,0);const h=pt(head(act.hero));balloon(g,1490,172,350,140,[h[0]-165,h[1]-205]);plain(g,"C'EST",1478,138,96,'#15101f',-.02);plain(g,'MA MÈRE !',1484,262,122,'#f0201c',-.02);dashes(g,h[0],h[1],262,-3.45,-2.95,3);sweat(g,h[0]+230,h[1]-150,28,.5);sweat(g,h[0]+285,h[1]-30,21,.8);return[h]}};
window.cover=async n=>{film_=await import('../maman.js');const c=cv(),r=covers[n](c.getContext('2d'));return[c.toDataURL('image/jpeg',.95),r]};
