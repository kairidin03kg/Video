// 11 - 30 s : the colonel, the town, the tunnel full of explosive, what is round the tunnel, the girl, the eye
import {PP,INS,SI,N,KEY,rn,BO,A,w,W,U,S_,PR,LUM,lampe,E,PI,euler,hand,mv,mm,axis,RN,PH,br,at,ACT} from '../gateau/kit.js'; import * as C from '../gateau/kit.js';
import {way,add,sub,mul,norm,mix,mixv,clamp,ss} from '../gateau/kit.js'; import {TY,HT} from './lieux.js'; import {GEANT,ECHELLE,FEUX,HITS,TH,JET,SUIE,MONT,NEIGE} from './a.js'; import {FLAGS} from '../engine.js';
import {TL,LAMPES,PAUME} from './lieux2.js'; import {HC} from '../jumeau/gens.js';
const lin=u=>u,S3=u=>u*u*(3-2*u),out=u=>1-Math.pow(1-clamp(u),3),cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// a mouth that says something between a and b
const DIT=(l,a,b)=>l<a||l>b?0:Math.abs(Math.sin((l-a)*17))*.8+.2*Math.abs(Math.sin((l-a)*29));
// ================================================================ 6. the colonel looks, puts the glasses down, turns to us: "Il a peur."
const P0=[-22,35.95,50],D0=norm([22,0,-50]),R0=[-D0[2],0,D0[0]],YG=Math.atan2(D0[0],D0[2]),hs=(s,p,f,n,c,pole)=>{const h=hand(s,[0,0,0],f,n,c,pole);h.world.wrist=add(p,mul(h.world.wrist,.1));return h};
const cam6=(b,r,h)=>add(P0,add(add(mul(D0,b),mul(R0,r)),[0,h,0]));
SI('colonel',13.3,null,'camp',{dof:0,shB:.1,shC:add(P0,[0,.1,0]),shQ:.55,sh:.4,bloom:.28,go(t,l){MONT({ville:0});GEANT(t,{f:{lid:.46,lx:-.03,ly:-.01},blink:l>1.5&&l<1.62?1:0,suie:SUIE(t),head:[-.20,.02,0]});PR('poste',S_.poste,P0,euler(YG+PI,0,0),1,0);
   const k=ss(.10,.62,l),q=ss(.16,.80,l),yaw=mix(YG-.35,YG-2.35,q),bob=.012*Math.sin(l*7)*ss(.6,1.0,l),pas=Math.sin(PI*ss(.16,.80,l));
   const o={...br(t),p:P0,yaw,lL:[.11,.07*Math.max(0,Math.sin(PI*clamp((l-.18)/.30))),0,.10],lR:[-.11,.07*Math.max(0,Math.sin(PI*clamp((l-.46)/.32))),0,-.10],twist:mix(.12,-.12,q),head:[mix(.22,-.34,ss(.10,.62,l)),mix(-.02,.03,k)+bob,mix(0,-.07,ss(1.0,1.5,l))]};
   const sp=DIT(l,.62,1.55),fc=l>1.50?['parle','sourire',ss(1.5,1.72,l)]:'parle',x={open:l<1.5?.012+.060*sp:undefined,lid:mix(.34,.30,k),bend:l>1.5?.034:.01};
   let a=PP('colonel',o,null);const hp=a.sk.o.head,b0=at(a,'head',hp),X=norm(sub(at(a,'head',add(hp,[1,0,0])),b0)),Y=norm(sub(at(a,'head',add(hp,[0,1,0])),b0)),Z=norm(sub(at(a,'head',add(hp,[0,0,1])),b0));
   const ey=at(a,'head',add(HC(a.sk),[0,.004,.105])),dy=[Math.sin(yaw),0,Math.cos(yaw)],ly=[dy[2],0,-dy[0]],bas=add(P0,add(add(mul(dy,.034),mul(ly,-.002)),[0,.118,0])),c=mixv(ey,bas,k),z=norm(mixv(Z,norm(add(mul(dy,.75),[0,-.66,0])),k)),x1=norm(cr([0,1,0],z)),y1=cr(z,x1);PR('jumelles',S_.jumelles,c,[x1,y1,z],1,2);
   const g=add(c,mul(z,.0085));PP('colonel',o,fc,[['L',hs('L',add(g,mul(x1,.0062)),norm(add(add(mul(x1,-.45),mul(z,.35)),mul(y1,.75))),mul(x1,-1),[1.0,1.0,1.0,1.0,.5],add(ly,[0,-1.1,0]))],['R',hs('R',add(g,mul(x1,-.0062)),norm(add(add(mul(x1,.45),mul(z,.35)),mul(y1,.75))),x1,[1.0,1.0,1.0,1.0,.5],add(mul(ly,-1),[0,-1.1,0]))]],x);
   // one of his men, who does not smile
   PP('p1',{...br(t+1.3),p:add(P0,add(mul(D0,.20),mul(R0,.150))),yaw:YG-.25,lean:-.03,head:[.1+.05*Math.sin(t*1.7),-.06,0],aL:{w:[.10,.40,.12],f:[-.7,.5,.1],a:[0,.3,1],pole:[1,.2,-.2],curl:[.2,.2,.2,.3,.1]},aR:{w:[.10,.40,.12],f:[-.7,.5,.1],a:[0,.3,1],pole:[1,.2,-.2],curl:[.2,.2,.2,.3,.1]}},'choc');
   const G=[];for(let i=0;i<34;i++){const a=rn(i)*6.28,k=rn(i,3);G.push({p:[Math.sin(a)*(5.5+6*k)+(l+3)*.6*k,TY+4+11*k+l*.4+3*(rn(i,7)-.5),-1+Math.cos(a)*4],s:(.7+1.3*rn(i,5))*(.5+k*.8),h:0,g:.86+.10*rn(i,9),b:rn(i),r:i})}FEUX('boules',S_.boules,G);
   for(let i=0;i<2;i++){const a=l*1.9+i*2.6,p=[Math.sin(a)*13,TY+3+2*Math.sin(a*.7+i),Math.cos(a)*11],d=[Math.cos(a),.12*Math.cos(a*.7),-Math.sin(a)];JET(i,p,d,-.8,1.3)}},
 cam:way([0,cam6(-.150,.050,.166),add([0,TY+.8,0],mul(R0,-6.2)),41,0],[2.4,cam6(-.132,.046,.163),add([0,TY+.8,0],mul(R0,-6.4)),44,0,S3])});
// ================================================================ 7. the town under him
ECHELLE();
// ================================================================ 8. a road tunnel, full of explosive
const FACE8=(i,t)=>i?'effort':'dur';
const PORTE=(n,t,l,x,z0,v,ph0)=>{const d=v*l,z=z0+d,p=[x,0,z],S=C.A.body?1:1;const q=RN(n,'pas',d+ph0,{}),b=.012*Math.sin((d+ph0)*8),c=[x,1.06+b,z+.43];PR('cx'+n,S_.caisse,c,euler(H2_,0,0),1,2);PP(n,{...q,p,yaw:0,lean:-.05},FACE8(n==='s2'),[['L',hand('L',add(c,[.375,-.06,-.02]),[0,.12,1],[-1,0,0],[.7,.8,.8,.8,.4],[.9,-.9,-.3])],['R',hand('R',add(c,[-.375,-.06,-.02]),[0,.12,1],[1,0,0],[.7,.8,.8,.8,.4],[-.9,-.9,-.3])]])},H2_=PI/2;
SI('tunnel',18.1,null,'galerie',{dof:.10,shC:null,shQ:7,shD:8,shakeC:.25,sh:.75,bloom:.40,go(t,l){C.set('tunnel');PR('jours',S_.jours,[1.55,0,TL-7.0],euler(.28,0,0),1,2);
   PORTE('s1',t,l,-.95,9.5,1.45,0);PORTE('s2',t,l,.75,17.5,1.40,.6);
   {const p=[-2.05,0,27.2],h=[-3.02,1.62+.012*Math.sin(t*9),27.75];PP('s3',{...br(t),p,yaw:-1.0,lean:.10,lL:[.18,0,.05,.1],lR:[-.18,0,-.10,-.1],head:[-.1,-.02,0]},'dur',[['L',hand('L',h,[-.9,.1,.35],[0,-.2,-1],[.6,.7,.7,.7,.4],[.4,-1,0])],['R',hand('R',add(h,[.10,-.16,-.22]),[-.8,.35,.3],[0,.2,1],[.6,.7,.7,.7,.4],[-.3,-1,-.3])]])}
   const cz=w.cam.position.z,i0=Math.max(0,Math.floor((cz+3)/6));for(let i=0;i<7;i++){const L=LAMPES[Math.min(LAMPES.length-1,i0+i)];lampe(i,[L[0],L[1]-.25,L[2]],i0+i<LAMPES.length?2.6:0);if(i0+i<LAMPES.length)LUM('tl'+i,L,.55,'#ffd38a',.62)}},
 cam:way([0,[-.10,1.55,1.5],[.05,1.45,16],24,.0,lin],[.55,[.0,1.95,12.0],[.1,1.45,28],24,.05,lin],[1.15,[.15,1.75,31],[.2,1.5,48],25,-.06,lin],[1.62,[.35,1.60,49.5],[.45,1.7,TL],27,.02,out],[2.1,[.42,1.55,51.6],[.42,1.85,TL],29,0,S3])});
// ================================================================ 9. what holds the rock round the tunnel
SI('mains',20.3,null,'dessous',{dof:.05,shC:[0,1,0],shQ:13,shakeC:.10,sh:.4,bloom:.40,go(t,l){C.set('sousmont');PR('main',S_.main,[0,.018*Math.sin(t*23)*0,0],null,1,2);for(let i=0;i<7;i++){const x=-7.5+2.5*i;lampe(i,[x,.40,-.85],.36);LUM('tm'+i,[x,.77,-1.05],.30,'#ffcf86',.55)}
   // men with boxes, as small as grains
   const G=[],K=[];for(let i=0;i<9;i++){const x=-9+2.1*i+(i%2?-.14:.14)*l;G.push({p:[x,.35-.375+.095,-.80],s:[.026,.085,.026],r:[0,0,.06*Math.sin(l*9+i)]});G.push({p:[x,.35-.375+.195,-.80],s:.024})}INS('hommes',S_.hommes,G,2);
   // grit that comes down from the ceiling
   for(let i=0;i<120;i++){const e=(l*1.0+rn(i)*3)%3,x=(rn(i,2)-.5)*17,z=-2+3.6*rn(i,3);K.push({p:[x,4.7-2.1*e*e*.9,z],s:.022+.050*rn(i,4),r:[i+e*4,i,0]})}INS('eclG',S_.eclatsR,K)},
 cam:way([0,[1.9,.55,2.9],[2.6,.40,-1.1],25,0,lin],[.50,[1.7,.55,4.0],[2.3,.38,-1.1],25,0,S3],[2.2,[-1.2,-.6,22.5],[.9,-1.9,-1.0],31,-.015,S3])});
// ================================================================ 10. - 12. the girl before the ice
const OEIL=(t)=>{const o=ss(27.62,28.35,t),bl=t>28.72&&t<28.84?.75:0;return{x:-1.16+.12*ss(28.3,28.75,t),y:2.12-.14*ss(28.3,28.75,t),R:1.18,o:Math.max(.0,.70*o*(1-bl)),v:ss(27.10,27.75,t),k:ss(28.25,28.75,t)}},H1=26.90,HB2=29.22;
const LOU=(t,o={})=>{const p=o.p||[.13,0,.36],yaw=PI-.0,rf=o.rf||0,tr=ss(H1,H1+.06,t)*Math.exp(-Math.max(0,t-H1)*5),hw=mixv([p[0]+.19,.60,p[2]-.06],[PAUME[0],PAUME[1]-.02,.030],rf);
  const he=[N([[0,0],[26.2,0],[27.5,.0],[28.2,.12]],t),N([[23.4,-.05],[24.4,-.10],[27.6,-.10],[28.3,-.36]],t),0];
  return PP('fille',{...br(t),p,yaw,lean:.05*rf-.03*tr,lL:[.075,0,.03,.06],lR:[-.075,0,-.05,-.06],head:he},o.fc||'calme',o.rf===undefined?[]:[['R',hand('R',hw,norm(mixv([0,-1,-.1],[.05,1,-.10],rf)),norm(mixv([-1,0,0],[0,0,-1],rf)),[.10,.06,.06,.10,.12],[.7,-.7,.2]),1]],o.x)};
const GROTTE=(t,l,o={})=>{C.set('grotte');const e=OEIL(t);U.uOeil.value.set(e.x,e.y,e.o,e.R);U.uOeilL.value.set(.13*e.k,-.10*e.k,o.oeil?e.v:0,0);U.uNet.value.set(e.x,e.y,o.oeil?.2+2.5*ss(27.2,28.0,t):0,o.oeil?1:0);
  const sw=.10*Math.sin((t-H1)*11)*Math.exp(-Math.max(0,t-H1)*1.6)*(t>H1?1:0),L=[1.02,0,1.18];PR('lanterne',S_.lanterne,L,euler(.3,0,sw*.3),1,2);LUM('la',add(L,[0,.14,0]),.62,'#ffbf6a',.62+.03*Math.sin(t*9));lampe(6,add(L,[0,.35,-.1]),.80+.03*Math.sin(t*11));
  const F=[];for(let i=0;i<70;i++){const a=(t*.10+rn(i)*9)%9;F.push({p:[(rn(i,2)-.5)*9,6-.8*a,.3+4.5*rn(i,3)],s:.004+.006*rn(i,4)})}for(const h of[H1,HB2])for(let i=0;i<60;i++){const q=t-h-.03*rn(i);if(q<0||q>1.6)continue;F.push({p:[(rn(i,5)-.5)*5,2.6+2.6*rn(i,6)-2.6*q*q,.06+.35*rn(i,7)+.3*q],s:.007+.013*rn(i,8)})}INS('flocs',S_.flocs,F.filter(f=>f.p[1]>0),2)};
SI('mur',23.4,null,'glace',{dof:.25,shC:[0,.8,1],shQ:5,shakeC:.03,sh:.2,bloom:.30,go(t,l){GROTTE(t,l);LOU(t,{p:[.10,0,1.05]})},cam:(u,l)=>[[mix(1.15,.75,S3(u)),mix(1.25,1.18,u),mix(8.6,6.7,S3(u))],[mix(.25,.10,u),mix(2.35,2.05,u),0],mix(27,28,u),0]});
SI('main1',26.0,null,'glace',{dof:.55,shC:[0,.8,.6],shQ:2.6,shakeC:.03,sh:.15,bloom:.30,go(t,l){GROTTE(t,l);LOU(t,{rf:S3(clamp((t-24.35)/1.35)),x:{lid:.20}})},focus:null,cam:(u,l)=>[[mix(1.72,1.58,S3(u)),mix(1.10,1.14,u),mix(.72,.66,u)],[mix(.12,.10,u),mix(1.00,1.03,u),mix(.26,.20,u)],mix(42,46,S3(u)),0]});
SI('oeil',30.0,null,'glace',{dof:.10,shC:[0,.8,.6],shQ:4,shakeC:.02,shake:[[H1,2.2],[HB2,1.6]],sh:.2,bloom:.30,fade:[29.72,29.95],go(t,l){GROTTE(t,l,{oeil:1});LOU(t,{rf:1})},cam:way([0,[1.30,1.22,2.05],[.05,1.16,0],38,0],[1.3,[1.30,1.28,2.40],[-.12,1.32,0],36,0,S3],[2.5,[1.50,1.36,3.90],[-.34,1.56,0],33,0,S3],[4.0,[1.48,1.36,3.75],[-.36,1.54,0],34,0,S3])});
