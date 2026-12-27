// 9. The driver: he has been braking since the first second.
import * as K from './k.js'; import * as L from './lieux.js'; import * as L2 from './lieux2.js';
const{Q,cam,T,Z,LEN,RUE,CLIP,PP,ZF,TRI,VOIT,DOUX,FORT,FRN,INS,N,mix,mixv,clamp,ss,add,sub,mul,norm,PR,S_,euler,hand,cue,mus,sm,out,inn,rn,TALK,lef,dirY,PI,act,RN,LUM,mv,mm,headOf,palm,VERS,U,GAP,POUSSE,APPUI,axis}=K,H=PI/2;
const LOI=(c,r=.6)=>p=>Math.hypot(p[0]-c[0],p[2]-c[2])<r;
const G6=GAP(60),P0=[L.TX,0,-G6],CV=add(P0,L.CAB.v);
const R=(y,o={})=>RUE(y,{bus:0,fumee:1.2,...o});
// inside the cab the windscreen shines less and the drawing of his child can be read
const PLEUR=FRN({lid:.30,in:.095,up:.02,m:.150,bend:-.030,open:.022});
const CABI=(o={})=>R(60,{vide:o.vide,gc:o.gc||[-1,1.4,1.2],ca:{fc:PLEUR,vitre:.8,...(o.ca||{})},...(o.r||{})});
// him on the step of the door, his arm through the window
const PORTE=(l,o={},fc=ZF,pins)=>PP('z60',CLIP('regarde',5+l*.8,{p:[.25,.47,-1.16],yaw:-H-(o.dy||0),ici:1,tete:.3,lean:.12,...o}),fc,pins||[['L',hand('L',[.10,1.84,-1.42],[-.6,.2,.1],[0,1,0],[1.0,1.05,1.1,1.1,.6],[.5,-.8,-.5]),1],['R',hand('R',[.10,1.84,-.84],[-.6,.2,-.1],[0,1,0],[1.0,1.05,1.1,1.1,.6],[.5,-.8,.5]),1]],o.x);
// both shoes on the brake: the plate is under them, whatever they do
const PEDALE=l=>{const B=act.chauf.sk.B,a=B.footL.p,b=B.footR.p,m=mixv(a,b,.5);PR('pedale',S_.pedale,[m[0],Math.min(a[1],b[1])-.075,m[2]+.06],euler(0,.0,0),1,1)};
const LARMC=(k=1,q=0)=>{const a=act.chauf;if(!a)return;const B=a.sk.B.head.R,h=headOf(a);INS('larme',S_.goutte,[[1,.034,.092],[-1,.034,.084],[1,.045,.052]].map(([s,x,y])=>({p:add(h,mv(B,[s*x,y-q*.018,.112-.10*Math.max(0,x-.036)])),s:[.42*k,.60*k,.42*k],r:[0,.6,0]})),1)};
cue(0,'silence',-15,{end:LEN});mus('attente',T(1),T(7)-.4);mus('tendre2',T(7)-.3,T(9)-.2);mus('tension',T(9)-.1,LEN);
cue(.05,'pas_nus',-7,{end:T(1)+.2});
Q('i1',T(1)-.14,'rue',{cam:cam([0,[3.6,1.05,3.0],[.98,1.10,2.45],26,0],[1.35,[3.35,1.05,-.85],[.62,1.12,-.55],26,0]),shakeC:.6,go:(t,l)=>{R(60,{gc:[.8,1.2,.6],vide:p=>Math.abs(p[0]-.75)<.55&&p[2]<3.3});PP('z60',RN('z60','jog',l*2.72+.2,{p:[mix(.98,.62,l/1.35),0,mix(2.72,-.95,l/1.35)],yaw:PI+.12,head:[-.05,-.03,0]}),{...VOIT,lid:.28})}});
// up the step
cue(T(1)+.35,'metal_pied',-11);cue(T(1)+1.05,'metal_pied',-10);
Q('i2',T(1)+1.95,'rue',{dof:.3,cam:cam([0,[2.75,1.45,-2.55],[.12,1.42,-1.10],30,0],[2.1,[2.45,1.70,-2.35],[.10,1.72,-1.10],31,0]),go:(t,l)=>{R(60,{gc:[1,1.4,-1.2],vide:LOI([.45,0,-1.1],.8)});const k=sm(l/1.55),c=mix(1.7,3.55,k),_=0;PP('z60',CLIP('echelle',c-1.7,{a:1.7,b:3.6,p:[mix(.46,.27,k),mix(0,.09,k),-1.14],yaw:-H,tapis:1,tete:.3,head:[0,-.10,0]}),ZF,[['L',hand('L',[.09,mix(1.78,1.84,k),-1.42],[-.5,.5,.1],[-.2,1,0],[1.0,1.05,1.1,1.1,.6],[.5,-.8,-.5]),sm((l-.1)/.4)],['R',hand('R',[.09,mix(1.78,1.84,k),-.84],[-.5,.5,-.1],[-.2,1,0],[1.0,1.05,1.1,1.1,.6],[.5,-.8,.5]),sm((l-.5)/.45)]])}});
// from inside: his old head comes up behind the driver
Q('i3',T(2)-.16,'rue',{dof:.35,cam:cam([0,[-2.18,2.20,-1.10],[-.10,2.27,-1.20],22,0],[2.6,[-2.08,2.20,-1.10],[-.10,2.28,-1.20],23,0]),go:(t,l)=>{CABI({vide:LOI([.45,0,-1.1],.7)});const k=sm((l-.1)/.95);PORTE(l,{p:[.25,mix(.10,.47,k),-1.16],head:[mix(-.10,.05,k),mix(-.12,.06,sm((l-1.3)/.5)),0]},{...VOIT,lid:mix(.40,.16,sm((l-1.1)/.4)),r:.02},undefined)}});
// standing on the pedal
Q('i4',T(3)-.14,'rue',{dof:.2,cam:cam([0,[-2.24,1.70,-1.30],[-.55,1.94,-1.24],17,0],[1.7,[-2.20,1.69,-1.30],[-.55,1.92,-1.24],17,0]),go:(t,l)=>{CABI();PORTE(l+3,{head:[.10,.18,0]},{...VOIT,lid:.20});PEDALE(l)}});
Q('i5',T(4)-.20,'rue',{dof:.4,cam:cam([0,[-1.12,1.40,-.66],[-.60,1.20,-1.06],25,0],[2.2,[-1.04,1.38,-.70],[-.60,1.18,-1.06],28,0]),go:(t,l)=>{CABI();PORTE(l+4,{},ZF);PEDALE(l)}});
// he is crying
Q('i6',T(5)-.10,'rue',{dof:.7,cam:cam([0,[-1.05,2.50,-.60],[-.55,2.575,-1.20],33,0],[1,[-1.01,2.50,-.64],[-.55,2.585,-1.20],35,0]),go:(t,l)=>{CABI({r:{g:0}});PORTE(l+5,{},ZF);LARMC(1,l)}});
cue(T(5)+.1,'cuir',-9,{end:T(5)+1.9});
Q('i7',T(6)-.14,'rue',{dof:.3,cam:cam([0,[-.03,2.62,-.98],[-.85,1.98,-.92],22,0],[2.2,[-.06,2.62,-.96],[-.92,2.0,-.90],23,0]),go:(t,l)=>{CABI({ca:{va:mix(.35,1.0,sm(l/1.8)),volant:mix(.50,1.15,sm(l/1.8)),vitre:.4}})}});
// the wall
Q('i8',T(6)+1.35,'rue',{dof:.25,cam:cam([0,[1.95,.42,.55],[-.55,.62,-1.45],27,0],[1.5,[1.75,.42,.62],[-.70,.62,-1.45],27,0]),go:(t,l)=>R(60,{nina:0,gc:[0,1.2,.6],fumee:.45})});
Q('i8b',T(7)-.18,'rue',{dof:.15,cam:cam([0,[2.6,4.3,1.6],[-2.7,.45,.15],24,0],[3.4,[2.9,4.8,2.0],[-2.7,.35,.15],24,0]),go:(t,l)=>{R(60,{gc:[-1.5,1.6,.8]});ARCMUR(sm((l-.2)/1.6))}});
const ARCMUR=k=>{const L_=[];for(let i=0;i<14;i++){const u=(i+.5)/14;if(u>k)break;const a=u*.95,rr=6.2,x=L.TX-1.0-rr*(1-Math.cos(a)),z=-G6-1.4+rr*Math.sin(a);if(x<-5.0)break;L_.push({p:[x,.006,z],r:[0,-a,0],s:[1,1,1]});L_.push({p:[x+2.0*Math.cos(a),.006,z+2.0*Math.sin(a)],r:[0,-a,0],s:[1,1,1]})}INS('fleche',S_.fleche,L_,0)};
// two of them
Q('i9',T(8)-.20,'rue',{dof:.35,cam:cam([0,[-1.56,2.30,-.50],[-.30,2.32,-1.24],20,0],[5.0,[-1.42,2.30,-.53],[-.30,2.33,-1.24],21,0]),go:(t,l)=>{CABI({r:{g:0}});const k=sm((l-1.5)/1.1),b=sm((l-3.6)/.6);PORTE(l+6,{lean:.12+.10*k,head:[mix(.22,.30,k),mix(.04,.10,b),.05*k]},{...DOUX,lid:mix(.34,.50,b),in:.05,bend:.012,m:.07},[['L',hand('L',[.10,1.84,-1.42],[-.6,.2,.1],[0,1,0],[1.0,1.05,1.1,1.1,.6],[.5,-.8,-.5]),1],['R',hand('R',mixv([.10,1.84,-.84],[-.40,2.16,-1.30],k),mixv([-.6,.2,-.1],[-1,-.15,.1],k),mixv([0,1,0],[0,-1,0],k),k>.5?[.35,.35,.4,.45,.3]:[1.0,1.05,1.1,1.1,.6],[.5,-.8,.5]),1]]);LARMC(1,1)}});
Q('i10',T(9)-.16,'rue',{dof:.6,cam:cam([0,[-.98,2.16,-.80],[.18,2.10,-1.18],30,0],[2.1,[-.84,2.14,-.85],[.18,2.10,-1.18],32,0]),go:(t,l)=>{CABI({r:{g:0},ca:{chauf:0}});const k=sm((l-.45)/.4);PORTE(l+9,{lean:.16-.08*k,head:[mix(.15,-.25,k),mix(.06,.0,k),0]},{...VOIT,lid:mix(.44,.02,k),r:.05*k,up:.055*k,in:.06*k,m:.05},[['L',hand('L',[.10,1.84,-1.42],[-.6,.2,.1],[0,1,0],[1.0,1.05,1.1,1.1,.6],[.5,-.8,-.5]),1],['R',hand('R',[.10,1.84,-.84],[-.6,.2,-.1],[0,1,0],[1.0,1.05,1.1,1.1,.6],[.5,-.8,.5]),1]])}});
// what would happen: a dead stop
const TS=T(9)+1.35;cue(TS-1.45,'pneus',-7,{end:TS});cue(TS,'choc',-1);cue(TS+.03,'effort',-7);
Q('i11',T(10)-.16,'rue',{shake:[[TS,1.1]],shakeC:.5,cam:cam([0,[3.7,1.15,3.0],[-.45,1.25,.05],27,0],[1.4,[3.3,1.10,2.6],[-.45,1.25,-.1],28,0],[3.1,[3.1,1.10,2.5],[-.45,1.25,-.1],29,0]),go:(t,l)=>{const s=t-TS,G=s<0?1.0-s*4.6:1.0-.03*Math.exp(-s*5)*Math.sin(s*20),r=s<0?0:1,d=s<0?0:Math.exp(-s*3.2)*Math.cos(s*8.5);R(0,{gap:G,traits:0,traces:1,nina:0,ca:{roule:s<0?s*9:0,pitch:.006+(s<0?.012:.035*Math.exp(-s*2.4)*Math.cos(s*7)),chaufP:{head:[-.1,.1+.35*d*r,.1],lean:.34+.35*Math.max(0,d)*r}},fumee:1.6,go:{tombe:l*5,file:3}});
  const bk=clamp(s/.5);POUSSE('z60','pousse',mix(3.5,5.6,clamp((l)/3)),{plan:[-.35,0,-G],yaw:PI,tapis:1,b:8.4,tm:4,h:.86,recul:-.02},{...FORT,lid:.66,teeth:.045,m:.12});
  K.NINA({p:[L.NX-.02,0,s<0?0:.42*out(bk)],raide:0,lean:-.07-.30*out(bk)*(s>0?1:0),...(s>0?{hk:mix(.955,.90,bk)}:{})},{...(s>.6?{lid:-.05,open:.03,m:.10}:{})})}});
// and he would go through the glass
const TV=T(10)+.95;cue(TV-.02,'verre_gros',-1);cue(TV+.02,'choc',-6);
Q('i12',T(11)-.18,'rue',{shake:[[TV,1.0]],flash:[[TV,.5]],cam:cam([0,[-2.05,2.24,-1.70],[-.55,2.20,-.80],22,0],[1.0,[-1.95,2.24,-1.60],[-.55,2.18,-.62],22,0],[2.3,[-1.90,2.24,-1.55],[-.50,2.12,-.40],23,0]),go:(t,l)=>{const s=t-TV,k=inn(clamp((l-.35)/.72)),v=s<0?0:1;R(0,{gap:G6,traits:0,nina:0,g:0,ca:{chauf:0,vitre:s<0?1:0,volant:.3}});const F=mix(0,1,k)+(s>0?Math.min(.32,s*1.5):0),p=add(P0,[.50,mix(1.05,1.38,F),mix(-1.10,-.42,Math.min(1,F))]);
  PP('chauf',{p,yaw:0,raide:0,hk:.88,hz:0,lean:mix(.10,1.18,F),roll:.06,twist:.1*F,head:[0,mix(-.05,.25,F),.05],lL:[mix(.34,-.55,F),.04,.45,.02],lR:[mix(.30,-.35,F),.04,.6,-.02]},{lid:-.08,in:.05,up:.05,m:.12,open:.07,blink:0},[['L',hand('L',mixv(add(CV,[.21,.06,0]),add(p,[.24,1.06,.62]),k),[-.1,1,.2],[0,.1,1],mixv([1.2,1.25,1.25],[.2,.15,.2],k).concat([.6,.3]),[.8,-.5,0]),1],['R',hand('R',mixv(add(CV,[-.21,.06,0]),add(p,[-.24,1.10,.62]),k),[.1,1,.2],[0,.1,1],mixv([1.2,1.25,1.25],[.2,.15,.2],k).concat([.6,.3]),[-.8,-.5,0]),1]]);
  const L_=[];for(let i=0;i<60;i++){const x=-2.2+2.1*rn(i,1),y=1.84+.94*rn(i,2),d=Math.hypot(x+.62,y-2.35),u=Math.max(0,s-.05*d),b=(1.2-Math.min(1.1,d))*3.2;if(s<=0)break;L_.push({p:[x+(x+.62)*u*1.5,Math.max(1.0,y+u*.5*b-4.9*u*u*.5),-G6-.06+b*u],s:[.10+.12*rn(i,3),.05,.09+.12*rn(i,4)],r:[H+i*u*2,i,u*4*(rn(i,5)-.5)]})}if(L_.length)INS('eclatI',S_.eclatI,L_,1)}});
// slow it down
Q('i13',T(12)-.12,'rue',{dof:.35,cam:cam([0,[2.55,1.42,-.55],[-.05,1.26,.16],29,0],[1.7,[2.40,1.42,-.52],[-.05,1.26,.12],30,0]),go:(t,l)=>{R(60,{gc:[0,1.2,.6],vide:LOI([.32,0,.25],.8)});PP('z60',CLIP('regarde',3+l,{p:[.30,0,.22],yaw:PI-.10,ici:1,tete:.3,head:[-.25,-.04,0]}),{...ZF,lid:.30,in:-.03},[['R',hand('R',[.16,1.12,-G6+.035],[-.1,1,-.1],[0,0,-1],[.10,.08,.10,.16,.2],[-.7,-.7,.2]),sm((l-.2)/.7)]])}});
Q('i14',T(13)-.12,'rue',{dof:.45,cam:cam([0,[1.35,.34,.42],[.36,.06,-.62],42,0],[2.0,[1.15,.30,.30],[.36,.06,-.58],46,0]),go:(t,l)=>R(60,{g:0,nina:0})});cue(T(12)+.1,'metal_lent',-9,{end:T(13)});
// now
cue(T(13)+.35,'effort',-6);cue(T(14)+.3,'glisse',-9,{end:T(14)+1.0});cue(T(14)+1.3,'glisse',-10,{end:T(14)+1.8});
Q('i15',T(14)-.20,'rue',{shake:[[T(13)+.5,.25]],cam:cam([0,[2.45,1.15,-.55],[-.15,1.05,.10],29,0],[2.1,[2.20,1.08,-.50],[-.15,1.02,.10],31,0]),go:(t,l)=>{R(60,{gc:[0,1.2,.6],vide:LOI([-.1,0,.3],.9)});POUSSE('z60','pousse',.7+l*1.15,{plan:[-.12,0,-G6],yaw:PI,tapis:1,b:8.4,tm:4,h:.84,prise:ss(.15,.7,l),head:[-.45*ss(.6,1.1,l),-.28,0]},l<.5?ZF:{...FORT,lid:.60})}});
Q('i16',LEN,'rue',{dof:.4,cam:cam([0,[1.55,.26,1.75],[.0,.26,.55],33,0],[1.35,[1.50,.26,1.70],[.0,.26,.60],33,0],[1.36,[1.38,1.0,-.30],[-.20,1.0,-.06],36,0],[3.4,[1.26,.98,-.28],[-.20,.98,-.04],39,0]),go:(t,l)=>{R(60,{nina:0,gc:[0,1.2,.6],vide:LOI([-.1,0,.4],.9)});const gl=.22*sm((l-.35)/.45)+.06*sm((l-1.25)/.4);POUSSE('z60','pousse',4.4+l*.55,{plan:[-.12,0,-G6],yaw:PI,tapis:1,b:8.4,tm:4,h:.84-.10*sm((l-1)/2),recul:gl*.35,lean:.18*sm(l/1.5),head:[-1.05*ss(1.1,1.36,l),-.42+.12*sm((l-2.2)/.7),.1]},{...FORT,lid:mix(.66,.80,sm((l-2.0)/.6)),m:.11,teeth:.04})}});
