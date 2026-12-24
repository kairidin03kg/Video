// Hook of the dinosaur film: thirty seconds, twenty-five shots.
import {act,w,W,A,M,THREE,D,put,at,head,palm,face,talk,blink,crack,set,prop,fx,words,say,end,mid,shot,cue,events,E,K,now,S_,voice,moodMix,MOOD} from '../maman.js';
import * as L from '../maman/lib.js'; import {rex,posed,gait,REX} from './rex.js';
import {DINO,BOULE,tip,PANIER} from './things.js';
const{add,sub,mul,norm,cross,mix,mixv,clamp,ss,euler,hand,G,B,mv2,cf,lin,punch,late,walkTo,runTo,br,DOWN,HIP,STRAP,FALL,FLY,SIT,CROUCH,UP,CHEER,TABLE,FISTDN}=L,{mm,mv,axis}=M;
const PI=Math.PI,H2=PI/2,FR=1/24,P=(n,o,fc,x)=>{const a=put(n,o,fc);if(x)face(a,fc,x);return a};
// ---- the mother
const hp=(x,y,z)=>add([0,4.72,3.10],mul(sub([x,y,z],[0,4.72,3.10]),1.24)); // a point of the drawing of her head, on the finished head
const MA=q=>{const g=prop('mere',()=>{const a=rex(REX.mum);a.g.A=a;return a.g});posed(g.A,q);return g.A},ma=()=>w.props.mere.A,on=(b,x,y,z)=>ma().sk.at(b,hp(x,y,z));
// camera through a list of places: [second, place, looked at, lens, roll, easing]
const way=(...N)=>(u,l)=>{let i=0;while(i<N.length-2&&l>=N[i+1][0])i++;const v=q=>typeof q==='function'?q(l):q,a=N[i],b=N[i+1],k=(b[5]||E)(clamp((l-a[0])/(b[0]-a[0])));return[mixv(v(a[1]),v(b[1]),k),mixv(v(a[2]),v(b[2]),k),mix(a[3],b[3],k),mix(a[4]||0,b[4]||0,k)]};
const fast=u=>1-Math.pow(1-u,4),fall=u=>u*u,PR=(n,mk,p,R,s=1)=>{const g=prop(n,mk);W.mat4(g,p,R||M.I3,Array.isArray(s)?s:[s,s,s]);return g};
const V=(name,to,o)=>shot(name,to,{set:'vallee',mood:'valjour',...o}),Y=(name,to,o)=>shot(name,to,{set:'yard',mood:'noon',...o}),C=(name,to,o)=>shot(name,to,{set:'classeD',mood:'room',...o});
// flat light in the sky, turned to the lens
const sky=(n,mk,p,s,roll=0)=>{const g=prop(n,mk),c=w.next||[0,1,0],z=norm(sub(c,p)),x=norm(cross([0,1,.001],z)),y=cross(z,x),k=Math.cos(roll),q=Math.sin(roll);W.mat4(g,p,[add(mul(x,k),mul(y,q)),add(mul(y,k),mul(x,-q)),z],[s,s,s]);return g};
// ================================================================== 1. eight tons
say(0,.30);const Z0=-5,HIT=3*FR;
V('patte',1.0,{shake:[[HIT,5]],shD:3,cam:(u,l)=>{const b=l>HIT?.34*Math.abs(Math.sin((l-HIT)*15))*Math.exp(-(l-HIT)*5):0;return[[1.35-.25*u,.30+b,Z0+4.0-.3*u],[.62,.72+b*.4,Z0+1.3],21,-.07]},go(t,l){const k=clamp(l/HIT),h=2.5*(1-k*k);if(l>=HIT){crack(0,.75,Z0+1.9,3.4);crack(1,.3,Z0+3.0,2.0)}MA({p:[0,Z0],y:-.30,h:0,pitch:.05,tail:.1,jaw:.1,legs:{L:{ball:[.05,h,1.5],lift:.2*(1-k),toe:.5*(1-k)},R:{ball:[0,0,-1.3],lift:.35}}});
  if(l>=HIT)fx(t,[{k:'puff',t:HIT,p:[.7,.05,Z0+1.8],n:70,r:2.6,r0:.8,s:.26,h:.35,life:.8,sp:8,seed:3},{k:'shard',t:HIT,p:[.7,.1,Z0+2.0],n:60,v:4.6,up:5.5,r0:.8,s:.10,life:1.3,seed:8}])},over:(c,t,l)=>words(c,'8 TONNES',l-HIT-.29,{x:.26,y:.22,size:190,len:.95,a:-.05})});
cue(HIT,'HIT',0);cue(HIT+.05,'crumble',-6);
// up the leg to the muzzle, a roar, then straight into the mouth
say(1,1.62);const M0=now(),NOSE=[0,4.7,Z0+5.6];
const mum2=(l,o={})=>{const r=ss(.42,.60,l),k=ss(.30,.55,l);return MA({p:[0,Z0],y:-.42,pitch:.10,tail:.25*Math.sin(l*3),neck:.32,head:.20-.16*r,turn:.10*(1-k),jaw:mix(.05,1.0,r)-.05*Math.sin(l*50)*r,lid:.25-.2*r,brow:.35,look:[.1,-.3],arms:.5*r,legs:{L:{ball:[.05,0,1.5]},R:{ball:[0,0,-1.3],lift:.35}},...o})};
const THROAT=()=>PR('gorge',S_.gorge,on('head',0,4.50,3.44),ma().sk.B.head.R,[.40,.34,.34]);
V('gueule',M0+1.62,{shakeC:.5,shake:[[M0+.45,2.6]],cam:(u,l)=>{const f=on('head',0,4.40,6.35),g=on('head',0,4.48,3.3),out=add(on('head',0,4.75,6.4),[.75,-.75,.5]);return way([0,[1.10,.30,Z0+3.7],[.62,.72,Z0+1.3],21,-.07],[.36,out,on('head',0,4.72,4.2),25,.05,fast],[.78,f,g,22,0],[1.62,on('head',0,4.47,4.12),add(g,[0,-.05,0]),17,.10,x=>x*x*(1.6-.6*x)])(u,l)},go(t,l){mum2(l);THROAT();crack(0,.75,Z0+1.9,3.4);crack(1,.3,Z0+3.0,2.0)},lines:0,over:(c,t,l)=>words(c,'60 DENTS',t-mid(1,.38),{x:.235,y:.40,size:150,col:'#ffc93f',len:.55,a:-.06})});
cue(M0+.02,'whoosh',2);cue(M0+.42,'roar',0);cue(M0+1.1,'whooshlong',0);
// the baby between the teeth
say(2,now()+.10);const DE=now();
V('bebe',DE+.98,{shQ:3,shD:.5,shake:[[DE+.04,1.6]],cam:(u,l)=>{const p=on('jaw',0,4.75,4.50);return[add(p,[mix(.75,.30,E(u)),mix(-.10,.06,E(u)),mix(2.3,1.55,fast(u))]),add(p,[0,.13,0]),mix(36,42,u),.03]},go(t,l){const k=1-clamp(l/.12);MA({p:[0,Z0],y:-.42,pitch:.10,neck:.20,head:-.08+.02*Math.sin(l*4),jaw:.80+.2*k-.06*Math.exp(-l*9)*Math.sin(l*40),lid:.45,brow:-.1,look:[0,-.6],legs:{L:{ball:[.05,0,1.5]},R:{ball:[0,0,-1.3],lift:.35}}});
  const J=ma().sk.B.jaw.R,q=on('jaw',0,4.625,4.34);THROAT();P('bebeD',{...SIT,p:sub(q,[0,.045,0]),R0:J,hk:.30,lean:-.12+.03*Math.sin(l*3.2),lL:[.62,.10,-.6,.25],lR:[.60,.10,-.6,.25],aL:{w:[-.10,.06,.40],f:[-.5,.75,.3],a:[.2,.3,-.9],pole:[.6,-1,-.1],curl:G},aR:{w:[.10,-.60,.35],f:[-.2,-.5,.8],a:[-.8,.2,0]},head:[.10,.10,.28+.03*Math.sin(l*3)]},'asleep')},over(c,t,l){for(let i=0;i<3;i++){const z=l-.12-i*.22;if(z>0)words(c,'Z',z,{x:.60+.032*i+.01*Math.sin(z*8),y:.44-.10*i-.05*z,size:62+28*i,a:.2,col:'#e8f2ff',len:1})}}});
cue(DE+.02,'clac',0);cue(DE+.35,'snore',-4);
// on top of her head, at full speed
const RUN0=now(),spd=15.5,run=t=>{const d=t-RUN0,ph=d*1.62+.12;return{ph,z:1.5-d*spd}},JUMP=RUN0+.98;
const rider=(t,l)=>{const q=run(t),g=gait(q.ph,3.3,.95,1);MA({...g,p:[0,q.z],yaw:PI,y:g.y-.05,pitch:.03,neck:.12+.05*Math.sin(q.ph*12.566),head:.02,jaw:.32+.14*Math.sin(q.ph*12.566+1),brow:.2,lid:.12,arms:.4,wag:.25});const top=on('head',0,5.24,3.42),k=ss(JUMP-.24,JUMP-.06,t),j=Math.max(0,t-JUMP),wob=Math.sin(q.ph*12.566+.6);
  const ride={hk:.80-.05*wob,lean:.24,twist:.35,lL:[.42,0,0,.05],lR:[-.42,0,0,.05],aL:{w:[.72,.05+.10*wob,.30],f:[.9,.15,.3],a:[0,-.2,1],pole:[.2,-1,-.4]},aR:{w:[.72,.10-.10*wob,-.10],f:[.9,.2,-.1],a:[0,-.2,1],pole:[.2,-1,-.4]},head:[-.25,-.10,0]};
  const jump={...FLY,hk:1,lean:.10,lL:[.30,.42,.5],lR:[-.25,.18,.8],aL:{...CHEER,w:[.30,.80,.2]},aR:{...CHEER,w:[.45,.55,-.2]},head:[0,-.35,0]};
  P('sauvage',{...B(B(ride,CROUCH,k*.8),jump,ss(0,.12,j)),p:[top[0],top[1]-.03+j*7.6-4.6*j*j,top[2]-j*2.2],yaw:PI},j>0?'shout':'grin')};
V('galop',now()+1.32,{smear:[0,.62],lines:1,shakeC:.35,shQ:9,cam:(u,l,t)=>{const h=run(t).z-4.2,j=Math.max(0,t-JUMP),a=E(clamp(l/.9));return[[mix(5.6,3.3,a),mix(4.6,5.7,a)+j*2.2,h-mix(3.4,2.6,a)],[0,mix(5.4,6.0,a)+j*6.2-3*j*j,h+.55],mix(27,30,a),mix(.09,-.05,a)]},go:rider});
for(let i=0;i<4;i++)cue(RUN0+.10+i*.31,'heavy',2);cue(RUN0,'wind',6,{end:now()});cue(JUMP,'whoosh',3);
// ================================================================== 2. school
const LZ=-1.5,LAND=now()+4*FR;say(3,LAND+.10);const ENZ=[-2.3,0,LZ-.5];
const KIDS=(t,fc='wowbig')=>[['k1',2.5,-1.3,-.95],['k3',3.3,0,-1.45],['k2',1.7,-2.6,-.5],['k4',-2.5,1.3,2.1],['samir',-1.1,-2.9,.5]].forEach(([n,x,z,y],i)=>put(n,{p:[x,0,LZ+z],yaw:y,...br(t+i),...(i===0?{aL:L.FACEP,aR:L.FACEP}:i===2?{aL:B(DOWN,L.POINT,.9)}:{})},fc));
Y('ecole',LAND+.62,{shake:[[LAND,3]],cam:(u,l)=>[[mix(1.9,1.5,u),.42,LZ+mix(3.7,3.2,fast(u))],[0,mix(2.1,.85,clamp(l/(4*FR))),LZ],27,.04],go(t,l){const j=LAND-t,k=ss(0,.30,t-LAND-.12);if(j<=0){crack(0,0,LZ,1.35);fx(t,[{k:'puff',t:LAND,p:[0,.03,LZ],n:50,r:1.5,r0:.25,s:.12,h:.25,life:.9,sp:7,seed:4},{k:'plate',t:LAND,p:[0,.05,LZ],n:14,v:2.4,up:3.4,s:.06,life:1.1,seed:2}])}
  const a=P('hero',j>0?{...B(FLY,CROUCH,.35),p:[0,j*17,LZ],yaw:.15}:{...B(CROUCH,br(t),k),p:[0,0,LZ],yaw:.15,head:[0,.25*(1-k),0]},j>0?'shout':'calm');KIDS(t);P('enzo',{p:ENZ,yaw:1.3,...br(t)},'puzzled')}});
cue(LAND,'boom',4);cue(LAND,'stone',0);cue(LAND+.35,'crowd',-10,{end:LAND+4.6});
Y('cour',end(3)+.10,{cam:cf([0,1.28,LZ],.15,-1.55,.62,2.5,1.75,.04,29,36,u=>1-Math.pow(1-u,2.2)),go(t,l){crack(0,0,LZ,1.35);P('hero',{...br(t),p:[0,0,LZ],yaw:.15,head:[.30*Math.sin(l*2.4),-.02,0]},'calm',{lx:.10*Math.sin(l*4),blink:blink(l,.7,1.45)});KIDS(t);const k=ss(1.0,1.5,l);P('enzo',{...A.walk(l*1.5),p:mixv([-2.6,0,LZ-1.0],[-1.15,0,LZ-.12],ss(.6,1.8,l)),yaw:H2-.05},'mock')}});
cue(now()-1.7,'whooshlong',-4);cue(now()-1.2,'bell',-6);
// the push
say(4,now()+.06);const PU=mid(4,.52),OUT=end(5-1)+.20,HY=H2;
const hero2=(t,o={},fc='calm',x)=>P('hero',{...br(t),p:[0,0,LZ],yaw:HY,...o},fc,x);
const pushed=(t,k,s=0)=>{const g=[-.115,1.02,LZ],x=mix(-.72,-.93,k);return P('enzo',{p:[x+s,0,LZ],yaw:H2,hk:mix(.95,.74,k),lean:mix(.05,.50,k),lL:[mix(.1,.14,k),0,0],lR:[mix(-.1,-.62,k),0,.35*k],aL:hand('L',add(mixv([-.42,1.22,LZ],g,k),[0,.02,-.13]),[.25,1,0],[1,0,0],[.12,.1,.1,.12,.1]),aR:hand('R',add(mixv([-.42,1.22,LZ],g,k),[0,.02,.13]),[.25,1,0],[1,0,0],[.12,.1,.1,.12,.1]),head:[.04*Math.sin(t*37)*k,.16*k,.05*Math.sin(t*29)*k]},k>.6?'strain':'mock')};
Y('mains',OUT,{shake:[[PU,1.6]],cam:way([0,[-1.7,1.35,LZ+2.3],[-.5,1.2,LZ],34,.02],[PU-now(),[-.80,1.25,LZ+1.75],[-.32,1.18,LZ],40,.02,fast],[OUT-now(),[-.25,1.30,LZ+1.55],[-.22,1.26,LZ],39,-.04]),go(t){crack(0,0,LZ,1.35);const k=t<PU-2*FR?0:clamp((t-PU+2*FR)/(2*FR));hero2(t,{head:[.9*ss(PU+.18,PU+.32,t),0,0]},'calm',{lx:.12*ss(PU+.15,PU+.25,t)});pushed(t,k,.006*Math.sin(t*70)*k);KIDS(t);fx(t,[{k:'puff',t:PU,p:[-.14,1.05,LZ],n:14,r:.35,s:.045,h:.2,life:.4,seed:6},...[0,1,2].map(i=>({k:'puff',t:PU+.05+i*.14,p:[-1.2,.02,LZ],n:10,r:.35,s:.07,life:.5,seed:i+20}))])}});
cue(PU,'thud',4);cue(PU+.05,'strain',2);cue(PU+.1,'slide',-6);
// and away he goes: hands leave the back, the yard streams past, the hoop
say(5,now()+.02);const F0=now()+3*FR,FT=.98,HOOP=[PANIER[0],PANIER[1],0];
const fly=t=>{const k=(t-F0)/FT,p=[mix(-.95,HOOP[0],k),1.05+(HOOP[1]-.25-1.05)*k+4*1.55*k*(1-k),mix(LZ,0,k)];return{k,p}};
const flung=(t,sp=1)=>{const{k,p}=fly(t);return P('enzo',{hk:.55,hz:0,lL:[.60+.12*Math.sin(t*31),.45,-.2,.15],lR:[.52-.12*Math.sin(t*31),.30,-.2,.15],aL:{w:[.45,.15,.72],f:[.4,.3,1],a:[-.9,.2,.2],pole:[.6,-.6,-.6]},aR:{w:[.45,.25+.1*Math.sin(t*27),.70],f:[.4,.5,1],a:[-.9,.2,.2],pole:[.6,-.6,-.6]},p:add(p,[0,-.55,0]),yaw:H2,R0:axis([0,0,1],.55*Math.sin(k*3)*sp),head:[0,-.12,.1*Math.sin(t*20)]},'scared')};
Y('envol',F0+.72,{lines:0,shake:[[F0,2.6]],cam:(u,l,t)=>{if(t<F0)return[[-.35,1.30,LZ+2.3],[-.35,1.12,LZ],30,-.03];const q=fly(t).p,k=fast(clamp((t-F0)/.16));return[mixv([-.35,1.3,LZ+2.3],add(q,[.9,.25,3.0]),k),mixv([-.35,1.12,LZ],add(q,[0,.05,0]),k),30,mix(-.03,.10,k)]},go(t,l){crack(0,0,LZ,1.35);hero2(t,{head:[.9,0,0],lean:t<F0?0:-.02},t<F0?'calm':'puzzled');KIDS(t);if(t<F0)pushed(t,1,-.05*l);else flung(t);prop('panier',S_.panier,0);fx(t,[{k:'puff',t:F0,p:[-.4,1.05,LZ],n:26,r:.8,s:.10,h:.5,life:.6,seed:7,d:[-3,.4,0]}])}});
cue(F0,'HIT',-8);cue(F0+.02,'whooshlong',4);cue(F0+.05,'cris',-2);
const IN=F0+FT;
Y('panier',IN+.62,{shake:[[IN,2]],cam:(u,l,t)=>[[HOOP[0]+mix(3.6,2.7,fast(u)),mix(2.1,2.6,u),mix(3.5,3.1,u)],[HOOP[0]+.05,mix(3.3,3.12,u),0],mix(30,34,u),-.04],go(t,l){prop('panier',S_.panier,0);const d=t-IN;if(d<0)flung(t);else{const s=.06*Math.sin(d*26)*Math.exp(-d*5);P('enzo',{hk:.30,lean:.42,lL:[.62,.72,-1.1,.10],lR:[.66,.66,-1.0,.10],aL:{w:[.60,.30+s,.35],f:[.7,.6,.4],a:[-.7,.3,.4],pole:[.5,-.7,-.5]},aR:{w:[.60,.22-s,.35],f:[.7,.5,.4],a:[-.7,.3,.4],pole:[.5,-.7,-.5]},p:[HOOP[0],HOOP[1]-.36+s,0],yaw:H2-.35,head:[0,-.10,.10*Math.sin(d*9)]},'wowbig')}}});
cue(IN,'panier',2);cue(IN+.1,'boing',2);
// ================================================================== 3. the blackboard
const BX=0,BY=1.80,BZ=-4.262,on2=([x,y],z=.02)=>[BX+x,BY+y,BZ+z];
const DR0=now()-.42;say(6,now()+.04);const DR1=end(6)+.02;
const CLS=(t,fc,o={})=>{[['k1',0],['k2',2],['samir',3],['k3',5],['k4',8]].forEach(([n,i],j)=>{const[x,z]=S_.DESK[i];put(n,{...SIT,p:[x,-.02,z+.60],yaw:PI,aL:TABLE,aR:TABLE,head:[.10*Math.sin(t*1.1+j*2),.02,0],...o},fc||['calm','smile','happy','calm','calm'][j])})};
const board=(kd,kb,keep)=>{for(const[n,mk,k]of[['cd',S_.craieDino,kd],['cb',S_.craieBoule,kb]]){if(k<=0)continue;const g=PR(n,mk,[BX,BY,BZ+.012]);g.show(k,n==='cd'?keep:undefined)}};
// he writes with his left hand, standing to the right of the drawing, so the drawing stays in sight
// he walks along the board after his hand: his place is the mean of where the chalk is just before and just after
const prof=(t,q,o={},fc='calm',x,way_)=>{const N=[-.17,-.12,-.07,-.03,0,.03,.07,.12,.17],y=BY+q[1],x0=N.reduce((s,d)=>s+clamp((way_?way_(t+d):q)[0]+.40,-1.6,1.90),0)/N.length,dx=Math.max(0,x0-.25-q[0]),lift=.22+Math.max(0,y-(1.62+Math.sqrt(Math.max(.05,.34-dx*dx)))),fw=[-.25,.75,-.55];const a=P('maitre',{...br(t),p:[x0,lift,-3.92],yaw:PI,lean:.03,aL:hand('L',sub(on2(q,.045),mul(norm(fw),.070)),fw,[-.3,-.5,-.6],[.75,.95,1.1,1.1,.6]),aR:DOWN,head:[.35,-.10,0],...o},fc,x);PR('baton',S_.batonnet,on2(q,.036),mm(axis([0,0,1],-.5),axis([1,0,0],1.15)));return a};
const kD=t=>clamp((t-DR0)/(DR1-DR0)),wD=t=>tip(DINO,kD(t)),wB=t=>tip(BOULE,kB(t));
C('craie',mid(6,.62),{shQ:3,cam:(u,l,t)=>{const q=tip(DINO,kD(t)*.94+.03),s=tip(DINO,kD(t-.07)*.94+.03),p=on2(s);return[add(p,[-.98+.25*u,.05,mix(.62,1.0,u)]),add(p,[.06,-.03,0]),30,.12]},go(t){board(kD(t),0);prof(t,tip(DINO,kD(t)),{},'calm',null,wD)}});
cue(now()-.95,'craie',0);cue(now()-.45,'craie',0);
C('dessin',DR1+.03,{cam:mv2([-3.2,1.55,.2],[-2.5,1.80,-1.35],[-.3,1.65,-4.2],[-.45,1.85,-4.2],29,29,punch),go(t){board(kD(t),0);prof(t,tip(DINO,kD(t)),{},'calm',null,wD);CLS(t)}});cue(now()-.4,'craie',-1);
say(7,now()+.05);const BO0=now()+2*FR,BO1=end(7)-.12,kB=t=>clamp((t-BO0)/(BO1-BO0));
C('boule',end(7)+.10,{shQ:3,shake:[[BO0,2.2]],cam:(u,l,t)=>[[mix(.45,.75,u),mix(1.80,1.95,u),mix(-3.30,-2.45,fast(u))],[mix(1.22,1.28,u),mix(2.05,2.02,u),-4.26],30,mix(.10,-.04,u)],go(t){board(1,kB(t));const b=t<BO0?1-(BO0-t)/(2*FR):1,q=tip(BOULE,kB(t));prof(t,q,{},'calm',null,wB);if(b<1)w.props.baton.visible=false;fx(t,[{k:'puff',t:BO0,p:on2([1.3,.28],.05),n:60,r:.34,r0:.02,s:.011,h:.30,life:.5,seed:9},...[0,1,2,3].map(i=>({k:'puff',t:BO0+.18+i*.16,p:on2(tip(BOULE,(i+1)/4.5),.05),n:14,r:.14,r0:.01,s:.009,h:.15,life:.4,seed:i+40}))])}});
cue(BO0,'craieboum',2);cue(BO0+.2,'craie',0);cue(BO0+.62,'craie',0);
say(8,now()+.10);const TU=now()+.02,MX=1.62;
const prof2=(t,k,o={},x)=>P('maitre',{...br(t),p:[MX,.22,-3.62],yaw:mix(PI,-.12,k),aL:DOWN,aR:B(DOWN,{w:[.10,.10,.55],f:[.1,1,.2],a:[-1,.1,.1],pole:[.7,-.8,-.1],curl:[0,1.4,1.4,1.4,1]},ss(.25,.45,t-TU)),head:[0,.06,0],...o},'cold',x);
C('prof',mid(8,.56),{cam:way([0,[.2,1.75,.4],[1.1,1.85,-4],30,.0],[.30,[1.52,1.98,-1.95],[1.36,2.03,-3.62],35,.03,fast],[1.35,[1.50,2.00,-2.30],[1.40,2.04,-3.62],38,-.03,lin]),go(t){board(1,1);prof2(t,fast(clamp((t-TU)/(5*FR))),{},{talk:talk(8,t)})}});cue(TU,'whip2',4);
// one stroke of the sponge
const WI=now()+3*FR,WT=.46,sx=t=>mix(.62,-2.15,E(clamp((t-WI)/WT)));
C('efface',end(8)+.12,{cam:(u,l,t)=>[[mix(.35,-.35,u),1.78,mix(-1.35,-1.05,u)],[mix(.05,-.30,u),1.86,-4.25],27,mix(-.05,.03,u)],go(t){const x=sx(t),y=-.06+.22*Math.sin(clamp((t-WI)/WT)*12),p=[x,BY+y,BZ+.05];board(1,1,q=>q<x-.02);PR('eponge',S_.eponge,p,axis([0,0,1],.25*Math.cos(clamp((t-WI)/WT)*9)),[1.7,2.3,1.5]);P('maitre',{...A.walk((t-WI)*2.2),p:[x+.50,.22,-3.86],yaw:PI+.35,lean:.12,aL:hand('L',add(p,[.02,0,.06]),[-.4,.75,-.4],[0,0,-1],[.2,.2,.2,.2,.1]),aR:DOWN,head:[.3,0,0]},'cold');fx(t,[0,1,2,3,4,5].map(i=>({k:'puff',t:WI+.06+i*.065,p:[sx(WI+.06+i*.065),BY-.1,BZ+.1],n:34,r:.5,r0:.2,s:.018,h:.5,life:.55,seed:i+60})))}});
cue(WI,'eponge',3);
// ================================================================== 4. the desk
say(9,now()+.07);const DS=[0,1.0],seat=[0,0,1.62];
const desk=(k)=>{PR('chaiseD',S_.chaiseD,[0,0,1.62],euler(PI));if(k<=0)PR('pupitre',S_.pupitre,[0,0,1.0]);else{const a=1-Math.pow(1-clamp(k),2);PR('demiG',S_.demiG,[-.575-.10*a,.72-.30*a,1.0],axis([0,0,1],-.82*a));PR('demiD',S_.demiD,[.575+.10*a,.72-.30*a,1.0],axis([0,0,1],.82*a))}};
const eleve=(t,o={},fc='calm',x)=>P('hero',{...SIT,p:seat,yaw:PI,aL:TABLE,aR:TABLE,...o},fc,x);
C('yeux',end(9)+.28,{shQ:3,cam:(u,l)=>{const h=head(act.hero);return[add(h,[.03,.02,mix(-1.0,-.52,fast(u))]),add(h,[0,.005,0]),mix(40,mix(46,52,u),fast(u)),0]},go(t,l){desk(0);eleve(t,{head:[0,.0,0]},{lid:.02,in:-.02,up:.05,m:.06,bend:-.015},{blink:blink(l,.20)})}});
cue(voice[9]-.02,'boomfar',-2);
say(10,now()+.16);const SM=now()+6*FR;
const fist=(s,y,z)=>hand(s,[s==='L'?-.16:.16,y,z],[0,-.35,-1],[s==='L'?1:-1,0,0],G);
C('table',SM+.74,{shake:[[SM,4.5]],cam:way([0,[1.15,.62,-.45],[.05,.95,1.3],25,.05],[SM-now()-FR,[.95,.55,-.20],[.02,1.0,1.3],25,.05],[SM-now()+.12,[.85,.46,-.10],[0,.78,1.3],23,-.04,fast],[2,[1.0,.52,-.55],[0,.80,1.3],26,-.02]),go(t,l){const u=ss(0,.12,l),d=clamp((t-SM+2*FR)/(2*FR)),y=mix(mix(.80,1.62,u),.70,d*d),br_=t>=SM?clamp((t-SM)/(5*FR)):0;desk(br_);const y2=y-.22*br_;eleve(t,{lean:mix(-.10*u,.42,d),aL:fist('L',y2,mix(1.30,1.06,d)),aR:fist('R',y2,mix(1.30,1.06,d)),head:[0,-.25*d,0]},d>.5?'shout':'angry');CLS(t,t>SM+.1?'wowbig':null);
  if(t>=SM)fx(t,[{k:'shard',t:SM,p:[0,.74,1.0],n:90,v:2.4,up:2.8,d:[1.1,1.2,-2.6],s:.045,r0:.35,life:1.4,seed:5},{k:'puff',t:SM,p:[0,.45,1.1],n:30,r:1.0,r0:.5,s:.022,h:.06,life:.45,seed:6}])}});
cue(SM,'HIT',2);cue(SM,'tablecasse',3);cue(SM-.16,'whoosh',0);
C('silence',end(10)+.06,{cam:mv2([-2.9,1.95,-2.6],[-2.45,1.85,-2.2],[.1,.75,1.2],[.1,.80,1.2],27,29,lin),go(t){desk(1);eleve(t,{lean:.30,aL:fist('L',.52,1.12),aR:fist('R',.52,1.12),head:[0,.05,0]},'cold');CLS(t,'wowbig',{head:[0,0,0]});['k1','k2','samir','k3','k4'].forEach((n,j)=>{const[x,z]=S_.DESK[[0,2,3,5,8][j]],d=Math.atan2(0-x,1.4-(z+.6));let y=d-PI;y=Math.atan2(Math.sin(y),Math.cos(y));put(n,{...SIT,p:[x,-.02,z+.60],yaw:PI+clamp(y,-1,1)*.55,aL:TABLE,aR:TABLE,head:[clamp(y,-1,1)*.75,0,0]},'wowbig')})}});
cue(now()-.45,'crumble',-10);
// ================================================================== 5. into the eye, the sky, the nest
say(11,now()+.05);const EY=now();
C('regard',mid(11,.50),{cam:way([0,[.36,1.36,2.75],[.25,1.42,-4.2],27,.04],[.30,[.38,1.40,2.55],[.30,1.45,-4.2],28,.03,lin],[mid(11,.50)-EY,[1.02,1.92,-3.10],[1.22,2.02,-4.2],30,-.05,x=>x*x*(1.7-.7*x)]),go(t){desk(1);board(1,1,()=>false);eleve(t,{lean:.18,aL:fist('L',.52,1.12),aR:fist('R',.52,1.12),head:[-.2,-.12,0]});CLS(t,'wowbig')}});cue(now()-1.0,'whooshmid',2);const EY1=now();
C('pupille',end(11)-.02,{shQ:3,shakeC:.10,cam:(u,l)=>{const a=act.hero,h=head(a),e=add(h,mv(a.sk.B.head.R,[.0607,.0045,.2160])),c0=add(h,[.35,.10,-1.75]),k=l<.22?.45*fast(l/.22):mix(.45,1,Math.pow(clamp((l-.22)/(end(11)-.02-EY1-.22-FR)),1.7));return[mixv(c0,add(e,[0,0,-.034]),k),mixv(add(h,[0,.02,0]),e,ss(.0,.5,k)),mix(38,34,k),mix(0,.35,late(k))]},go(t,l){desk(1);eleve(t,{lean:.18,aL:fist('L',.52,1.12),aR:fist('R',.52,1.12),head:[0,.0,0]},{lid:.0,in:.06,up:.08,m:.06,bend:-.02});CLS(t,'wowbig')},over(c,t,l,u){const k=ss(.90,1,u)*.9;if(k<=0)return;c.save();c.globalAlpha=k;c.fillStyle='#10132a';c.fillRect(0,0,w.W,w.H);c.restore()}});
cue(now()-1.0,'riser',0);
const ST=[26,112,-190],STAR=(t,s=7)=>{prop('astres',S_.astres,0);return sky('etoile',S_.etoile,ST,s*(1+.10*Math.sin(t*9)),.0)};
say(12,now()+.05);const NI={set:'vallee',mood:'valnuit'};
V('etoile',end(12)+.06,{...NI,over(c,t,l){const k=.8-l*8;if(k>0){c.save();c.globalAlpha=k;c.fillStyle='#10132a';c.fillRect(0,0,w.W,w.H);c.restore()}},cam:mv2([0,2.2,3],[1.6,3.4,-6],[24,100,-190],ST,30,70,u=>.45*K(u*3)+.55*u,.45,-.12),go(t,l,u){w.next=[0,2,0];STAR(t,8+4*u)}});cue(now()-.8,'etoile',0);
// from the star down to the nest in twelve frames
say(13,now()+.03);const DN=now()+4*FR,NID=(t)=>PR('nid',S_.nid,[0,0,0]);
const dort=(t,o={},fc='smile')=>{MA({p:[-6.3,-1.4],yaw:1.32,y:-1.75,pitch:.30,neck:.70,head:.10,jaw:.05,lid:1,brow:-.2,tail:.8,tailUp:-.3,legs:{L:{ball:[.1,0,.9]},R:{ball:[-.1,0,.6]}}})};
const assis=(t,o={},fc='wow')=>P('sauvage',{...SIT,hk:.24,lL:[.60,.12,-.3,.05],lR:[.66,0,-.2,.05],lean:-.10,p:[.35,.10,.2],yaw:2.45,aL:{w:[.30,-.78,-.28],f:[.3,-.8,-.3],a:[-.2,.1,1],pole:[.6,.1,-1]},aR:{w:[.30,-.78,-.28],f:[.3,-.8,-.3],a:[-.2,.1,1],pole:[.6,.1,-1]},head:[-.10,-.62,0],...o},fc);
V('chute',end(13)+.10,{...NI,shake:[[DN+.50,1.6]],cam:(u,l,t)=>{const k=clamp((t-DN)/.5),h=mix(60,0,k*k*(1.25-.25*k)),e=ss(.55,1,k),r=ss(0,1,clamp((t-DN-.5)/.8));const r2=clamp((t-DN-.5)/.95);return[[mix(.6,2.35,e)-.65*E(r2),3.0+h-1.45*e-.45*r2,mix(.4,-1.55,e)+.35*r2],[mix(.2,-.25,e),mix(.1,.85,e),mix(.1,.05,e)],mix(34,25,e)+4*r2,mix(.9,0,k)]},go(t){w.next=[0,2,0];STAR(t);NID();dort(t);assis(t)},lines:0,over(c,t){const k=(t-DN)/.5;if(k>0&&k<1){}}});
cue(DN,'whooshlong',5);cue(DN+.5,'thud',2);cue(DN+.7,'crickets',4,{end:now()});
// the star catches fire
say(14,now()+.05);const LU=now()+.30,LUE=end(14);
V('feu',end(14)+.12,{set:'vallee',mood:'valnuit',shake:[[LU,1.2]],shakeC:.12,cam:mv2([1.5,.92,4.6],[1.05,.80,3.7],[1.6,4.4,-8],[2.2,5.6,-8],23,24,lin),go(t){const k=ss(LU,LU+.55,t);L.setMood(moodMix('valnuit','valfin',k));w.next=[1.2,1,4];NID();if(t<LU)STAR(t,8);else{prop('astres',S_.astres,0).visible=k<.5;const g=sky('boule',S_.feuD,mixv(ST,[30,78,-150],E(clamp((t-LU)/1.2))),mix(3,13,fast(clamp((t-LU)/1.0)))*(1+.04*Math.sin(t*40)),-.62);g.tick(t*24/2)}
  const up=ss(LU+.05,LU+.25,t);MA({p:[-4.6,-1.6],yaw:2.55,y:mix(-1.55,-.35,up),neck:mix(-.5,-.12,up),head:-.35*up,jaw:.35*ss(LU+.3,LU+.5,t),lid:.0,brow:-.3,tail:.4,legs:{L:{ball:[.1,0,.9]},R:{ball:[-.1,0,-.3]}}});P('sauvage',{...br(t),p:[.75,.10,.2],yaw:PI-.2,hk:mix(.80,.97,up),lL:[.25,0,0],lR:[-.25,0,0],aL:B(DOWN,{w:[.35,.1,.45],f:[.3,.9,.4],a:[-.9,.1,.3],pole:[.6,-.8,-.2]},up*.8),aR:DOWN,head:[-.12,-.45,0]},'scared')}});
cue(LU,'ignite',3);cue(LU+.1,'rumble',2);
// she waits
say(15,now()+.10);
V('seule',end(15)+.42,{mood:'valfin',shakeC:.08,cam:way([0,[7.5,7.2,8.5],[-.5,6.0,-34],34,0],[.80,[4.4,3.6,-10.5],[0,4.6,-32],36,0,fast],[1.9,[1.7,2.6,-22.0],[.1,5.0,-32],34,.03,x=>x*x]),go(t,l){w.next=[3,3,-10];const g=sky('boule',S_.feuD,[34,70,-160],mix(15,21,clamp(l/1.8)),-.62);g.tick(t*24/2);const k=ss(.95,1.25,l);MA({p:[0,-32],yaw:.22,y:-.10-.05*Math.sin(l*2.4),neck:mix(.10,-.05,k),head:mix(.18,-.12,k),turn:mix(.7,-.1,ss(.35,.75,l)),jaw:.10+.06*Math.sin(l*3),lid:.12,brow:-.45,tail:.3*Math.sin(l*2),wag:.12,ph:l*3,arms:.1})}});
cue(now()-1.7,'wind',4,{end:now()});cue(now()-1.2,'gemit',-2);
// fire over everything, then the title
const FB=now();
V('ecran',FB+.52,{mood:'valfin',shakeC:.9,cam:(u,l)=>[[2.4,3.2,-19],[2.4+4*u,5.6+3*u,-32],32,.05*u],go(t,l){w.next=[2.4,3.2,-19];MA({p:[0,-32],yaw:.22,neck:-.1,head:-.35,jaw:.8,lid:0,brow:-.5,legs:{}});const k=clamp(l/.42),d=mix(120,7,1-Math.pow(1-k,2)),dirv=norm(sub([12,16,-40],[2.4,3.2,-19]));const g=sky('boule',S_.feuD,add([2.4,3.2,-19],mul(dirv,d)),mix(15,9,k),-.62);g.tick(t*24)},over(c,t,l){const a=ss(.30,.48,l);if(a>0){c.save();c.globalAlpha=a;c.fillStyle='#fff3c8';c.fillRect(0,0,w.W,w.H);c.restore()}}});
cue(FB,'riser',2);cue(FB+.38,'boom',6);
const TI=now();
V('titre',30,{mood:'valsoir',flash:1,shake:[[TI,4],[TI+.62,2.4]],shakeC:.05,shQ:9,cam:way([0,[3.1,4.0,-3.4],[.35,5.2,-9],23,.05],[.30,[2.7,4.3,-1.4],[.25,5.0,-9],24,.0,fast],[2.4,[1.9,4.5,-2.0],[.2,5.0,-9],25,-.02,lin]),go(t,l){const r=ss(.55,.68,l)*(1-ss(1.55,1.9,l));MA({p:[0,-12],yaw:.12,y:-.30,pitch:.04,neck:.02,head:mix(.10,-.10,r),jaw:mix(.15,1,r)-.05*Math.sin(l*50)*r,lid:.15,brow:.4,arms:.6,tail:.4*Math.sin(l*2),legs:{L:{ball:[.05,0,.9]},R:{ball:[0,0,-.7],lift:.2}}});const h=on('head',0,5.24,3.42),k=ss(.55,.68,l);P('sauvage',{...B({hk:.93,lL:[.22,0,0,.06],lR:[-.20,0,0,.06],aL:HIP,aR:HIP,head:[0,-.02,0]},{hk:.86,lL:[.30,0,0,.08],lR:[-.25,0,0,.08],lean:.12,aL:CHEER,aR:CHEER,head:[0,-.20,0]},k),p:add(h,[0,-.03,0]),yaw:.12},k>.5?'shout':'grin')},
  over(c,t,l){words(c,'ET SI TU AVAIS GRANDI',l-.10,{x:.5,y:.795,size:100,a:-.02});words(c,'CHEZ LES DINOSAURES ?',l-.62,{x:.5,y:.915,size:136,col:'#ffc93f',a:-.02})},fade:.22});
cue(TI+.10,'boom',2);cue(TI+.62,'roar',2);cue(TI+.62,'HIT',-4);
